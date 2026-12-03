'use server';

import { getAdminDb } from '@/lib/firebase/admin';
import { SAMPLE_BOOKS } from '@/lib/store';
import type { Book, BookCategory, BookPage, BookStatus } from '@/lib/types';

export async function getBooks(): Promise<Book[]> {
  try {
    const db = getAdminDb();
    const snapshot = await db
      .collection('books')
      .where('published', '==', true)
      .limit(36)
      .get();

    if (snapshot.empty) {
      return SAMPLE_BOOKS;
    }

    return snapshot.docs.map((doc) => {
      const d = doc.data();
      const ratingCount = Number(d.ratingCount || 0);
      const ratingSum = Number(d.ratingSum || 0);
      const computedRating = ratingCount > 0 ? Number((ratingSum / ratingCount).toFixed(1)) : 5.0;
      const pages: BookPage[] = Array.isArray(d.pages) ? d.pages : [];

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
        coverGradient: typeof d.coverGradient === 'string' ? d.coverGradient : undefined,
        coverImage: typeof d.coverImage === 'string' ? d.coverImage : undefined,
        published: Boolean(d.published),
        status: (['On-Going', 'Tamat', 'Hiatus'].includes(d.status)
          ? d.status
          : 'On-Going') as BookStatus,
        tags: Array.isArray(d.tags) ? d.tags : [],
        pagesCount: pages.length || Number(d.pagesCount || 1),
        pages,
        likes: Number(d.likes || 0),
        views: Number(d.views || 0),
        rating: computedRating,
        ratingSum,
        ratingCount,
        fontFamily: typeof d.fontFamily === 'string' ? d.fontFamily : 'Playfair Display',
        fontSize: Number(d.fontSize || 17),
        lineHeight: Number(d.lineHeight || 1.75),
        paperBg: typeof d.paperBg === 'string' ? d.paperBg : 'sepia',
        paperLines: typeof d.paperLines === 'string' ? d.paperLines : 'lined',
        dropCap: Boolean(d.dropCap),
        dropCapColor: typeof d.dropCapColor === 'string' ? d.dropCapColor : '#d97706',
        contributors: d.contributors || {},
        characters: Array.isArray(d.characters) ? d.characters : [],
        locations: Array.isArray(d.locations) ? d.locations : [],
        updatedAt: d.updatedAt?.toDate ? d.updatedAt.toDate().toISOString() : new Date().toISOString(),
      };
    });
  } catch (error) {
    console.error('[Server Action] getBooks fallback:', error);
    return SAMPLE_BOOKS;
  }
}
