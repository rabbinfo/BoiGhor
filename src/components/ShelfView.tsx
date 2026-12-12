import React, { useState } from 'react';
import { BookOpen, Globe, Lock, Trash2 } from 'lucide-react';
import { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { BookRecord, ShelfItemRecord } from '../types/book';
import { BookCover } from './BookCover';
import { deleteLocalPdf } from '../utils/localPdfStore';

interface ShelfViewProps {
  user: User | null;
  isAdmin: boolean;
  books: BookRecord[];
  shelfItems: Record<string, ShelfItemRecord>;
  onOpenBook: (book: BookRecord) => void;
  onRequireSignIn: () => void;
  onBookDeleted: (bookId: string) => void;
  onBookUpdated: (book: BookRecord) => void;
  onGoUpload: () => void;
}

export const ShelfView: React.FC<ShelfViewProps> = ({
  user,
  isAdmin,
  books,
  shelfItems,
  onOpenBook,
  onRequireSignIn,
  onBookDeleted,
  onBookUpdated,
  onGoUpload,
}) => {
  const [subTab, setSubTab] = useState<'saved' | 'uploaded'>('saved');
  const [busyId, setBusyId] = useState<string | null>(null);

  if (!user) {
    return (
      <section className="max-w-2xl mx-auto py-12 text-center space-y-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 space-y-4">
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            আপনার ব্যক্তিগত বইয়ের শেলফ
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            বুকমার্ক করা বই এবং পড়ার অগ্রগতি দেখতে Google দিয়ে সাইন ইন করুন।
          </p>
          <button
            type="button"
            onClick={onRequireSignIn}
            className="min-h-[48px] px-6 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold transition-colors"
          >
            Google দিয়ে সাইন ইন করুন
          </button>
        </div>
      </section>
    );
  }

  const savedEntries = Object.values(shelfItems);
  const myUploadedBooks = isAdmin ? books.filter((b) => !b.isStarter) : [];

  const handleToggleVisibility = async (book: BookRecord) => {
    if (!isAdmin) return;
    setBusyId(book.id);
    const nextVisibility = book.visibility === 'public' ? 'private' : 'public';
    try {
      await updateDoc(doc(db, 'books', book.id), {
        visibility: nextVisibility,
        updatedAt: serverTimestamp(),
      });
      onBookUpdated({ ...book, visibility: nextVisibility });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `books/${book.id}`);
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteBook = async (book: BookRecord) => {
    if (!isAdmin) return;
    setBusyId(book.id);
    try {
      const chaptersSnap = await getDocs(
        query(collection(db, 'books', book.id, 'chapters'), limit(450)),
      );
      const batch = writeBatch(db);
      chaptersSnap.docs.slice(0, 450).forEach((ch) => {
        batch.delete(ch.ref);
      });
      batch.delete(doc(db, 'books', book.id));
      await batch.commit();
      if (book.fileFormat === 'pdf') {
        await deleteLocalPdf(book.id);
      }
      onBookDeleted(book.id);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `books/${book.id}`);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            আমার বইয়ের শেলফ
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {isAdmin
              ? 'সংরক্ষিত বই ও অ্যাডমিন প্রকাশিত বইসমূহ পরিচালনা করুন।'
              : 'আপনার বুকমার্ক করা বই ও পড়ার অগ্রগতি এখানে সংরক্ষিত আছে।'}
          </p>
        </div>

        {isAdmin && (
          <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800 self-start">
            <button
              type="button"
              onClick={() => setSubTab('saved')}
              className={`min-h-[40px] px-4 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                subTab === 'saved'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              সংরক্ষিত ({savedEntries.length})
            </button>
            <button
              type="button"
              onClick={() => setSubTab('uploaded')}
              className={`min-h-[40px] px-4 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                subTab === 'uploaded'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              অ্যাডমিন বই ({myUploadedBooks.length})
            </button>
          </div>
        )}
      </div>

      {(!isAdmin || subTab === 'saved') ? (
        savedEntries.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center space-y-3">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              আপনার শেলফে এখনও কোনো বই বুকমার্ক করা হয়নি। লাইব্রেরি থেকে যেকোনো বই খুলে বুকমার্ক চাপুন।
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedEntries.map((item) => {
              const matchedBook = books.find((b) => b.id === item.bookId);
              return (
                <div
                  key={item.bookId}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-center gap-4"
                >
                  <div className="w-16 shrink-0">
                    <BookCover
                      title={item.bookTitle}
                      author={item.bookAuthor}
                      coverTheme={matchedBook?.coverTheme ?? 'emerald'}
                      coverImage={matchedBook?.coverImage}
                      compact
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                      {item.bookTitle}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {item.bookAuthor}
                    </p>
                    <p className="text-xs text-teal-700 dark:text-teal-400 font-medium tabular-nums">
                      {item.status === 'completed'
                        ? 'পড়া সম্পন্ন'
                        : `অধ্যায় ${item.currentChapter + 1}-এ আছেন`}
                    </p>
                    {matchedBook && (
                      <button
                        type="button"
                        onClick={() => onOpenBook(matchedBook)}
                        className="min-h-[36px] px-3 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-teal-700 hover:text-white text-xs font-semibold transition-colors inline-flex items-center gap-1.5"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>পড়া শুরু করুন</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : myUploadedBooks.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            আপনি এখনও কোনো বই আপলোড করেননি।
          </p>
          <button
            type="button"
            onClick={onGoUpload}
            className="min-h-[44px] px-5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold transition-colors"
          >
            প্রথম বই আপলোড করুন
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {myUploadedBooks.map((book) => (
            <div
              key={book.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-start gap-4"
            >
              <div className="w-20 shrink-0">
                <BookCover
                  title={book.title}
                  author={book.author}
                  coverTheme={book.coverTheme}
                  coverImage={book.coverImage}
                  compact
                />
              </div>
              <div className="min-w-0 flex-1 space-y-2">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 truncate">
                    {book.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {book.author} · {book.category} · {book.chapterCount} অধ্যায়
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onOpenBook(book)}
                    className="min-h-[38px] px-3 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold transition-colors"
                  >
                    পড়ুন
                  </button>
                  <button
                    type="button"
                    disabled={busyId === book.id}
                    onClick={() => void handleToggleVisibility(book)}
                    className="min-h-[38px] px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    {book.visibility === 'public' ? (
                      <>
                        <Globe className="w-3.5 h-3.5" />
                        <span>Public</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-3.5 h-3.5" />
                        <span>Private</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={busyId === book.id}
                    onClick={() => void handleDeleteBook(book)}
                    aria-label="বই মুছে ফেলুন"
                    className="min-h-[38px] px-3 rounded-lg border border-rose-200 dark:border-rose-900/50 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>মুছুন</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
