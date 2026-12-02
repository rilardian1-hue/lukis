// js/firebase.js — Firebase Authentication (Google Sign-In) & Cloud Firestore Database

import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-auth.js';
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  query,
  where,
  limit,
  serverTimestamp
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js';

// Konfigurasi Firebase Web dari proyek runaanime (/home/iruna/Dokumen/music runa)
const firebaseConfig = {
  apiKey: 'AIzaSyDgBUVZR-1Dz6RZS8kzD8cxGXFaCWWGKX8',
  authDomain: 'runaanime.firebaseapp.com',
  projectId: 'runaanime',
  storageBucket: 'runaanime.firebasestorage.app',
  messagingSenderId: '521333293493',
  appId: '1:521333293493:web:6ea5e0f8b174c9d776d9fc'
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export function onAuthChange(callback) {
  return onAuthStateChanged(auth, callback);
}

export async function signInWithGoogle() {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    await saveUserProfile(result.user);
    return { user: result.user, error: null };
  } catch (err) {
    console.error('Firebase Google Sign-In Error:', err);
    const code = err?.code || '';
    let msg = `Gagal masuk dengan Google (${code || err?.message || 'unknown'}).`;
    if (code === 'auth/popup-closed-by-user') {
      msg = 'Jendela login Google ditutup sebelum selesai.';
    } else if (code === 'auth/unauthorized-domain') {
      msg = `Domain "${window.location.hostname}" belum diizinkan di Firebase Console (Authentication > Settings > Authorized domains).`;
    } else if (code === 'auth/operation-not-allowed') {
      msg = 'Login Google belum diaktifkan di Firebase Console (Authentication > Sign-in method > Google).';
    } else if (code === 'auth/popup-blocked') {
      msg = 'Popup diblokir browser. Izinkan popup untuk situs ini.';
    } else if (code === 'auth/network-request-failed') {
      msg = 'Koneksi jaringan gagal saat menghubungi Firebase Auth.';
    }
    return { user: null, error: msg };
  }
}

export async function signOutGoogle() {
  await signOut(auth);
}

export async function saveUserProfile(user) {
  if (!user) return;
  try {
    await setDoc(doc(db, 'users', user.uid), {
      uid: user.uid,
      displayName: (user.displayName || 'Penulis').slice(0, 80),
      photoURL: user.photoURL || '',
      lastLoginAt: serverTimestamp()
    }, { merge: true });
  } catch (_) {}
}

export async function syncBookToCloud(book, user) {
  if (!user) throw new Error('Silakan login dengan Google terlebih dahulu.');
  const bookRef = doc(db, 'books', book.id);
  let existingData = null;
  try {
    const existing = await getDoc(bookRef);
    if (existing.exists()) existingData = existing.data();
  } catch (_) {}
  const isNew = !existingData;

  const payload = {
    id: book.id,
    ownerUid: user.uid,
    title: String(book.title || 'Tanpa Judul').slice(0, 200),
    author: String(book.author || user.displayName || 'Penulis').slice(0, 100),
    category: ['Novel', 'Light Novel', 'Manga', 'Cerpen'].includes(book.category) ? book.category : 'Novel',
    genre: String(book.genre || 'Fantasi').slice(0, 60),
    synopsis: String(book.synopsis || '').slice(0, 1000),
    coverGradient: String(book.coverGradient || ''),
    published: Boolean(book.published),
    status: String(book.status || 'On-Going').slice(0, 30),
    tags: Array.isArray(book.tags) ? book.tags.slice(0, 10) : [],
    likes: isNew ? 0 : Number(existingData?.likes ?? book.likes ?? 0),
    views: isNew ? 1 : Number(existingData?.views ?? book.views ?? 1),
    ratingSum: isNew ? 0 : Number(existingData?.ratingSum ?? book.ratingSum ?? 0),
    ratingCount: isNew ? 0 : Number(existingData?.ratingCount ?? book.ratingCount ?? 0),
    fontFamily: book.fontFamily || 'Crimson Pro',
    fontSize: Number(book.fontSize || 17),
    lineHeight: Number(book.lineHeight || 1.75),
    paperBg: book.paperBg || 'white',
    paperLines: book.paperLines || 'lined',
    dropCap: Boolean(book.dropCap),
    dropCapColor: book.dropCapColor || '#2563eb',
    contributors: book.contributors || {},
    pages: (book.pages || []).slice(0, 200).map(p => ({
      id: p.id,
      label: String(p.label || '1').slice(0, 20),
      type: p.type || 'chapter',
      layout: p.layout || 'text',
      title: String(p.title || '').slice(0, 150),
      content: String(p.content || '').slice(0, 30000)
    })),
    updatedAt: serverTimestamp()
  };

  await setDoc(bookRef, payload, { merge: true });
}

export async function deleteBookFromCloud(bookId) {
  if (!auth.currentUser) return;
  await deleteDoc(doc(db, 'books', bookId));
}

export async function fetchPublishedBooksFromCloud() {
  const q = query(collection(db, 'books'), where('published', '==', true), limit(40));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ ...d.data(), id: d.id, fromCloud: true }));
}

export async function fetchMyBooksFromCloud(uid) {
  if (!uid) return [];
  const q = query(collection(db, 'books'), where('ownerUid', '==', uid), limit(50));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ ...d.data(), id: d.id, isMine: true, fromCloud: true }));
}

export async function updateBookEngagementInCloud(book) {
  if (!auth.currentUser || !book?.published) return;
  try {
    await updateDoc(doc(db, 'books', book.id), {
      likes: Math.max(0, Number(book.likes || 0)),
      views: Math.max(0, Number(book.views || 0)),
      ratingSum: Math.max(0, Number(book.ratingSum || 0)),
      ratingCount: Math.max(0, Number(book.ratingCount || 0))
    });
  } catch (err) {
    console.warn('Engagement sync skipped:', err.message);
  }
}

export async function addCommentToCloud(bookId, user, authorName, text) {
  if (!user) throw new Error('Wajib login Google untuk berkomentar.');
  const ref = await addDoc(collection(db, 'books', bookId, 'comments'), {
    authorUid: user.uid,
    author: String(authorName || user.displayName || 'Pembaca').slice(0, 80),
    text: String(text || '').slice(0, 1000),
    createdAt: serverTimestamp()
  });
  return ref.id;
}

export async function fetchCommentsFromCloud(bookId) {
  try {
    const q = query(collection(db, 'books', bookId, 'comments'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map(d => {
      const data = d.data();
      return {
        id: d.id,
        authorUid: data.authorUid || '',
        author: data.author || 'Pembaca',
        text: data.text || '',
        date: data.createdAt?.toDate ? data.createdAt.toDate().toLocaleDateString('id-ID') : 'Baru saja'
      };
    });
  } catch (_) {
    return null;
  }
}

export async function deleteCommentFromCloud(bookId, commentId) {
  if (!auth.currentUser || !commentId) return;
  await deleteDoc(doc(db, 'books', bookId, 'comments', commentId));
}

