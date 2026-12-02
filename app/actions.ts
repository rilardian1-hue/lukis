'use server';

import { getAdminDb } from '@/lib/firebase/admin';
import type { Book, BookCategory, BookStatus } from '@/lib/types';

const FALLBACK_BOOKS: Book[] = [
  {
    id: 'kronik-langit-kertas',
    ownerUid: 'editorial-1',
    title: 'Kronik Langit Kertas',
    author: 'Raka Pratama',
    category: 'Novel',
    genre: 'Fantasi',
    synopsis:
      'Di kota tempat setiap ingatan dicetak menjadi buku, seorang penjilid muda menemukan halaman kosong yang menulis masa depan.',
    coverColor: '#292524',
    published: true,
    status: 'On-Going',
    pagesCount: 148,
    likes: 342,
    views: 2140,
    rating: 4.9,
    updatedAt: '2026-12-01T10:00:00.000Z',
  },
  {
    id: 'akademi-pedang-dan-pena',
    ownerUid: 'editorial-2',
    title: 'Akademi Pedang & Pena',
    author: 'Sora Takahashi',
    category: 'Light Novel',
    genre: 'Aksi',
    synopsis:
      'Seorang siswa peringkat terakhir mewarisi pena sihir yang mampu mengubah naskah menjadi jurus nyata di arena duel.',
    coverColor: '#1c1917',
    published: true,
    status: 'On-Going',
    pagesCount: 96,
    likes: 218,
    views: 1580,
    rating: 4.8,
    updatedAt: '2026-11-29T14:20:00.000Z',
  },
  {
    id: 'di-antara-salju-dan-akar-hangat',
    ownerUid: 'editorial-3',
    title: 'Di Antara Salju dan Akar Hangat',
    author: 'Elena Wijaya',
    category: 'Cerpen',
    genre: 'Sastra',
    synopsis:
      'Catatan musim dingin dua penjelajah yang menemukan rumah kaca tua di tengah hutan pinus yang membeku.',
    coverColor: '#27272a',
    published: true,
    status: 'Tamat',
    pagesCount: 24,
    likes: 164,
    views: 920,
    rating: 4.9,
    updatedAt: '2026-11-25T09:15:00.000Z',
  },
  {
    id: 'bayangan-stasiun-tengah',
    ownerUid: 'editorial-4',
    title: 'Bayangan Stasiun Tengah',
    author: 'Kuroda Ken',
    category: 'Manga',
    genre: 'Misteri',
    synopsis:
      'Komik monokrom tentang kereta terakhir pukul 00:00 yang hanya berhenti bagi mereka yang kehilangan sesuatu.',
    coverColor: '#18181b',
    published: true,
    status: 'On-Going',
    pagesCount: 62,
    likes: 289,
    views: 1923,
    rating: 4.7,
    updatedAt: '2026-11-20T21:00:00.000Z',
  },
];

export async function getBooks(): Promise<Book[]> {
  try {
    const db = getAdminDb();
    const snapshot = await db
      .collection('books')
      .where('published', '==', true)
      .limit(24)
      .get();

    if (snapshot.empty) {
      return FALLBACK_BOOKS;
    }

    return snapshot.docs.map((doc) => {
      const d = doc.data();
      const ratingCount = Number(d.ratingCount || 0);
      const ratingSum = Number(d.ratingSum || 0);
      const computedRating = ratingCount > 0 ? Number((ratingSum / ratingCount).toFixed(1)) : 4.8;

      return {
        id: doc.id,
        ownerUid: String(d.ownerUid || ''),
        title: String(d.title || 'Tanpa Judul'),
        author: String(d.author || 'Penulis'),
        category: (['Novel', 'Light Novel', 'Manga', 'Cerpen'].includes(d.category)
          ? d.category
          : 'Novel') as BookCategory,
        genre: String(d.genre || 'Umum'),
        synopsis: String(d.synopsis || ''),
        coverColor: String(d.coverColor || '#262626'),
        coverImage: typeof d.coverImage === 'string' ? d.coverImage : undefined,
        published: Boolean(d.published),
        status: (['On-Going', 'Tamat', 'Hiatus'].includes(d.status)
          ? d.status
          : 'On-Going') as BookStatus,
        pagesCount: Array.isArray(d.pages) ? d.pages.length : Number(d.pagesCount || 10),
        likes: Number(d.likes || 0),
        views: Number(d.views || 0),
        rating: computedRating,
        updatedAt: d.updatedAt?.toDate ? d.updatedAt.toDate().toISOString() : new Date().toISOString(),
      };
    });
  } catch (error) {
    console.error('[Server Action] getBooks fallback:', error);
    return FALLBACK_BOOKS;
  }
}

