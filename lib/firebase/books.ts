'use client';

// Aman digunakan di Client Components
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { getClientAuth, getClientDb, googleProvider } from './client';
import type { Book, BookCategory, BookComment } from '../types';

export function subscribeAuth(callback: (user: User | null) => void) {
  const auth = getClientAuth();
  return onAuthStateChanged(auth, callback);
}

export async function signInWithGoogle(): Promise<{ user: User | null; error?: string }> {
  try {
    const auth = getClientAuth();
    const result = await signInWithPopup(auth, googleProvider);
    await saveUserProfile(result.user);
    return { user: result.user };
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code || '';
    let msg = 'Gagal masuk dengan Google.';
    if (code === 'auth/popup-closed-by-user') {
      msg = 'Jendela login Google ditutup sebelum selesai.';
    } else if (code === 'auth/operation-not-allowed') {
      msg = 'Login Google belum diaktifkan di Firebase Console.';
    } else if (code === 'auth/popup-blocked') {
      msg = 'Popup diblokir browser. Izinkan popup untuk situs ini.';
    } else if (code === 'auth/network-request-failed') {
      msg = 'Koneksi jaringan gagal saat menghubungi Firebase Auth.';
    } else if (code === 'auth/unauthorized-domain') {
      msg = 'Domain ini belum terdaftar di Firebase Authentication Authorized Domains.';
    }
    return { user: null, error: msg };
  }
}

export async function signOutGoogle(): Promise<void> {
  const auth = getClientAuth();
  await signOut(auth);
}

export async function saveUserProfile(user: User | null): Promise<void> {
  if (!user) return;
  try {
    const db = getClientDb();
    await setDoc(
      doc(db, 'users', user.uid),
      {
        uid: user.uid,
        displayName: (user.displayName || 'Penulis').slice(0, 80),
        photoURL: user.photoURL || '',
        lastLoginAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch {
    // ignore background profile sync error
  }
}

export async function syncBookToCloud(book: Book, user: User | null): Promise<void> {
  if (!user) throw new Error('Silakan login dengan Google terlebih dahulu.');
  const db = getClientDb();
  const bookRef = doc(db, 'books', book.id);

  let existingData: Record<string, unknown> | null = null;
  try {
    const existing = await getDoc(bookRef);
    if (existing.exists()) existingData = existing.data();
  } catch {
    // ignore read error before create
  }
  const isNew = !existingData;

  const validCategory: BookCategory = ['Novel', 'Light Novel', 'Manga', 'Cerpen'].includes(
    book.category
  )
    ? book.category
    : 'Novel';

  const payload = {
    id: book.id,
    ownerUid: user.uid,
    title: String(book.title || 'Tanpa Judul').slice(0, 200),
    author: String(book.author || user.displayName || 'Penulis').slice(0, 100),
    category: validCategory,
    genre: String(book.genre || 'Fantasi').slice(0, 60),
    synopsis: String(book.synopsis || '').slice(0, 1000),
    coverColor: String(book.coverColor || '#92400e').slice(0, 40),
    coverGradient: String(book.coverGradient || '').slice(0, 200),
    coverImage: book.coverImage && book.coverImage.length < 900000 ? String(book.coverImage) : '',
    published: Boolean(book.published),
    status: String(book.status || 'On-Going').slice(0, 30),
    tags: Array.isArray(book.tags) ? book.tags.slice(0, 10) : [],
    likes: isNew ? 0 : Number(existingData?.likes ?? book.likes ?? 0),
    views: isNew ? 1 : Number(existingData?.views ?? book.views ?? 1),
    ratingSum: isNew ? 0 : Number(existingData?.ratingSum ?? book.ratingSum ?? 0),
    ratingCount: isNew ? 0 : Number(existingData?.ratingCount ?? book.ratingCount ?? 0),
    fontFamily: book.fontFamily || 'Playfair Display',
    fontSize: Number(book.fontSize || 17),
    lineHeight: Number(book.lineHeight || 1.75),
    paperBg: book.paperBg || 'sepia',
    paperLines: book.paperLines || 'lined',
    dropCap: Boolean(book.dropCap),
    dropCapColor: book.dropCapColor || '#d97706',
    contributors: book.contributors || {},
    characters: Array.isArray(book.characters) ? book.characters.slice(0, 30) : [],
    locations: Array.isArray(book.locations) ? book.locations.slice(0, 30) : [],
    pages: (book.pages || []).slice(0, 200).map((p) => ({
      id: p.id,
      label: String(p.label || '1').slice(0, 20),
      type: p.type || 'chapter',
      layout: p.layout || 'text',
      title: String(p.title || '').slice(0, 150),
      content: String(p.content || '').slice(0, 30000),
    })),
    updatedAt: serverTimestamp(),
  };

  await setDoc(bookRef, payload, { merge: true });
}

export async function deleteBookFromCloud(bookId: string): Promise<void> {
  const auth = getClientAuth();
  if (!auth.currentUser) return;
  const db = getClientDb();
  await deleteDoc(doc(db, 'books', bookId));
}

function mapCloudBook(d: { id: string; data: () => Record<string, unknown> }, isMine = false): Book {
  const data = d.data();
  const pages = Array.isArray(data.pages) ? (data.pages as Book['pages']) : [];
  const ratingSum = Number(data.ratingSum || 0);
  const ratingCount = Number(data.ratingCount || 0);
  const rating = ratingCount > 0 ? Number((ratingSum / ratingCount).toFixed(1)) : 5.0;
  const updatedAtRaw = data.updatedAt as { toDate?: () => Date } | string | undefined;
  const updatedAt =
    typeof updatedAtRaw === 'object' && updatedAtRaw?.toDate
      ? updatedAtRaw.toDate().toISOString()
      : typeof updatedAtRaw === 'string'
        ? updatedAtRaw
        : new Date().toISOString();

  return {
    id: d.id,
    ownerUid: String(data.ownerUid || ''),
    title: String(data.title || 'Tanpa Judul'),
    author: String(data.author || 'Penulis'),
    category: (['Novel', 'Light Novel', 'Manga', 'Cerpen'].includes(String(data.category))
      ? data.category
      : 'Novel') as BookCategory,
    genre: String(data.genre || 'Fantasi'),
    synopsis: String(data.synopsis || ''),
    coverColor: String(data.coverColor || '#92400e'),
    coverGradient: data.coverGradient ? String(data.coverGradient) : undefined,
    coverImage: data.coverImage ? String(data.coverImage) : undefined,
    published: Boolean(data.published),
    status: (['On-Going', 'Tamat', 'Hiatus'].includes(String(data.status))
      ? data.status
      : 'On-Going') as Book['status'],
    tags: Array.isArray(data.tags) ? (data.tags as string[]) : [],
    pagesCount: pages.length || Number(data.pagesCount || 1),
    pages,
    likes: Number(data.likes || 0),
    views: Number(data.views || 0),
    rating,
    ratingSum,
    ratingCount,
    fontFamily: data.fontFamily ? String(data.fontFamily) : 'Playfair Display',
    fontSize: Number(data.fontSize || 17),
    lineHeight: Number(data.lineHeight || 1.75),
    paperBg: data.paperBg ? String(data.paperBg) : 'sepia',
    paperLines: data.paperLines ? String(data.paperLines) : 'lined',
    dropCap: Boolean(data.dropCap),
    dropCapColor: data.dropCapColor ? String(data.dropCapColor) : '#d97706',
    contributors: (data.contributors as Book['contributors']) || {},
    characters: Array.isArray(data.characters) ? (data.characters as Book['characters']) : [],
    locations: Array.isArray(data.locations) ? (data.locations as Book['locations']) : [],
    isMine,
    fromCloud: true,
    updatedAt,
  };
}

export async function fetchPublishedBooksFromCloud(): Promise<Book[]> {
  const db = getClientDb();
  const q = query(collection(db, 'books'), where('published', '==', true), limit(40));
  const snap = await getDocs(q);
  return snap.docs.map((d) => mapCloudBook(d, false));
}

export async function fetchMyBooksFromCloud(uid: string): Promise<Book[]> {
  if (!uid) return [];
  const db = getClientDb();
  const q = query(collection(db, 'books'), where('ownerUid', '==', uid), limit(50));
  const snap = await getDocs(q);
  return snap.docs.map((d) => mapCloudBook(d, true));
}

export async function updateBookEngagementInCloud(book: Book): Promise<void> {
  const auth = getClientAuth();
  if (!auth.currentUser || !book?.published) return;
  try {
    const db = getClientDb();
    await updateDoc(doc(db, 'books', book.id), {
      likes: Math.max(0, Number(book.likes || 0)),
      views: Math.max(0, Number(book.views || 0)),
      ratingSum: Math.max(0, Number(book.ratingSum || 0)),
      ratingCount: Math.max(0, Number(book.ratingCount || 0)),
    });
  } catch {
    // skip if rules disallow or offline
  }
}

export async function addCommentToCloud(
  bookId: string,
  user: User | null,
  authorName: string,
  text: string
): Promise<string> {
  if (!user) throw new Error('Wajib login Google untuk berkomentar.');
  const db = getClientDb();
  const ref = await addDoc(collection(db, 'books', bookId, 'comments'), {
    authorUid: user.uid,
    author: String(authorName || user.displayName || 'Pembaca').slice(0, 80),
    text: String(text || '').slice(0, 1000),
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function fetchCommentsFromCloud(bookId: string): Promise<BookComment[] | null> {
  try {
    const db = getClientDb();
    const q = query(collection(db, 'books', bookId, 'comments'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      const createdAt = data.createdAt as { toDate?: () => Date } | undefined;
      return {
        id: d.id,
        authorUid: String(data.authorUid || ''),
        author: String(data.author || 'Pembaca'),
        text: String(data.text || ''),
        date: createdAt?.toDate ? createdAt.toDate().toLocaleDateString('id-ID') : 'Baru saja',
      };
    });
  } catch {
    return null;
  }
}

export async function deleteCommentFromCloud(bookId: string, commentId: string): Promise<void> {
  const auth = getClientAuth();
  if (!auth.currentUser || !commentId) return;
  const db = getClientDb();
  await deleteDoc(doc(db, 'books', bookId, 'comments', commentId));
}

