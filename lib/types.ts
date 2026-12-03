export type BookCategory = 'Novel' | 'Light Novel' | 'Manga' | 'Cerpen';

export type BookStatus = 'On-Going' | 'Tamat' | 'Hiatus';

export type PageType = 'front' | 'chapter' | 'back';

export type PageLayout = 'text' | 'illustration' | 'manga-full';

export type RevisionStatus = 'draft' | 'revision' | 'final';

export interface BookPage {
  id: string;
  label: string;
  type: PageType;
  layout?: PageLayout;
  title: string;
  content: string;
  locked?: boolean;
  revision?: RevisionStatus;
  authorNote?: string;
}

export interface BookCharacter {
  id: string;
  name: string;
  role: string;
  trait: string;
  description: string;
}

export interface BookLocation {
  id: string;
  name: string;
  type: string;
  atmosphere: string;
  description: string;
}

export interface BookContributors {
  illustrator?: string;
  editor?: string;
  coverDesigner?: string;
  translator?: string;
}

export interface BookComment {
  id: string;
  authorUid: string;
  author: string;
  text: string;
  date: string;
}

export interface Book {
  id: string;
  ownerUid: string;
  title: string;
  author: string;
  publisher?: string;
  isbn?: string;
  edition?: string;
  printYear?: string;
  category: BookCategory;
  genre: string;
  synopsis: string;
  coverColor: string;
  coverGradient?: string;
  coverImage?: string;
  published: boolean;
  status: BookStatus;
  tags?: string[];
  pagesCount: number;
  pages: BookPage[];
  likes: number;
  views: number;
  rating: number;
  ratingSum?: number;
  ratingCount?: number;
  fontFamily?: string;
  fontSize?: number;
  lineHeight?: number;
  paperBg?: string;
  paperLines?: string;
  paperMargin?: 'narrow' | 'standard' | 'wide';
  dropCap?: boolean;
  dropCapColor?: string;
  showPageNumbers?: boolean;
  contributors?: BookContributors;
  characters?: BookCharacter[];
  locations?: BookLocation[];
  comments?: BookComment[];
  isMine?: boolean;
  fromCloud?: boolean;
  updatedAt: string;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
  penName: string;
  bio: string;
  specialty?: BookCategory;
  weeklyReadGoal?: number;
  writingStreak?: number;
  lastCheckInDate?: string;
  releaseDays?: string[];
  releaseTime?: string;
  releaseNote?: string;
  coins: number;
  xp: number;
  likedBookIds: string[];
  bookmarkedBookIds: string[];
  ratedBooks: Record<string, number>;
  followingAuthors: string[];
  notifications: Array<{
    id: string;
    text: string;
    time: string;
    read: boolean;
  }>;
}

export interface AppSettings {
  dailyWordGoal: number;
  pausePaperAnimations: boolean;
  soundFxEnabled: boolean;
  typewriterSound: boolean;
  showPageNumbers: boolean;
  readerZoom: number;
  readerBrightness: number;
  readerSpreadMode: 'double' | 'single';
}
