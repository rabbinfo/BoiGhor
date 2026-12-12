export const ADMIN_EMAIL = 'mdrabbimia.info@gmail.com';

export const BOOK_CATEGORIES = [
  'উপন্যাস',
  'গল্প',
  'কবিতা',
  'ইসলামিক',
  'বিজ্ঞান ও প্রযুক্তি',
  'প্রোগ্রামিং ও কোডিং',
  'ইতিহাস',
  'একাডেমিক',
  'আত্ম-উন্নয়ন',
  'শিশুতোষ',
  'অন্যান্য',
] as const;

export type BookCategory = (typeof BOOK_CATEGORIES)[number];

export const BOOK_LANGUAGES = [
  'বাংলা',
  'English',
  'দ্বিভাষিক',
  'আরবি',
  'হিন্দি',
  'উর্দু',
  'অন্যান্য ভাষা',
] as const;
export type BookLanguage = (typeof BOOK_LANGUAGES)[number];

export const COVER_THEMES = [
  'emerald',
  'navy',
  'amber',
  'sage',
  'charcoal',
  'crimson',
] as const;
export type CoverTheme = (typeof COVER_THEMES)[number];

export type FileFormat = 'text' | 'markdown' | 'pdf';
export type BookVisibility = 'public' | 'private';
export type ShelfStatus = 'reading' | 'saved' | 'completed';
export type ReaderTheme = 'light' | 'sepia' | 'dark';
export type AppTab = 'library' | 'upload' | 'shelf' | 'blueprint';

export const BLUEPRINT_LIMITS = {
  MAX_TITLE_LENGTH: 160,
  MAX_AUTHOR_LENGTH: 120,
  MAX_DESCRIPTION_LENGTH: 1200,
  MAX_CHAPTER_CONTENT_LENGTH: 150000,
  MAX_CHAPTERS: 500,
  MAX_PAGE_COUNT: 20000,
  MAX_UPLOADER_NAME_LENGTH: 100,
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
} as const;

export interface BookRecord {
  id: string;
  title: string;
  author: string;
  category: BookCategory;
  language: BookLanguage;
  description: string;
  coverTheme: CoverTheme;
  coverImage?: string;
  fileFormat: FileFormat;
  pageCount: number;
  chapterCount: number;
  visibility: BookVisibility;
  uploaderId: string;
  uploaderName: string;
  createdAt?: unknown;
  updatedAt?: unknown;
  isStarter?: boolean;
}

export interface ChapterRecord {
  id: string;
  bookId: string;
  chapterIndex: number;
  title: string;
  content: string;
  uploaderId: string;
  createdAt?: unknown;
}

export interface ShelfItemRecord {
  bookId: string;
  userId: string;
  status: ShelfStatus;
  currentChapter: number;
  isFavorite: boolean;
  bookTitle: string;
  bookAuthor: string;
  updatedAt?: unknown;
}
