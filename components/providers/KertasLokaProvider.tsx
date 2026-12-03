'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { User } from 'firebase/auth';
import {
  addCommentToCloud,
  deleteBookFromCloud,
  deleteCommentFromCloud,
  fetchCommentsFromCloud,
  fetchMyBooksFromCloud,
  fetchPublishedBooksFromCloud,
  signInWithGoogle,
  signOutGoogle,
  subscribeAuth,
  syncBookToCloud,
  updateBookEngagementInCloud,
} from '@/lib/firebase/books';
import {
  countBookWords,
  createDefaultBookTemplate,
  DEFAULT_SETTINGS,
  DEFAULT_USER_PROFILE,
  loadLocalBooks,
  loadLocalProfile,
  loadLocalSettings,
  normalizeBook,
  SAMPLE_BOOKS,
  saveLocalBooks,
  saveLocalProfile,
  saveLocalSettings,
  STORAGE_KEYS,
} from '@/lib/store';
import type { AppSettings, Book, BookCategory, BookComment, UserProfile } from '@/lib/types';

export type DashboardTab =
  | 'Semua Karya'
  | 'Buku Saya'
  | 'Tersimpan'
  | 'Novel'
  | 'Light Novel'
  | 'Manga'
  | 'Cerpen';

export type EditorTab = 'naskah' | 'kertas' | 'sampul' | 'dunia';

export type SettingsTab = 'profil' | 'jadwal' | 'preferensi' | 'pencapaian' | 'data';

interface CreateBookInput {
  title: string;
  author: string;
  category: BookCategory;
  genre: string;
  synopsis: string;
  coverGradient: string;
  coverColor: string;
}

interface KertasLokaContextValue {
  user: User | null;
  authLoading: boolean;
  books: Book[];
  activeBookId: string;
  activeBook: Book | null;
  setActiveBookId: (id: string) => void;
  profile: UserProfile;
  updateProfile: (partial: Partial<UserProfile>) => void;
  settings: AppSettings;
  updateSettings: (partial: Partial<AppSettings>) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedGenre: string;
  setSelectedGenre: (genre: string) => void;
  totalAuthorWords: number;
  isCreateModalOpen: boolean;
  openCreateModal: (defaultCategory?: BookCategory) => void;
  closeCreateModal: () => void;
  defaultCreateCategory: BookCategory;
  isSettingsModalOpen: boolean;
  openSettingsModal: () => void;
  closeSettingsModal: () => void;
  isStatsModalOpen: boolean;
  openStatsModal: () => void;
  closeStatsModal: () => void;
  isChangelogModalOpen: boolean;
  openChangelogModal: () => void;
  closeChangelogModal: () => void;
  dashboardTab: DashboardTab;
  setDashboardTab: (tab: DashboardTab) => void;
  editorTab: EditorTab;
  setEditorTab: (tab: EditorTab) => void;
  editorCanvasTrigger: number;
  triggerEditorCanvas: () => void;
  settingsTab: SettingsTab;
  setSettingsTab: (tab: SettingsTab) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  loginWithGoogle: () => Promise<void>;
  logoutGoogle: () => Promise<void>;
  createBook: (input: CreateBookInput) => Promise<Book>;
  updateBook: (updated: Book) => void;
  publishBook: (book: Book, nextPublished: boolean) => Promise<void>;
  deleteBook: (bookId: string) => Promise<void>;
  toggleLikeBook: (bookId: string) => Promise<void>;
  toggleBookmarkBook: (bookId: string) => void;
  rateBook: (bookId: string, stars: number) => Promise<void>;
  incrementBookViews: (bookId: string) => Promise<void>;
  toggleFollowAuthor: (authorName: string) => void;
  loadComments: (bookId: string) => Promise<BookComment[]>;
  postComment: (bookId: string, text: string) => Promise<BookComment | null>;
  removeComment: (bookId: string, commentId: string) => Promise<void>;
  markNotificationsRead: () => void;
  exportLibraryJson: () => void;
  importLibraryJson: (jsonText: string) => boolean;
}

const KertasLokaContext = createContext<KertasLokaContextValue | null>(null);

function mergeBooks(base: Book[], incoming: Book[], currentUid?: string): Book[] {
  const map = new Map<string, Book>();
  base.forEach((b) => map.set(b.id, normalizeBook(b)));
  incoming.forEach((b) => {
    const prev = map.get(b.id);
    const isMine = Boolean(b.isMine || (currentUid && b.ownerUid === currentUid) || prev?.isMine);
    map.set(
      b.id,
      normalizeBook({
        ...prev,
        ...b,
        isMine,
        pages: b.pages && b.pages.length > 0 ? b.pages : prev?.pages || [],
        comments: prev?.comments || b.comments || [],
      })
    );
  });
  return Array.from(map.values());
}

export function KertasLokaProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [books, setBooks] = useState<Book[]>(SAMPLE_BOOKS);
  const [activeBookId, setActiveBookIdState] = useState<string>(SAMPLE_BOOKS[0].id);
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_USER_PROFILE);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('Semua Genre');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [defaultCreateCategory, setDefaultCreateCategory] = useState<BookCategory>('Novel');
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isStatsModalOpen, setIsStatsModalOpen] = useState(false);
  const [isChangelogModalOpen, setIsChangelogModalOpen] = useState(false);
  const [dashboardTab, setDashboardTab] = useState<DashboardTab>('Semua Karya');
  const [editorTab, setEditorTab] = useState<EditorTab>('naskah');
  const [editorCanvasTrigger, setEditorCanvasTrigger] = useState(0);
  const [settingsTab, setSettingsTab] = useState<SettingsTab>('profil');
  const triggerEditorCanvas = useCallback(() => setEditorCanvasTrigger((n) => n + 1), []);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 3500);
    return () => clearTimeout(t);
  }, [toastMessage]);

  useEffect(() => {
    const localBooks = loadLocalBooks();
    setBooks(localBooks);
    setSettings(loadLocalSettings());
    setProfile(loadLocalProfile());

    const savedActive = localStorage.getItem(STORAGE_KEYS.ACTIVE_BOOK);
    if (savedActive && localBooks.some((b) => b.id === savedActive)) {
      setActiveBookIdState(savedActive);
    } else if (localBooks[0]) {
      setActiveBookIdState(localBooks[0].id);
    }

    fetchPublishedBooksFromCloud()
      .then((cloudBooks) => {
        if (cloudBooks.length > 0) {
          setBooks((prev) => {
            const merged = mergeBooks(prev, cloudBooks);
            saveLocalBooks(merged);
            return merged;
          });
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    let unsub: (() => void) | undefined;
    try {
      unsub = subscribeAuth((firebaseUser) => {
        setUser(firebaseUser);
        setAuthLoading(false);

        if (firebaseUser) {
          setProfile((prev) => {
            const next: UserProfile = {
              ...prev,
              uid: firebaseUser.uid,
              displayName: firebaseUser.displayName || prev.displayName,
              email: firebaseUser.email || prev.email,
              photoURL: firebaseUser.photoURL || prev.photoURL,
              penName:
                (prev.penName === 'Penulis KertasLoka' || prev.penName === 'Penulis Xianlywrts') &&
                firebaseUser.displayName
                  ? firebaseUser.displayName
                  : prev.penName,
            };
            saveLocalProfile(next);
            return next;
          });

          fetchMyBooksFromCloud(firebaseUser.uid)
            .then((myCloudBooks) => {
              if (myCloudBooks.length > 0) {
                setBooks((prev) => {
                  const merged = mergeBooks(prev, myCloudBooks, firebaseUser.uid);
                  saveLocalBooks(merged);
                  return merged;
                });
              }
            })
            .catch(() => {});
        }
      });
    } catch {
      setAuthLoading(false);
    }
    return () => {
      if (unsub) unsub();
    };
  }, []);

  const setActiveBookId = useCallback((id: string) => {
    setActiveBookIdState(id);
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_BOOK, id);
    }
  }, []);

  const activeBook = useMemo(
    () => books.find((b) => b.id === activeBookId) || books[0] || null,
    [books, activeBookId]
  );

  const totalAuthorWords = useMemo(() => {
    const mine = books.filter((b) => b.isMine || (user && b.ownerUid === user.uid));
    const target = mine.length > 0 ? mine : books.slice(0, 1);
    return target.reduce((sum, b) => sum + countBookWords(b), 0);
  }, [books, user]);

  const updateSettings = useCallback((partial: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...partial };
      saveLocalSettings(next);
      return next;
    });
  }, []);

  const updateProfile = useCallback((partial: Partial<UserProfile>) => {
    setProfile((prev) => {
      const next = { ...prev, ...partial };
      saveLocalProfile(next);
      return next;
    });
  }, []);

  const addNotification = useCallback((text: string) => {
    setProfile((prev) => {
      const next: UserProfile = {
        ...prev,
        notifications: [
          { id: `n_${Date.now()}`, text, time: 'Baru saja', read: false },
          ...prev.notifications.slice(0, 19),
        ],
      };
      saveLocalProfile(next);
      return next;
    });
  }, []);

  const loginWithGoogle = useCallback(async () => {
    const res = await signInWithGoogle();
    if (res.error) {
      showToast(res.error);
      return;
    }
    if (res.user) {
      showToast(`Masuk sebagai ${res.user.displayName || 'Penulis'}`);
      addNotification(`Berhasil login Google sebagai ${res.user.displayName || 'Penulis'}.`);
    }
  }, [addNotification, showToast]);

  const logoutGoogle = useCallback(async () => {
    await signOutGoogle();
    setProfile((prev) => {
      const next = {
        ...prev,
        uid: '',
        displayName: 'Tamu Penulis',
        email: 'Masuk untuk sinkronisasi cloud',
        photoURL: '',
      };
      saveLocalProfile(next);
      return next;
    });
    showToast('Berhasil keluar dari akun Google.');
  }, [showToast]);

  const openCreateModal = useCallback((cat: BookCategory = 'Novel') => {
    setDefaultCreateCategory(cat);
    setIsCreateModalOpen(true);
  }, []);

  const closeCreateModal = useCallback(() => setIsCreateModalOpen(false), []);
  const openSettingsModal = useCallback(() => setIsSettingsModalOpen(true), []);
  const closeSettingsModal = useCallback(() => setIsSettingsModalOpen(false), []);
  const openStatsModal = useCallback(() => setIsStatsModalOpen(true), []);
  const closeStatsModal = useCallback(() => setIsStatsModalOpen(false), []);
  const openChangelogModal = useCallback(() => setIsChangelogModalOpen(true), []);
  const closeChangelogModal = useCallback(() => setIsChangelogModalOpen(false), []);

  const createBook = useCallback(
    async (input: CreateBookInput) => {
      const newBook = createDefaultBookTemplate({
        ...input,
        ownerUid: user?.uid || 'local',
      });
      setBooks((prev) => {
        const next = [newBook, ...prev];
        saveLocalBooks(next);
        return next;
      });
      setActiveBookId(newBook.id);
      setIsCreateModalOpen(false);
      addNotification(`Karya baru "${newBook.title}" berhasil dibuat.`);

      if (user) {
        try {
          await syncBookToCloud(newBook, user);
          showToast('Buku baru dibuat dan tersinkron ke Cloud.');
        } catch {
          showToast('Buku baru dibuat di lokal.');
        }
      } else {
        showToast('Buku baru dibuat di penyimpanan lokal.');
      }

      router.push(`/editor?bookId=${encodeURIComponent(newBook.id)}`);
      return newBook;
    },
    [addNotification, router, setActiveBookId, showToast, user]
  );

  const updateBook = useCallback((updated: Book) => {
    const withMeta: Book = {
      ...updated,
      pagesCount: updated.pages?.length || updated.pagesCount || 1,
      updatedAt: new Date().toISOString(),
    };
    setBooks((prev) => {
      const next = prev.map((b) => (b.id === withMeta.id ? withMeta : b));
      saveLocalBooks(next);
      return next;
    });
  }, []);

  const publishBook = useCallback(
    async (book: Book, nextPublished: boolean) => {
      const updated: Book = {
        ...book,
        published: nextPublished,
        ownerUid: user?.uid || book.ownerUid,
        updatedAt: new Date().toISOString(),
      };
      updateBook(updated);

      if (!user) {
        showToast(
          nextPublished
            ? 'Diterbitkan di lokal. Login Google untuk sinkronisasi ke komunitas Cloud.'
            : 'Dikembalikan ke Draf (lokal).'
        );
        return;
      }

      try {
        await syncBookToCloud(updated, user);
        showToast(
          nextPublished
            ? 'Karya berhasil diterbitkan ke Komunitas Cloud.'
            : 'Karya dikembalikan ke Draf (Cloud tersinkron).'
        );
        addNotification(
          nextPublished
            ? `"${updated.title}" resmi terbit ke Komunitas Xianlywrts.`
            : `"${updated.title}" dikembalikan ke Draf.`
        );
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Gagal sinkron Cloud';
        showToast(`Tersimpan lokal, gagal sinkron Cloud: ${msg}`);
      }
    },
    [addNotification, showToast, updateBook, user]
  );

  const deleteBook = useCallback(
    async (bookId: string) => {
      setBooks((prev) => {
        const next = prev.filter((b) => b.id !== bookId);
        saveLocalBooks(next);
        return next;
      });
      if (user) {
        try {
          await deleteBookFromCloud(bookId);
        } catch {
          // ignore if not cloud owner
        }
      }
      showToast('Karya berhasil dihapus.');
    },
    [showToast, user]
  );

  const toggleLikeBook = useCallback(
    async (bookId: string) => {
      const alreadyLiked = profile.likedBookIds.includes(bookId);
      let targetBook: Book | null = null;

      setBooks((prev) => {
        const next = prev.map((b) => {
          if (b.id !== bookId) return b;
          targetBook = {
            ...b,
            likes: Math.max(0, (b.likes || 0) + (alreadyLiked ? -1 : 1)),
          };
          return targetBook;
        });
        saveLocalBooks(next);
        return next;
      });

      setProfile((prev) => {
        const nextIds = alreadyLiked
          ? prev.likedBookIds.filter((id) => id !== bookId)
          : [...prev.likedBookIds, bookId];
        const next = { ...prev, likedBookIds: nextIds };
        saveLocalProfile(next);
        return next;
      });

      if (targetBook) {
        await updateBookEngagementInCloud(targetBook);
      }
    },
    [profile.likedBookIds]
  );

  const toggleBookmarkBook = useCallback(
    (bookId: string) => {
      const exists = profile.bookmarkedBookIds.includes(bookId);
      setProfile((prev) => {
        const nextIds = exists
          ? prev.bookmarkedBookIds.filter((id) => id !== bookId)
          : [...prev.bookmarkedBookIds, bookId];
        const next = { ...prev, bookmarkedBookIds: nextIds };
        saveLocalProfile(next);
        return next;
      });
      showToast(exists ? 'Dihapus dari daftar baca.' : 'Disimpan ke daftar baca.');
    },
    [profile.bookmarkedBookIds, showToast]
  );

  const rateBook = useCallback(
    async (bookId: string, stars: number) => {
      const prevStar = profile.ratedBooks[bookId] || 0;
      let targetBook: Book | null = null;

      setBooks((prev) => {
        const next = prev.map((b) => {
          if (b.id !== bookId) return b;
          const baseCount = b.ratingCount || (b.rating ? 1 : 0);
          const baseSum = b.ratingSum ?? (b.rating || 5) * baseCount;
          const nextCount = prevStar > 0 ? baseCount : baseCount + 1;
          const nextSum = prevStar > 0 ? baseSum - prevStar + stars : baseSum + stars;
          const nextRating = nextCount > 0 ? Number((nextSum / nextCount).toFixed(1)) : stars;
          targetBook = {
            ...b,
            ratingSum: nextSum,
            ratingCount: nextCount,
            rating: nextRating,
          };
          return targetBook;
        });
        saveLocalBooks(next);
        return next;
      });

      setProfile((prev) => {
        const next = {
          ...prev,
          ratedBooks: { ...prev.ratedBooks, [bookId]: stars },
        };
        saveLocalProfile(next);
        return next;
      });

      showToast(`Memberikan rating ${stars} bintang.`);
      if (targetBook) {
        await updateBookEngagementInCloud(targetBook);
      }
    },
    [profile.ratedBooks, showToast]
  );

  const incrementBookViews = useCallback(async (bookId: string) => {
    let targetBook: Book | null = null;
    setBooks((prev) => {
      const next = prev.map((b) => {
        if (b.id !== bookId) return b;
        targetBook = { ...b, views: (b.views || 0) + 1 };
        return targetBook;
      });
      saveLocalBooks(next);
      return next;
    });
    if (targetBook) {
      await updateBookEngagementInCloud(targetBook);
    }
  }, []);

  const toggleFollowAuthor = useCallback(
    (authorName: string) => {
      const exists = profile.followingAuthors.includes(authorName);
      setProfile((prev) => {
        const nextList = exists
          ? prev.followingAuthors.filter((a) => a !== authorName)
          : [...prev.followingAuthors, authorName];
        const next = { ...prev, followingAuthors: nextList };
        saveLocalProfile(next);
        return next;
      });
      showToast(exists ? `Berhenti mengikuti ${authorName}.` : `Mengikuti ${authorName}.`);
    },
    [profile.followingAuthors, showToast]
  );

  const loadComments = useCallback(async (bookId: string): Promise<BookComment[]> => {
    const cloud = await fetchCommentsFromCloud(bookId);
    if (cloud !== null) {
      setBooks((prev) => {
        const next = prev.map((b) => (b.id === bookId ? { ...b, comments: cloud } : b));
        saveLocalBooks(next);
        return next;
      });
      return cloud;
    }
    const found = books.find((b) => b.id === bookId);
    return found?.comments || [];
  }, [books]);

  const postComment = useCallback(
    async (bookId: string, text: string): Promise<BookComment | null> => {
      const clean = text.trim();
      if (!clean) return null;

      if (user) {
        try {
          const id = await addCommentToCloud(
            bookId,
            user,
            profile.penName || user.displayName || 'Pembaca',
            clean
          );
          const comment: BookComment = {
            id,
            authorUid: user.uid,
            author: profile.penName || user.displayName || 'Pembaca',
            text: clean,
            date: 'Baru saja',
          };
          setBooks((prev) => {
            const next = prev.map((b) =>
              b.id === bookId ? { ...b, comments: [comment, ...(b.comments || [])] } : b
            );
            saveLocalBooks(next);
            return next;
          });
          showToast('Komentar terkirim ke Cloud.');
          return comment;
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : 'Gagal mengirim komentar';
          showToast(msg);
          return null;
        }
      }

      const localComment: BookComment = {
        id: `cm_${Date.now()}`,
        authorUid: 'local',
        author: profile.displayName || 'Pembaca Tamu',
        text: clean,
        date: 'Baru saja',
      };
      setBooks((prev) => {
        const next = prev.map((b) =>
          b.id === bookId ? { ...b, comments: [localComment, ...(b.comments || [])] } : b
        );
        saveLocalBooks(next);
        return next;
      });
      showToast('Komentar disimpan lokal (login Google untuk sinkron antar perangkat).');
      return localComment;
    },
    [profile.displayName, profile.penName, showToast, user]
  );

  const removeComment = useCallback(
    async (bookId: string, commentId: string) => {
      setBooks((prev) => {
        const next = prev.map((b) =>
          b.id === bookId
            ? { ...b, comments: (b.comments || []).filter((c) => c.id !== commentId) }
            : b
        );
        saveLocalBooks(next);
        return next;
      });
      if (user) {
        try {
          await deleteCommentFromCloud(bookId, commentId);
        } catch {
          // ignore
        }
      }
      showToast('Komentar dihapus.');
    },
    [showToast, user]
  );

  const markNotificationsRead = useCallback(() => {
    setProfile((prev) => {
      const next = {
        ...prev,
        notifications: prev.notifications.map((n) => ({ ...n, read: true })),
      };
      saveLocalProfile(next);
      return next;
    });
  }, []);

  const exportLibraryJson = useCallback(() => {
    const payload = JSON.stringify({ books, exportedAt: new Date().toISOString() }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `xianlywrts-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup perpustakaan (.json) berhasil diunduh.');
  }, [books, showToast]);

  const importLibraryJson = useCallback(
    (jsonText: string) => {
      try {
        const parsed = JSON.parse(jsonText);
        const importedBooks: Book[] = Array.isArray(parsed)
          ? parsed
          : Array.isArray(parsed?.books)
            ? parsed.books
            : [];
        if (importedBooks.length === 0) {
          showToast('File JSON tidak berisi daftar buku.');
          return false;
        }
        setBooks((prev) => {
          const merged = mergeBooks(prev, importedBooks, user?.uid);
          saveLocalBooks(merged);
          return merged;
        });
        showToast(`Berhasil mengimpor ${importedBooks.length} karya.`);
        return true;
      } catch {
        showToast('Format JSON tidak valid.');
        return false;
      }
    },
    [showToast, user?.uid]
  );

  const value: KertasLokaContextValue = {
    user,
    authLoading,
    books,
    activeBookId,
    activeBook,
    setActiveBookId,
    profile,
    updateProfile,
    settings,
    updateSettings,
    searchQuery,
    setSearchQuery,
    selectedGenre,
    setSelectedGenre,
    totalAuthorWords,
    isCreateModalOpen,
    openCreateModal,
    closeCreateModal,
    defaultCreateCategory,
    isSettingsModalOpen,
    openSettingsModal,
    closeSettingsModal,
    isStatsModalOpen,
    openStatsModal,
    closeStatsModal,
    isChangelogModalOpen,
    openChangelogModal,
    closeChangelogModal,
    dashboardTab,
    setDashboardTab,
    editorTab,
    setEditorTab,
    editorCanvasTrigger,
    triggerEditorCanvas,
    settingsTab,
    setSettingsTab,
    toastMessage,
    showToast,
    loginWithGoogle,
    logoutGoogle,
    createBook,
    updateBook,
    publishBook,
    deleteBook,
    toggleLikeBook,
    toggleBookmarkBook,
    rateBook,
    incrementBookViews,
    toggleFollowAuthor,
    loadComments,
    postComment,
    removeComment,
    markNotificationsRead,
    exportLibraryJson,
    importLibraryJson,
  };

  return <KertasLokaContext.Provider value={value}>{children}</KertasLokaContext.Provider>;
}

export function useKertasLoka() {
  const ctx = useContext(KertasLokaContext);
  if (!ctx) {
    throw new Error('useKertasLoka must be used inside KertasLokaProvider');
  }
  return ctx;
}

