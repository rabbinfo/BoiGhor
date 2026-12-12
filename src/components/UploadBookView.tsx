import React, { useState } from 'react';
import { Check, FileText, Globe, Lock, ShieldAlert, ShieldCheck, UploadCloud } from 'lucide-react';
import { User } from 'firebase/auth';
import { collection, doc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  ADMIN_EMAIL,
  BLUEPRINT_LIMITS,
  BOOK_CATEGORIES,
  BOOK_LANGUAGES,
  BookCategory,
  BookLanguage,
  BookRecord,
  BookVisibility,
  COVER_THEMES,
  CoverTheme,
  FileFormat,
} from '../types/book';
import { BookCover } from './BookCover';
import { saveLocalPdf } from '../utils/localPdfStore';

interface UploadBookViewProps {
  user: User | null;
  isAdmin: boolean;
  onRequireSignIn: () => void;
  onBookUploaded: (book: BookRecord) => void;
}

interface DraftChapter {
  title: string;
  content: string;
}

function splitTextIntoChapters(rawText: string): DraftChapter[] {
  const cleaned = rawText.replace(/\r\n/g, '\n').trim();
  if (!cleaned) return [];

  const maxChunk = 120000;
  const headingRegex = /^(?:#{1,3}\s+.+|অধ্যায়\s+[\d০-৯]+.*|Chapter\s+\d+.*)$/gim;
  const matches = Array.from(cleaned.matchAll(headingRegex));

  if (matches.length >= 2) {
    const sections: DraftChapter[] = [];
    for (let i = 0; i < matches.length; i++) {
      const start = matches[i].index ?? 0;
      const end =
        i + 1 < matches.length ? (matches[i + 1].index ?? cleaned.length) : cleaned.length;
      const block = cleaned.slice(start, end).trim();
      const firstNewline = block.indexOf('\n');
      const rawTitle =
        firstNewline > -1
          ? block.slice(0, firstNewline).replace(/^#+\s*/, '').trim()
          : `অধ্যায় ${i + 1}`;
      const body = firstNewline > -1 ? block.slice(firstNewline + 1).trim() : block;
      if (body) {
        sections.push({
          title: rawTitle.slice(0, BLUEPRINT_LIMITS.MAX_TITLE_LENGTH) || `অধ্যায় ${i + 1}`,
          content: body.slice(0, BLUEPRINT_LIMITS.MAX_CHAPTER_CONTENT_LENGTH),
        });
      }
    }
    if (sections.length > 0) return sections.slice(0, 40);
  }

  const chunks: DraftChapter[] = [];
  for (let i = 0; i < cleaned.length; i += maxChunk) {
    const partIndex = Math.floor(i / maxChunk) + 1;
    chunks.push({
      title:
        chunks.length === 0 && cleaned.length <= maxChunk ? 'মূল অংশ' : `অধ্যায় ${partIndex}`,
      content: cleaned.slice(i, i + maxChunk),
    });
  }
  return chunks.slice(0, 40);
}

export const UploadBookView: React.FC<UploadBookViewProps> = ({
  user,
  isAdmin,
  onRequireSignIn,
  onBookUploaded,
}) => {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [category, setCategory] = useState<BookCategory>('উপন্যাস');
  const [language, setLanguage] = useState<BookLanguage>('বাংলা');
  const [description, setDescription] = useState('');
  const [coverTheme, setCoverTheme] = useState<CoverTheme>('emerald');
  const [visibility, setVisibility] = useState<BookVisibility>('public');
  const [fileFormat, setFileFormat] = useState<FileFormat>('text');
  const [chapterTitle, setChapterTitle] = useState('অধ্যায় ১: সূচনা');
  const [chapterContent, setChapterContent] = useState('');
  const [parsedChapters, setParsedChapters] = useState<DraftChapter[] | null>(null);
  const [selectedPdfFile, setSelectedPdfFile] = useState<File | null>(null);
  const [fileFeedback, setFileFeedback] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Strict Admin-Only Private Upload Gate
  if (!user) {
    return (
      <section className="max-w-2xl mx-auto py-8">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-5 text-center">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-400 flex items-center justify-center">
            <Lock className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
              প্রাইভেট অ্যাডমিন আপলোড সিস্টেম
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              বইঘরে নিরাপত্তার স্বার্থে শুধুমাত্র নির্ধারিত অ্যাডমিন বই আপলোড করতে পারবেন। আপনি যদি অ্যাডমিন হন, আপনার Google অ্যাকাউন্ট দিয়ে সাইন ইন করুন।
            </p>
          </div>
          <button
            type="button"
            onClick={onRequireSignIn}
            className="min-h-[48px] px-6 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold transition-colors"
          >
            অ্যাডমিন Google অ্যাকাউন্টে সাইন ইন
          </button>
        </div>
      </section>
    );
  }

  if (!isAdmin) {
    return (
      <section className="max-w-2xl mx-auto py-8">
        <div className="rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-4 text-center">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              আপলোড অনুমতি সংরক্ষিত (Admin Only)
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              আপনি বর্তমানে <span className="font-mono-code font-medium">{user.email}</span> দিয়ে লগইন আছেন। বইঘরে প্রাইভেট আপলোড সিস্টেম চালু থাকায় অ্যাডমিন (<span className="font-mono-code">{ADMIN_EMAIL}</span>) ব্যতীত অন্য কেউ বই আপলোড করতে পারবেন না।
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              আপনি লাইব্রেরি থেকে যেকোনো বই পড়তে এবং নিজের শেলফে বুকমার্ক করে রাখতে পারবেন।
            </p>
          </div>
        </div>
      </section>
    );
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    setSuccessMsg('');
    setFileFeedback('');

    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    const baseTitle = file.name.replace(/\.[^/.]+$/, '').slice(0, BLUEPRINT_LIMITS.MAX_TITLE_LENGTH);
    if (!title.trim()) {
      setTitle(baseTitle);
    }

    if (ext === 'pdf' || file.type === 'application/pdf') {
      setFileFormat('pdf');
      setSelectedPdfFile(file);
      setParsedChapters(null);
      const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
      setFileFeedback(
        `PDF নির্বাচিত হয়েছে: ${file.name} (${sizeMb} MB)। ডিভাইসে অফলাইন পড়ার জন্য সংরক্ষিত হবে।`,
      );
      if (!chapterContent.trim()) {
        setChapterTitle('বই পরিচিতি ও সারসংক্ষেপ');
        setChapterContent(
          `ফাইলের নাম: ${file.name}\nসাইজ: ${sizeMb} MB\n\nএই PDF বইটি আপনার ডিভাইসে অফলাইন পড়ার জন্য সংরক্ষিত হয়েছে। নিচে বইটির নোট বা ভূমিকা যোগ করতে পারেন।`,
        );
      }
      return;
    }

    if (ext === 'txt' || ext === 'md' || file.type.startsWith('text/')) {
      setSelectedPdfFile(null);
      setFileFormat(ext === 'md' ? 'markdown' : 'text');
      const text = await file.text();
      const split = splitTextIntoChapters(text);
      if (split.length === 0) {
        setErrorMsg('ফাইলটি খালি। অনুগ্রহ করে লেখাযুক্ত ফাইল নির্বাচন করুন।');
        return;
      }
      setParsedChapters(split);
      setChapterTitle(split[0].title);
      setChapterContent(split[0].content);
      setFileFeedback(
        `ফাইল পড়া সম্পন্ন: মোট ${split.length}টি অধ্যায় এবং ${text.length.toLocaleString('bn-BD')} অক্ষর পাওয়া গেছে।`,
      );
      return;
    }

    setErrorMsg('অনুগ্রহ করে .txt, .md অথবা .pdf ফাইল নির্বাচন করুন।');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!isAdmin) {
      setErrorMsg('শুধুমাত্র অ্যাডমিন বই আপলোড করতে পারবেন।');
      return;
    }

    const cleanTitle = title.trim().slice(0, BLUEPRINT_LIMITS.MAX_TITLE_LENGTH);
    const cleanAuthor = author.trim().slice(0, BLUEPRINT_LIMITS.MAX_AUTHOR_LENGTH);
    const cleanDesc =
      description.trim().slice(0, BLUEPRINT_LIMITS.MAX_DESCRIPTION_LENGTH) ||
      `${cleanAuthor} রচিত "${cleanTitle}" বইটি বইঘরে সংরক্ষিত।`;

    if (!cleanTitle || !cleanAuthor) {
      setErrorMsg('বইয়ের নাম এবং লেখকের নাম অবশ্যই লিখতে হবে।');
      return;
    }

    const chaptersToSave: DraftChapter[] =
      parsedChapters && parsedChapters.length > 0
        ? parsedChapters
        : [
            {
              title:
                chapterTitle.trim().slice(0, BLUEPRINT_LIMITS.MAX_TITLE_LENGTH) || 'অধ্যায় ১',
              content: chapterContent
                .trim()
                .slice(0, BLUEPRINT_LIMITS.MAX_CHAPTER_CONTENT_LENGTH),
            },
          ];

    if (!chaptersToSave[0]?.content) {
      setErrorMsg('বইয়ের ফাইল আপলোড করুন অথবা অন্তত একটি অধ্যায়ের লেখা দিন।');
      return;
    }

    setSubmitting(true);
    const bookId = `book_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const totalChars = chaptersToSave.reduce((sum, ch) => sum + ch.content.length, 0);
    const estimatedPages = Math.max(1, Math.min(20000, Math.round(totalChars / 1400)));
    const uploaderName = (user.displayName || user.email?.split('@')[0] || 'অ্যাডমিন').slice(
      0,
      BLUEPRINT_LIMITS.MAX_UPLOADER_NAME_LENGTH,
    );

    try {
      if (selectedPdfFile) {
        await saveLocalPdf(bookId, selectedPdfFile);
      }

      const batch = writeBatch(db);
      const bookRef = doc(db, 'books', bookId);
      const bookPayload = {
        title: cleanTitle,
        author: cleanAuthor,
        category,
        language,
        description: cleanDesc,
        coverTheme,
        fileFormat,
        pageCount: estimatedPages,
        chapterCount: chaptersToSave.length,
        visibility,
        uploaderId: user.uid,
        uploaderName,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      batch.set(bookRef, bookPayload);

      chaptersToSave.forEach((ch, idx) => {
        const chapterId = `ch_${idx + 1}`;
        const chapterRef = doc(collection(db, 'books', bookId, 'chapters'), chapterId);
        batch.set(chapterRef, {
          bookId,
          chapterIndex: idx,
          title: ch.title,
          content: ch.content,
          uploaderId: user.uid,
          createdAt: serverTimestamp(),
        });
      });

      await batch.commit();

      const createdRecord: BookRecord = {
        id: bookId,
        ...bookPayload,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      onBookUploaded(createdRecord);
      setSuccessMsg(`"${cleanTitle}" সফলভাবে অ্যাডমিন প্যানেল থেকে বইঘরে আপলোড হয়েছে!`);
      setTitle('');
      setAuthor('');
      setDescription('');
      setChapterTitle('অধ্যায় ১: সূচনা');
      setChapterContent('');
      setParsedChapters(null);
      setSelectedPdfFile(null);
      setFileFeedback('');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `books/${bookId}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 dark:text-teal-400">
            <ShieldCheck className="w-4 h-4" />
            <span>ভেরিফায়েড অ্যাডমিন সেশন ({user.email})</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
            অ্যাডমিন প্রাইভেট বই আপলোড
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            শুধুমাত্র অ্যাডমিন হিসেবে আপনি নতুন .txt, .md বা .pdf বই পাবলিক বা প্রাইভেটভাবে আপলোড করতে পারবেন।
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5"
        >
          <label className="block rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-teal-700 dark:hover:border-teal-500 bg-slate-50/70 dark:bg-slate-950/60 p-5 text-center cursor-pointer transition-colors">
            <input
              type="file"
              accept=".txt,.md,.pdf,text/plain,text/markdown,application/pdf"
              onChange={(e) => void handleFileChange(e)}
              className="sr-only"
            />
            <UploadCloud className="w-8 h-8 mx-auto text-teal-700 dark:text-teal-400 mb-2" />
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              ডিভাইস থেকে বইয়ের ফাইল বেছে নিন
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              সমর্থিত ফরম্যাট: .TXT, .MD (ক্লাউড সিঙ্ক) ও .PDF (অফলাইন রিডার)
            </p>
          </label>

          {fileFeedback && (
            <div className="flex items-start gap-2 rounded-xl bg-teal-50 dark:bg-teal-950/50 border border-teal-200 dark:border-teal-800 p-3 text-xs text-teal-900 dark:text-teal-100">
              <FileText className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{fileFeedback}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                বইয়ের নাম *
              </span>
              <input
                type="text"
                required
                maxLength={BLUEPRINT_LIMITS.MAX_TITLE_LENGTH}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="যেমন: পথের পাঁচালী"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                লেখকের নাম *
              </span>
              <input
                type="text"
                required
                maxLength={BLUEPRINT_LIMITS.MAX_AUTHOR_LENGTH}
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="যেমন: বিভূতিভূষণ বন্দ্যোপাধ্যায়"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                ক্যাটাগরি
              </span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as BookCategory)}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                {BOOK_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                ভাষা
              </span>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as BookLanguage)}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                {BOOK_LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              বইয়ের সংক্ষিপ্ত বিবরণ
            </span>
            <textarea
              rows={2}
              maxLength={BLUEPRINT_LIMITS.MAX_DESCRIPTION_LENGTH}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="বইটি কী বিষয়ে লেখা, পাঠকদের জন্য সংক্ষিপ্ত পরিচিতি..."
              className="w-full p-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                দৃশ্যমানতা
              </span>
              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => setVisibility('public')}
                  className={`min-h-[40px] rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                    visibility === 'public'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>সবার জন্য (Public)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setVisibility('private')}
                  className={`min-h-[40px] rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                    visibility === 'private'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>অ্যাডমিন প্রাইভেট</span>
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                মলাটের রঙ
              </span>
              <div className="flex items-center gap-2 pt-1">
                {COVER_THEMES.map((theme) => {
                  const swatch =
                    theme === 'emerald'
                      ? 'bg-teal-800'
                      : theme === 'navy'
                        ? 'bg-slate-800'
                        : theme === 'amber'
                          ? 'bg-amber-800'
                          : theme === 'sage'
                            ? 'bg-emerald-800'
                            : theme === 'charcoal'
                              ? 'bg-zinc-800'
                              : 'bg-rose-900';
                  return (
                    <button
                      key={theme}
                      type="button"
                      onClick={() => setCoverTheme(theme)}
                      aria-label={`মলাটের রঙ ${theme}`}
                      className={`w-9 h-9 rounded-full ${swatch} flex items-center justify-center text-white transition-transform ${
                        coverTheme === theme ? 'ring-2 ring-offset-2 ring-teal-600 scale-105' : ''
                      }`}
                    >
                      {coverTheme === theme && <Check className="w-4 h-4" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {!parsedChapters && (
            <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  অধ্যায়ের শিরোনাম
                </span>
                <input
                  type="text"
                  maxLength={BLUEPRINT_LIMITS.MAX_TITLE_LENGTH}
                  value={chapterTitle}
                  onChange={(e) => setChapterTitle(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  বইয়ের মূল লেখা / অধ্যায় *
                </span>
                <textarea
                  rows={7}
                  value={chapterContent}
                  onChange={(e) => setChapterContent(e.target.value)}
                  placeholder="এখানে বইয়ের লেখা পেস্ট করুন বা লিখুন..."
                  className="w-full p-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-serif-book leading-relaxed text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </label>
            </div>
          )}

          {errorMsg && (
            <p className="text-sm text-rose-600 dark:text-rose-400 font-medium">{errorMsg}</p>
          )}
          {successMsg && (
            <p className="text-sm text-emerald-700 dark:text-emerald-400 font-medium">
              {successMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[48px] rounded-xl bg-teal-700 hover:bg-teal-800 disabled:opacity-50 text-white text-sm font-semibold transition-colors"
          >
            {submitting ? 'আপলোড হচ্ছে...' : 'অ্যাডমিন প্যানেল থেকে প্রকাশ করুন'}
          </button>
        </form>

        <aside className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            লাইভ মলাট প্রিভিউ
          </h3>
          <div className="max-w-[200px] mx-auto">
            <BookCover
              title={title.trim() || 'আপনার বইয়ের নাম'}
              author={author.trim() || 'লেখকের নাম'}
              coverTheme={coverTheme}
            />
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1 text-center">
            <p>
              {category} · {language}
            </p>
            <p>
              {visibility === 'public' ? 'সবার জন্য উন্মুক্ত' : 'শুধু অ্যাডমিন প্রাইভেট'}
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
};
