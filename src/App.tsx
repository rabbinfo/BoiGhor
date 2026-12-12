import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Compass,
  Library,
  Lock,
  LogIn,
  LogOut,
  Moon,
  PlusSquare,
  Search,
  Sun,
  User as UserIcon,
} from 'lucide-react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  collection,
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
import { auth, db, googleProvider, handleFirestoreError, OperationType } from './firebase';
import { HERO_LIBRARY_IMAGE, STARTER_BOOKS } from './data/starterBooks';
import {
  ADMIN_EMAIL,
  AppTab,
  BOOK_CATEGORIES,
  BOOK_LANGUAGES,
  BookRecord,
  ShelfItemRecord,
} from './types/book';
import { BookCover } from './components/BookCover';
import { BookReaderModal } from './components/BookReaderModal';
import { UploadBookView } from './components/UploadBookView';
import { ShelfView } from './components/ShelfView';
import { AndroidBlueprintView } from './components/AndroidBlueprintView';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('library');
  const [user, setUser] = useState<User | null>(null);
  const [isAdminDoc, setIsAdminDoc] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authNotice, setAuthNotice] = useState('');

  const [cloudBooks, setCloudBooks] = useState<BookRecord[]>([]);
  const [loadingBooks, setLoadingBooks] = useState(true);
  const [shelfMap, setShelfMap] = useState<Record<string, ShelfItemRecord>>({});
  const [activeBook, setActiveBook] = useState<BookRecord | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('সব বই');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('সব ভাষা');

  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem('boighor_theme') === 'dark';
  });

  const isAdmin = Boolean(
    user &&
      user.emailVerified &&
      (user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase() || isAdminDoc),
  );

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      window.localStorage.setItem('boighor_theme', 'dark');
    } else {
      root.classList.remove('dark');
      window.localStorage.setItem('boighor_theme', 'light');
    }
  }, [isDark]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        setIsAdminDoc(false);
        setShelfMap({});
      }
    });
    return unsubscribe;
  }, []);

  // Sync user profile, admin check, and personal bookshelf once authenticated
  useEffect(() => {
    if (!authReady || !user) return;
    const currentUser = user;
    let active = true;

    async function syncProfileAndShelf() {
      const adminPath = `admins/${currentUser.uid}`;
      try {
        const adminSnap = await getDoc(doc(db, 'admins', currentUser.uid));
        if (active) {
          setIsAdminDoc(adminSnap.exists());
        }
      } catch (error) {
        if (
          error instanceof Error &&
          error.message.toLowerCase().includes('permission')
        ) {
          if (active) setIsAdminDoc(false);
        } else {
          handleFirestoreError(error, OperationType.GET, adminPath);
        }
      }

      const userPath = `users/${currentUser.uid}`;
      const userRef = doc(db, 'users', currentUser.uid);
      try {
        const snap = await getDoc(userRef);
        const displayName = (
          currentUser.displayName ||
          currentUser.email?.split('@')[0] ||
          'পাঠক'
        ).slice(0, 100);
        const photoURL = (currentUser.photoURL || '').slice(0, 500);

        if (!snap.exists()) {
          await setDoc(userRef, {
            uid: currentUser.uid,
            displayName,
            email: (currentUser.email || 'user@boighor.app').slice(0, 200),
            photoURL,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          await updateDoc(userRef, {
            displayName,
            photoURL,
            updatedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, userPath);
      }

      const shelfPath = `users/${currentUser.uid}/shelf`;
      try {
        const shelfSnap = await getDocs(query(collection(db, shelfPath), limit(60)));
        if (!active) return;
        const map: Record<string, ShelfItemRecord> = {};
        shelfSnap.docs.forEach((d) => {
          const data = d.data() as ShelfItemRecord;
          map[d.id] = data;
        });
        setShelfMap(map);
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, shelfPath);
      }
    }

    void syncProfileAndShelf();

    return () => {
      active = false;
    };
  }, [authReady, user]);

  // Load public books (+ private books strictly if Admin)
  useEffect(() => {
    if (!authReady) return;
    let active = true;

    async function loadLibrary() {
      setLoadingBooks(true);
      const booksPath = 'books';
      try {
        const publicSnap = await getDocs(
          query(collection(db, booksPath), where('visibility', '==', 'public'), limit(40)),
        );
        const mergedMap = new Map<string, BookRecord>();
        publicSnap.docs.forEach((d) => {
          mergedMap.set(d.id, {
            id: d.id,
            ...(d.data() as Omit<BookRecord, 'id'>),
          });
        });

        if (isAdmin) {
          const privateSnap = await getDocs(
            query(collection(db, booksPath), where('visibility', '==', 'private'), limit(40)),
          );
          privateSnap.docs.forEach((d) => {
            mergedMap.set(d.id, {
              id: d.id,
              ...(d.data() as Omit<BookRecord, 'id'>),
            });
          });
        }

        if (active) {
          setCloudBooks(Array.from(mergedMap.values()));
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, booksPath);
      } finally {
        if (active) setLoadingBooks(false);
      }
    }

    void loadLibrary();

    return () => {
      active = false;
    };
  }, [authReady, isAdmin]);

  const handleSignIn = async () => {
    setAuthBusy(true);
    setAuthNotice('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error('Sign in failed:', error);
      setAuthNotice('সাইন ইন সম্পন্ন হয়নি। অনুগ্রহ করে পপ-আপ অনুমতি দিয়ে আবার চেষ্টা করুন।');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthBusy(true);
    try {
      await signOut(auth);
    } finally {
      setAuthBusy(false);
    }
  };

  const allBooks = useMemo(() => {
    const map = new Map<string, BookRecord>();
    cloudBooks.forEach((b) => map.set(b.id, b));
    STARTER_BOOKS.forEach((b) => {
      if (!map.has(b.id)) map.set(b.id, b);
    });
    return Array.from(map.values());
  }, [cloudBooks]);

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allBooks.filter((book) => {
      const matchesCat =
        selectedCategory === 'সব বই' || book.category === selectedCategory;
      const matchesLang =
        selectedLanguage === 'সব ভাষা' || book.language === selectedLanguage;
      const matchesSearch =
        !q ||
        book.title.toLowerCase().includes(q) ||
        book.author.toLowerCase().includes(q) ||
        book.category.toLowerCase().includes(q) ||
        book.description.toLowerCase().includes(q);
      return matchesCat && matchesLang && matchesSearch;
    });
  }, [allBooks, searchQuery, selectedCategory, selectedLanguage]);

  const mobilePageTitle =
    activeTab === 'library'
      ? 'লাইব্রেরি'
      : activeTab === 'upload'
        ? isAdmin
          ? 'অ্যাডমিন আপলোড'
          : 'প্রাইভেট আপলোড'
        : activeTab === 'shelf'
          ? 'আমার শেলফ'
          : 'কোড ও স্ট্যাক';

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#FAF9F6] dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Desktop Top Bar (3-Zone Contract) */}
      <header className="hidden md:block sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setActiveTab('library')}
            className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
          >
            BoiGhor
          </button>

          <nav aria-label="প্রধান নেভিগেশন" className="flex items-center gap-6 text-sm font-medium">
            {(
              [
                { id: 'library', label: 'লাইব্রেরি' },
                { id: 'upload', label: isAdmin ? 'অ্যাডমিন আপলোড' : 'প্রাইভেট আপলোড' },
                { id: 'shelf', label: 'আমার শেলফ' },
                { id: 'blueprint', label: 'কোড ও স্ট্যাক' },
              ] as { id: AppTab; label: string }[]
            ).map((navItem) => {
              const active = activeTab === navItem.id;
              return (
                <button
                  key={navItem.id}
                  type="button"
                  onClick={() => setActiveTab(navItem.id)}
                  className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-teal-700 text-teal-800 dark:border-teal-400 dark:text-teal-300 font-semibold'
                      : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {navItem.label}
                </button>
              );
            })}
          </nav>

          <div className="shrink-0">
            {user ? (
              <button
                type="button"
                disabled={authBusy}
                onClick={() => void handleSignOut()}
                className="min-h-[40px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                <UserIcon className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="max-w-[120px] truncate">
                  {isAdmin ? 'Admin' : user.displayName?.split(' ')[0] || 'অ্যাকাউন্ট'}
                </span>
                <LogOut className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                disabled={authBusy}
                onClick={() => void handleSignIn()}
                className="min-h-[40px] px-5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                <span>সাইন ইন</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Top App Bar (<= 52px) */}
      <header className="md:hidden sticky top-0 z-30 h-13 px-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md">
        <button
          type="button"
          onClick={() => setActiveTab('library')}
          className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0"
        >
          BoiGhor
        </button>

        <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 truncate px-2">
          {mobilePageTitle}
        </span>

        {user ? (
          <button
            type="button"
            disabled={authBusy}
            onClick={() => void handleSignOut()}
            aria-label="সাইন আউট"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <LogOut className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            disabled={authBusy}
            onClick={() => void handleSignIn()}
            aria-label="সাইন ইন"
            className="min-h-[44px] px-3 flex items-center justify-center gap-1 rounded-xl text-teal-700 dark:text-teal-400 font-semibold text-xs"
          >
            <LogIn className="w-4 h-4" />
            <span>লগইন</span>
          </button>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 px-4 sm:px-6 py-6 sm:py-8 pb-24 md:pb-12">
        {authNotice && (
          <div className="max-w-7xl mx-auto mb-5 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 text-xs font-medium text-amber-900 dark:text-amber-200">
            {authNotice}
          </div>
        )}

        {activeTab === 'library' && (
          <div className="max-w-7xl mx-auto space-y-8">
            {/* Editorial Hero Section */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-8">
              <div className="lg:col-span-7 flex flex-col justify-between space-y-5">
                <div className="space-y-3">
                  <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">
                    ডিজিটাল বহুভাষিক লাইব্রেরি · অ্যাডমিন-নিয়ন্ত্রিত প্রকাশনা
                  </p>
                  <h1 className="font-serif-book text-2xl sm:text-4xl font-bold text-slate-900 dark:text-slate-100 leading-tight [text-wrap:balance]">
                    বাংলা, ইংরেজি ও প্রোগ্রামিং বইয়ের সুরক্ষিত ডিজিটাল সংগ্রহশালা
                  </h1>
                  <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                    সাহিত্য, ইতিহাস, ইসলামিক গ্রন্থ থেকে শুরু করে Python, JavaScript ও Kotlin কোডিং বই—পড়ুন সাদা, সেপিয়া বা ডার্ক মোডে। বই আপলোড সিস্টেমটি সম্পূর্ণ অ্যাডমিন-সুরক্ষিত।
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  {isAdmin ? (
                    <button
                      type="button"
                      onClick={() => setActiveTab('upload')}
                      className="min-h-[44px] px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <PlusSquare className="w-4 h-4" aria-hidden="true" />
                      <span>অ্যাডমিন বই আপলোড</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setActiveTab('shelf')}
                      className="min-h-[44px] px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <BookOpen className="w-4 h-4" aria-hidden="true" />
                      <span>আমার শেলফ দেখুন</span>
                    </button>
                  )}

                  <PWAInstallButton />

                  <button
                    type="button"
                    onClick={() => setIsDark((prev) => !prev)}
                    aria-label={isDark ? 'হালকা থিম চালু করুন' : 'ডার্ক থিম চালু করুন'}
                    className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {isDark ? (
                      <>
                        <Sun className="w-4 h-4" aria-hidden="true" />
                        <span>হালকা মোড</span>
                      </>
                    ) : (
                      <>
                        <Moon className="w-4 h-4" aria-hidden="true" />
                        <span>ডার্ক মোড</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5">
                {!heroImgFailed ? (
                  <img
                    src={HERO_LIBRARY_IMAGE}
                    alt="বইঘর ডিজিটাল লাইব্রেরিতে পাঠক বই পড়ছেন"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-56 sm:h-64 lg:h-full object-cover rounded-xl border border-slate-200/70 dark:border-slate-700/70"
                  />
                ) : (
                  <div className="w-full h-56 lg:h-full rounded-xl bg-gradient-to-br from-teal-800 to-slate-900 flex flex-col items-center justify-center p-6 text-white text-center space-y-2">
                    <BookOpen className="w-10 h-10 text-teal-200" />
                    <p className="font-serif-book text-lg font-bold">বইঘর পাঠাগার</p>
                  </div>
                )}
              </div>
            </section>

            {/* Search & Filter Toolbar */}
            <section className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <label className="relative flex-1">
                  <Search
                    className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="বইয়ের নাম, লেখক বা বিষয় খুঁজুন..."
                    className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </label>

                <select
                  aria-label="ভাষা ফিল্টার"
                  value={selectedLanguage}
                  onChange={(e) => setSelectedLanguage(e.target.value)}
                  className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm font-medium text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-600"
                >
                  <option value="সব ভাষা">সব ভাষা</option>
                  {BOOK_LANGUAGES.map((lang) => (
                    <option key={lang} value={lang}>
                      {lang}
                    </option>
                  ))}
                </select>
              </div>

              {/* Category Filter Buttons */}
              <div
                className="flex items-center gap-1.5 overflow-x-auto pb-1"
                role="tablist"
                aria-label="বইয়ের ক্যাটাগরি"
              >
                {(['সব বই', ...BOOK_CATEGORIES] as string[]).map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedCategory(cat)}
                      className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-teal-700 text-white'
                          : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-teal-700/50'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Book Catalog Grid */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
                  বইয়ের সংগ্রহ
                </h2>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                  {loadingBooks ? 'লোড হচ্ছে...' : `${filteredBooks.length}টি বই`}
                </span>
              </div>

              {filteredBooks.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center space-y-3">
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    আপনার খোঁজা অনুযায়ী কোনো বই পাওয়া যায়নি।
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('সব বই');
                      setSelectedLanguage('সব ভাষা');
                    }}
                    className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    সব বই দেখুন
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-5">
                  {filteredBooks.map((book) => (
                    <button
                      key={book.id}
                      type="button"
                      onClick={() => setActiveBook(book)}
                      className="group text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-3 hover:border-teal-700/40 dark:hover:border-teal-500/40 transition-colors cursor-pointer"
                    >
                      <BookCover
                        title={book.title}
                        author={book.author}
                        coverTheme={book.coverTheme}
                        coverImage={book.coverImage}
                      />
                      <div className="space-y-1">
                        <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 line-clamp-1">
                          {book.title}
                        </h3>
                        <p className="text-xs text-slate-600 dark:text-slate-400 truncate">
                          {book.author}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate tabular-nums">
                          {book.category} · {book.language} · {book.pageCount} পৃষ্ঠা
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {activeTab === 'upload' && (
          <UploadBookView
            user={user}
            isAdmin={isAdmin}
            onRequireSignIn={() => void handleSignIn()}
            onBookUploaded={(newBook) => {
              setCloudBooks((prev) => [newBook, ...prev]);
            }}
          />
        )}

        {activeTab === 'shelf' && (
          <ShelfView
            user={user}
            isAdmin={isAdmin}
            books={allBooks}
            shelfItems={shelfMap}
            onOpenBook={(book) => setActiveBook(book)}
            onRequireSignIn={() => void handleSignIn()}
            onBookDeleted={(bookId) => {
              setCloudBooks((prev) => prev.filter((b) => b.id !== bookId));
            }}
            onBookUpdated={(updated) => {
              setCloudBooks((prev) =>
                prev.map((b) => (b.id === updated.id ? updated : b)),
              );
            }}
            onGoUpload={() => setActiveTab('upload')}
          />
        )}

        {activeTab === 'blueprint' && <AndroidBlueprintView />}
      </main>

      {/* Desktop Quiet Footer */}
      <footer className="hidden md:block border-t border-slate-200 dark:border-slate-800 py-5 px-6 text-xs text-slate-500 dark:text-slate-400">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <span>BoiGhor — ডিজিটাল বইঘর</span>
          <span>github.com/rabbinfo/BoiGhor</span>
        </div>
      </footer>

      {/* Mobile Bottom Tab Bar (<= 60px + safe-area) */}
      <nav
        aria-label="মোবাইল নেভিগেশন"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-15 pb-safe border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md grid grid-cols-4 items-center"
      >
        {(
          [
            { id: 'library', label: 'লাইব্রেরি', Icon: Library },
            {
              id: 'upload',
              label: isAdmin ? 'আপলোড' : 'প্রাইভেট',
              Icon: isAdmin ? PlusSquare : Lock,
            },
            { id: 'shelf', label: 'শেলফ', Icon: BookOpen },
            { id: 'blueprint', label: 'কোড ও স্ট্যাক', Icon: Compass },
          ] as { id: AppTab; label: string; Icon: React.ElementType }[]
        ).map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
                active
                  ? 'text-teal-700 dark:text-teal-400 font-semibold'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="w-5 h-5" aria-hidden="true" />
              <span className="text-[11px] leading-none">{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Book Reader Modal */}
      {activeBook && (
        <BookReaderModal
          book={activeBook}
          user={user}
          shelfItem={shelfMap[activeBook.id]}
          onClose={() => setActiveBook(null)}
          onRequireSignIn={() => void handleSignIn()}
          onShelfUpdated={(item) => {
            setShelfMap((prev) => ({ ...prev, [item.bookId]: item }));
          }}
        />
      )}

      <OfflineIndicator />
    </div>
  );
}
