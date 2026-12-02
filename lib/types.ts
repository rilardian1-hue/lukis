export type BookCategory = 'Novel' | 'Light Novel' | 'Manga' | 'Cerpen';

export type BookStatus = 'On-Going' | 'Tamat' | 'Hiatus';

export interface Book {
  id: string;
  ownerUid: string;
  title: string;
  author: string;
  category: BookCategory;
  genre: string;
  synopsis: string;
  coverColor: string;
  coverImage?: string;
  published: boolean;
  status: BookStatus;
  pagesCount: number;
  likes: number;
  views: number;
  rating: number;
  updatedAt: string;
}

