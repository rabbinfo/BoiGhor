import React, { useEffect, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  List,
  Minus,
  Plus,
  X,
} from 'lucide-react';
import { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { STARTER_CHAPTERS } from '../data/starterBooks';
import {
  BookRecord,
  ChapterRecord,
  ReaderTheme,
  ShelfItemRecord,
  ShelfStatus,
} from '../types/book';
import { getLocalPdf } from '../utils/localPdfStore';

interface BookReaderModalProps {
  book: BookRecord;
  user: User | null;
  shelfItem?: ShelfItemRecord;
  onClose: () => void;
  onRequireSignIn: () => void;
  onShelfUpdated: (item: ShelfItemRecord) => void;
}

export const BookReaderModal: React.FC<BookReaderModalProps> = ({
  book,
  user,
  shelfItem,
  onClose,
  onRequireSignIn,
  onShelfUpdated,
}) => {
  const [chapters, setChapters] = useState<ChapterRecord[]>([]);
  const [currentChapterIndex, setCurrentChapterIndex] = useState<number>(
    shelfItem?.currentChapter ?? 0,
  );
  const [loading, setLoading] = useState(true);
  const [readerTheme, setReaderTheme] = useState<ReaderTheme>('light');
  const [fontSize, setFontSize] = useState<number>(18);
  const [showChapterMenu, setShowChapterMenu] = useState(false);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [savingShelf, setSavingShelf] = useState(false);

  useEffect(() => {
    let active = true;
    let createdObjectUrl: string | null = null;

    async function loadBookContent() {
      setLoading(true);
      try {
        if (book.isStarter) {
          const starterList = STARTER_CHAPTERS[book.id] || [];
          if (active) {
            setChapters(starterList);
          }
        } else {
          const chaptersPath = `books/${book.id}/chapters`;
          try {
            const q = query(
              collection(db, chaptersPath),
              orderBy('chapterIndex', 'asc'),
              limit(100),
            );
            const snapshot = await getDocs(q);
            if (active) {
              const loaded = snapshot.docs.map((d) => ({
                id: d.id,
                ...(d.data() as Omit<ChapterRecord, 'id'>),
              }));
              setChapters(loaded);
            }
          } catch (error) {
            handleFirestoreError(error, OperationType.LIST, chaptersPath);
          }
        }

        if (book.fileFormat === 'pdf') {
          const blob = await getLocalPdf(book.id);
          if (blob && active) {
            createdObjectUrl = URL.createObjectURL(blob);
            setPdfUrl(createdObjectUrl);
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadBookContent();

    return () => {
      active = false;
      if (createdObjectUrl) {
        URL.revokeObjectURL(createdObjectUrl);
      }
    };
  }, [book]);

  const currentChapter = chapters[currentChapterIndex] ?? chapters[0];

  const saveShelfProgress = async (
    nextStatus: ShelfStatus,
    chapterIdx: number,
    nextFavorite: boolean,
  ) => {
    if (!user) {
      onRequireSignIn();
      return;
    }
    setSavingShelf(true);
    const shelfPath = `users/${user.uid}/shelf/${book.id}`;
    const payload = {
      bookId: book.id,
      userId: user.uid,
      status: nextStatus,
      currentChapter: chapterIdx,
      isFavorite: nextFavorite,
      bookTitle: book.title.slice(0, 160),
      bookAuthor: book.author.slice(0, 120),
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(doc(db, 'users', user.uid, 'shelf', book.id), payload);
      onShelfUpdated({
        ...payload,
        updatedAt: new Date().toISOString(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, shelfPath);
    } finally {
      setSavingShelf(false);
    }
  };

  const handleChangeChapter = (nextIdx: number) => {
    if (nextIdx < 0 || nextIdx >= chapters.length) return;
    setCurrentChapterIndex(nextIdx);
    setShowChapterMenu(false);
    if (user && shelfItem) {
      const nextStatus: ShelfStatus =
        nextIdx === chapters.length - 1 ? 'completed' : 'reading';
      void saveShelfProgress(nextStatus, nextIdx, shelfItem.isFavorite);
    }
  };

  const paperClasses =
    readerTheme === 'sepia'
      ? 'bg-[#F5EEDC] text-[#3B2F23] border-[#E6DAC1]'
      : readerTheme === 'dark'
        ? 'bg-slate-950 text-slate-200 border-slate-800'
        : 'bg-[#FAF9F6] text-slate-900 border-slate-200';

  const headerClasses =
    readerTheme === 'sepia'
      ? 'bg-[#EFE6D0]/95 border-[#E0D4B8] text-[#3B2F23]'
      : readerTheme === 'dark'
        ? 'bg-slate-900/95 border-slate-800 text-slate-100'
        : 'bg-white/95 border-slate-200 text-slate-900';

  const isSaved = Boolean(shelfItem);
  const isCompleted = shelfItem?.status === 'completed';

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col ${paperClasses}`}
      role="dialog"
      aria-modal="true"
      aria-label={`${book.title} রিডার`}
    >
      {/* Reader Top Bar */}
      <header
        className={`flex items-center justify-between gap-3 px-4 sm:px-6 h-14 border-b backdrop-blur-md shrink-0 ${headerClasses}`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onClose}
            aria-label="রিডার বন্ধ করুন"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-black/5 dark:hover:bg-white/10 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-bold truncate">{book.title}</h2>
            <p className="text-xs opacity-70 truncate">{book.author}</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {chapters.length > 1 && (
            <button
              type="button"
              onClick={() => setShowChapterMenu((prev) => !prev)}
              className="min-h-[44px] px-3 rounded-xl border border-current/15 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-black/5 dark:hover:bg-white/10 whitespace-nowrap"
            >
              <List className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">সূচিপত্র</span>
              <span className="tabular-nums">
                {currentChapterIndex + 1}/{chapters.length}
              </span>
            </button>
          )}
          <button
            type="button"
            disabled={savingShelf}
            onClick={() =>
              void saveShelfProgress(
                shelfItem?.status ?? 'reading',
                currentChapterIndex,
                !(shelfItem?.isFavorite ?? false),
              )
            }
            aria-label="বইটি শেলফে সংরক্ষণ করুন"
            className={`min-h-[44px] min-w-[44px] px-3 rounded-xl inline-flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors ${
              isSaved
                ? 'bg-teal-700 text-white'
                : 'border border-current/15 hover:bg-black/5 dark:hover:bg-white/10'
            }`}
          >
            {isSaved ? (
              <BookmarkCheck className="w-4 h-4" />
            ) : (
              <Bookmark className="w-4 h-4" />
            )}
            <span className="hidden sm:inline">{isSaved ? 'সংরক্ষিত' : 'বুকমার্ক'}</span>
          </button>
        </div>
      </header>

      {/* Reader Controls Bar */}
      <div
        className={`flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-2 border-b text-xs shrink-0 ${headerClasses}`}
      >
        <div className="flex items-center gap-1.5">
          <span className="opacity-70 mr-1">পৃষ্ঠার রঙ:</span>
          {(['light', 'sepia', 'dark'] as ReaderTheme[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setReaderTheme(mode)}
              className={`min-h-[36px] px-3 rounded-lg font-medium transition-colors whitespace-nowrap ${
                readerTheme === mode
                  ? 'bg-teal-700 text-white'
                  : 'border border-current/15 hover:bg-black/5 dark:hover:bg-white/10'
              }`}
            >
              {mode === 'light' ? 'সাদা' : mode === 'sepia' ? 'সেপিয়া' : 'রাত'}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="opacity-70">অক্ষর:</span>
          <button
            type="button"
            onClick={() => setFontSize((s) => Math.max(15, s - 1))}
            aria-label="লেখা ছোট করুন"
            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg border border-current/15 hover:bg-black/5"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <span className="w-8 text-center font-semibold tabular-nums">{fontSize}</span>
          <button
            type="button"
            onClick={() => setFontSize((s) => Math.min(26, s + 1))}
            aria-label="লেখা বড় করুন"
            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg border border-current/15 hover:bg-black/5"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Chapter Drawer Overlay */}
      {showChapterMenu && (
        <div className="border-b border-current/15 bg-black/5 dark:bg-white/5 px-4 sm:px-6 py-3 max-h-60 overflow-y-auto shrink-0">
          <div className="max-w-3xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-2">
            {chapters.map((ch, idx) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => handleChangeChapter(idx)}
                className={`text-left px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  idx === currentChapterIndex
                    ? 'bg-teal-700 text-white'
                    : 'bg-white/60 dark:bg-slate-800/70 hover:bg-white dark:hover:bg-slate-800'
                }`}
              >
                <span className="tabular-nums opacity-70 mr-2">{idx + 1}.</span>
                <span className="truncate">{ch.title}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Reading Area */}
      <main className="flex-1 overflow-y-auto px-4 sm:px-8 py-8">
        <div className="max-w-[68ch] mx-auto space-y-6">
          {loading ? (
            <div className="py-16 text-center text-sm opacity-70">
              বইয়ের পাতা খোলা হচ্ছে...
            </div>
          ) : (
            <>
              {pdfUrl && (
                <div className="rounded-2xl border border-current/15 overflow-hidden bg-white dark:bg-slate-900">
                  <div className="flex items-center justify-between px-4 py-2.5 border-b border-current/10 text-xs">
                    <span className="font-semibold">অফলাইন PDF ডকুমেন্ট</span>
                    <a
                      href={pdfUrl}
                      download={`${book.title}.pdf`}
                      className="inline-flex items-center gap-1.5 text-teal-700 dark:text-teal-400 font-semibold hover:underline"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>ডাউনলোড</span>
                    </a>
                  </div>
                  <iframe
                    src={pdfUrl}
                    title={book.title}
                    className="w-full h-[65vh] border-0"
                  />
                </div>
              )}

              {currentChapter ? (
                <article className="space-y-6">
                  <header className="pb-4 border-b border-current/15 space-y-1.5">
                    <p className="text-xs opacity-70">
                      {book.category} · {book.language}
                    </p>
                    <h1 className="font-serif-book text-2xl sm:text-3xl font-bold leading-snug">
                      {currentChapter.title}
                    </h1>
                  </header>
                  <div
                    className="font-serif-book whitespace-pre-line leading-[1.85]"
                    style={{ fontSize: `${fontSize}px` }}
                  >
                    {currentChapter.content}
                  </div>
                </article>
              ) : (
                <div className="py-12 text-center text-sm opacity-75">
                  এই বইয়ের কোনো অধ্যায় এখনও যোগ করা হয়নি।
                </div>
              )}
            </>
          )}
        </div>
      </main>

      {/* Bottom Thumb Navigation Bar */}
      <footer
        className={`flex items-center justify-between gap-3 px-4 sm:px-6 h-16 border-t shrink-0 pb-safe ${headerClasses}`}
      >
        <button
          type="button"
          disabled={currentChapterIndex <= 0}
          onClick={() => handleChangeChapter(currentChapterIndex - 1)}
          className="min-h-[44px] px-4 rounded-xl border border-current/15 inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold disabled:opacity-40 hover:bg-black/5 dark:hover:bg-white/10 transition-colors whitespace-nowrap"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>পূর্ববর্তী</span>
        </button>

        <button
          type="button"
          disabled={savingShelf}
          onClick={() =>
            void saveShelfProgress(
              isCompleted ? 'reading' : 'completed',
              currentChapterIndex,
              shelfItem?.isFavorite ?? true,
            )
          }
          className={`min-h-[44px] px-4 rounded-xl inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
            isCompleted
              ? 'bg-emerald-700 text-white'
              : 'border border-current/15 hover:bg-black/5 dark:hover:bg-white/10'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>{isCompleted ? 'পড়া সম্পন্ন' : 'পড়া শেষ চিহ্নিত করুন'}</span>
        </button>

        <button
          type="button"
          disabled={currentChapterIndex >= chapters.length - 1}
          onClick={() => handleChangeChapter(currentChapterIndex + 1)}
          className="min-h-[44px] px-4 rounded-xl bg-teal-700 hover:bg-teal-800 disabled:opacity-40 text-white inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
        >
          <span>পরবর্তী</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </footer>
    </div>
  );
};
