import { BookRecord, ChapterRecord } from '../types/book';

export const HERO_LIBRARY_IMAGE = '/src/assets/images/hero_boighor_library_1797071612516.jpg';

export const STARTER_BOOKS: BookRecord[] = [
  {
    id: 'starter_nodir_pare',
    title: 'নদীর ওপারে সন্ধ্যা',
    author: 'সাদিকুর রহমান',
    category: 'উপন্যাস',
    language: 'বাংলা',
    description:
      'পদ্মার পাড় ঘেঁষে বেড়ে ওঠা এক মাঝি পরিবারের সংগ্রাম, ভালোবাসা ও প্রকৃতির সাথে মিতালির হৃদয়স্পর্শী উপন্যাস।',
    coverTheme: 'emerald',
    coverImage: '/src/assets/images/cover_padma_river_1797071612229.jpg',
    fileFormat: 'text',
    pageCount: 184,
    chapterCount: 3,
    visibility: 'public',
    uploaderId: 'boighor_editorial',
    uploaderName: 'বইঘর সম্পাদকীয়',
    isStarter: true,
  },
  {
    id: 'starter_cosmos_light',
    title: 'আলোর গতির বাইরে ও মহাবিশ্ব',
    author: 'ড. তানভীর আহমেদ',
    category: 'বিজ্ঞান ও প্রযুক্তি',
    language: 'বাংলা',
    description:
      'কোয়ান্টাম বলবিজ্ঞান, আলোর প্রতিসরণ এবং নক্ষত্রের জন্ম-মৃত্যু নিয়ে সহজ বাংলায় রচিত আধুনিক বিজ্ঞান গ্রন্থ।',
    coverTheme: 'navy',
    coverImage: '/src/assets/images/cover_science_cosmos_1797071611731.jpg',
    fileFormat: 'text',
    pageCount: 240,
    chapterCount: 2,
    visibility: 'public',
    uploaderId: 'boighor_editorial',
    uploaderName: 'বইঘর সম্পাদকীয়',
    isStarter: true,
  },
  {
    id: 'starter_borshar_kabbo',
    title: 'শ্রাবণের পদ্মপাতা',
    author: 'মাহবুবা সুলতানা',
    category: 'কবিতা',
    language: 'বাংলা',
    description:
      'বর্ষা, শৈশবের স্মৃতি ও বাংলার গ্রামজীবন নিয়ে সংকলিত চল্লিশটি আধুনিক গীতিকবিতার সঙ্কলন।',
    coverTheme: 'sage',
    coverImage: '/src/assets/images/cover_poetry_monsoon_1797071611679.jpg',
    fileFormat: 'text',
    pageCount: 96,
    chapterCount: 2,
    visibility: 'public',
    uploaderId: 'boighor_editorial',
    uploaderName: 'বইঘর সম্পাদকীয়',
    isStarter: true,
  },
  {
    id: 'starter_bengal_architecture',
    title: 'বাংলার পোড়ামাটি ও ঐতিহ্য',
    author: 'আরিফুল ইসলাম চৌধুরী',
    category: 'ইতিহাস',
    language: 'বাংলা',
    description:
      'প্রাচীন বাংলার টেরাকোটা স্থাপত্য, মসজিদ, মন্দির ও প্রাচীন পাঠাগারগুলোর ঐতিহাসিক বিবরণ ও স্থাপত্যশৈলী।',
    coverTheme: 'amber',
    coverImage: '/src/assets/images/cover_bengal_heritage_1797071612571.jpg',
    fileFormat: 'text',
    pageCount: 210,
    chapterCount: 2,
    visibility: 'public',
    uploaderId: 'boighor_editorial',
    uploaderName: 'বইঘর সম্পাদকীয়',
    isStarter: true,
  },
  {
    id: 'starter_android_kotlin',
    title: 'Modern Android with Kotlin & Compose',
    author: 'Nafis Chowdhury',
    category: 'প্রোগ্রামিং ও কোডিং',
    language: 'দ্বিভাষিক',
    description:
      'অ্যান্ড্রয়েড অ্যাপ ডেভেলপমেন্টের জন্য Kotlin, Jetpack Compose, Material 3 এবং Firebase আর্কিটেকচারের ব্যবহারিক নির্দেশিকা।',
    coverTheme: 'charcoal',
    fileFormat: 'markdown',
    pageCount: 156,
    chapterCount: 2,
    visibility: 'public',
    uploaderId: 'boighor_editorial',
    uploaderName: 'বইঘর সম্পাদকীয়',
    isStarter: true,
  },
  {
    id: 'starter_polyglot_coding',
    title: 'Python, JavaScript ও Kotlin মাস্টারগাইড',
    author: 'রাব্বি মিয়া ও বইঘর টিম',
    category: 'প্রোগ্রামিং ও কোডিং',
    language: 'দ্বিভাষিক',
    description:
      'একই প্রজেক্টে Python ব্যাকএন্ড অটোমেশন, JavaScript/TypeScript ওয়েব অ্যাপ এবং Kotlin দিয়ে নেটিভ অ্যান্ড্রয়েড অ্যাপ তৈরির পূর্ণাঙ্গ গাইড।',
    coverTheme: 'crimson',
    fileFormat: 'markdown',
    pageCount: 280,
    chapterCount: 3,
    visibility: 'public',
    uploaderId: 'boighor_editorial',
    uploaderName: 'বইঘর সম্পাদকীয়',
    isStarter: true,
  },
];

export const STARTER_CHAPTERS: Record<string, ChapterRecord[]> = {
  starter_nodir_pare: [
    {
      id: 'ch_1',
      bookId: 'starter_nodir_pare',
      chapterIndex: 0,
      title: 'অধ্যায় ১: ভোরের খেয়াঘাট',
      uploaderId: 'boighor_editorial',
      content: `ভোরের কুয়াশা তখনও পদ্মার বুক থেকে পুরোপুরি সরেনি। পূর্ব আকাশে কেবল হালকা সিঁদুরে রঙ ধরেছে। ঘাটের বাঁশের খুঁটিতে বাঁধা ডিঙি নৌকাটি মৃদু ঢেউয়ে দুলছিল। করিম মাঝি লণ্ঠনটি নৌকার পাটাতনে রেখে দাঁড় হাতে নিলেন।

পাড়ের চায়ের দোকান থেকে তখন গরম চায়ের ভাপ উঠছে। দূরের চরের গ্রাম থেকে দু-একজন কৃষক খালি ঝুড়ি হাতে ঘাটের দিকে নেমে আসছে। প্রতিদিনের মতো আজও নদীর সাথে মানুষের এক অদৃশ্য বোঝাপড়া শুরু হলো।

করিম জানতেন, নদী যেমন কেড়ে নেয়, তেমনই ফিরিয়েও দেয়। তাঁর বাবার আমলের এই নৌকা কেবল কাঠ আর আলকাতরার জোড়াতালি নয়; এটি ছিল তিন প্রজন্মের জীবিকার একমাত্র অবলম্বন।`,
    },
    {
      id: 'ch_2',
      bookId: 'starter_nodir_pare',
      chapterIndex: 1,
      title: 'অধ্যায় ২: দূরের বাতিঘর',
      uploaderId: 'boighor_editorial',
      content: `দুপুর গড়িয়ে বিকেল নামতেই নদীর রঙ বদলে যেতে লাগল। সূর্যের তির্যক আলো জলের ওপর যেন গলানো সোনার রেখা এঁকে দিয়েছে। মাঝনদীতে পৌঁছে করিমের ছোট ছেলে রফিক জিজ্ঞেস করল, "বাবা, ওপারে কি বড় একটা স্কুল আছে?"

করিম মৃদু হাসলেন। তিনি জানতেন ছেলের চোখে বইয়ের পাতার স্বপ্ন ভাসছে। বৈঠার তালে তালে নৌকা এগোতে থাকল ওপারের সবুজ পাড়ের দিকে। যে পাড়ে সন্ধ্যা নামলে হারিকেনের আলো জ্বলে ওঠে আর দূর থেকে ভেসে আসে আজানের সুর।`,
    },
    {
      id: 'ch_3',
      bookId: 'starter_nodir_pare',
      chapterIndex: 2,
      title: 'অধ্যায় ৩: নক্ষত্রের নিচে ফেরা',
      uploaderId: 'boighor_editorial',
      content: `সন্ধ্যা নেমেছে বেশ আগেই। আকাশে বাঁকা চাঁদ উঠেছে। হাটফেরত যাত্রীদের নামিয়ে দিয়ে করিম মাঝি আবার নিজের ঘাটের উদ্দেশ্যে পাড়ি জমালেন। নদীর বুকে এখন কেবল জলের কলকল শব্দ আর দূরের বাতাসের মর্মর ধ্বনি।

ঘাটে পৌঁছে রফিককে সাথে নিয়ে যখন বাড়ির উঠোনে পা রাখলেন, তখন দাওয়ায় রাখা বাঁশের তাকের ওপর নতুন কেনা বাংলা ব্যাকরণ বইটি দেখে রফিকের মুখ উজ্জ্বল হয়ে উঠল। নদীর ওপারের সন্ধ্যা সেদিন এক নতুন ভোরের প্রতিশ্রুতি দিয়ে গেল।`,
    },
  ],
  starter_cosmos_light: [
    {
      id: 'ch_1',
      bookId: 'starter_cosmos_light',
      chapterIndex: 0,
      title: 'অধ্যায় ১: প্রিজম ও আলোর বর্ণালি',
      uploaderId: 'boighor_editorial',
      content: `আমরা যে সাদা আলো দেখি, তা আসলে সাতটি মৌলিক রঙের এক অপূর্ব সমন্বয়। ১৬৬৬ সালে আইজ্যাক নিউটন কাঁচের প্রিজমের ভেতর দিয়ে সূর্যের আলো চালনা করে প্রমাণ করেছিলেন যে আলো ভেঙে লাল, কমলা, হলুদ, সবুজ, নীল, আকাশি ও বেগুনি রঙে বিভক্ত হয়।

আধুনিক জ্যোতির্বিজ্ঞানে এই বর্ণালিবীক্ষণ বা স্পেকট্রোস্কোপি সবচেয়ে শক্তিশালী হাতিয়ার। কোটি কোটি আলোকবর্ষ দূরের কোনো নক্ষত্র থেকে আসা আলোর বর্ণালি বিশ্লেষণ করেই বিজ্ঞানীরা বলে দিতে পারেন সেই নক্ষত্রের ভেতরে হাইড্রোজেন, হিলিয়াম নাকি লোহা রয়েছে।`,
    },
    {
      id: 'ch_2',
      bookId: 'starter_cosmos_light',
      chapterIndex: 1,
      title: 'অধ্যায় ২: সময়ের ভাঁজ ও মহাকর্ষ',
      uploaderId: 'boighor_editorial',
      content: `আইনস্টাইনের সাধারণ আপেক্ষিকতা তত্ত্ব আমাদের শেখায় যে মহাকর্ষ কোনো অদৃশ্য দড়ির টান নয়, বরং স্থান-কালের (Spacetime) বক্রতা। সূর্যের মতো বিশাল ভরের বস্তু তার চারপাশের স্থান-কালকে বাঁকিয়ে দেয়, ঠিক যেমন একটি টানটান রাবারের চাদরের ওপর ভারী লোহার বল রাখলে চাদরটি দেবে যায়।

তাই দূরের নক্ষত্রের আলো যখন সূর্যের পাশ দিয়ে যায়, তখন তা সামান্য বেঁকে যায়। মহাবিশ্বের প্রতিটি কোণায় এই জ্যামিতিক নিয়ম নিখুঁতভাবে কাজ করে চলেছে।`,
    },
  ],
  starter_borshar_kabbo: [
    {
      id: 'ch_1',
      bookId: 'starter_borshar_kabbo',
      chapterIndex: 0,
      title: 'প্রথম গুচ্ছ: মেঘের ডাকে',
      uploaderId: 'boighor_editorial',
      content: `জলের ফোঁটায় লেখা থাকে শ্রাবণের চিঠি,
পদ্মপাতার কোলে জমে রুপালি শিশির।
দূরের বাঁশবাগানে বাতাসের মৃদু শিস,
ভিজে মাটির গন্ধে জাগে পুরোনো দিনের স্মৃতি।

কাগজের নৌকা ভাসে উঠোনের কোণে,
মেঘের আড়ালে সূর্য খোঁজে হারানো ঠিকানা।
এ বর্ষা কেবল জলের ধারা নয়,
এ বর্ষা হৃদয়ের অলিখিত গানের সুর।`,
    },
    {
      id: 'ch_2',
      bookId: 'starter_borshar_kabbo',
      chapterIndex: 1,
      title: 'দ্বিতীয় গুচ্ছ: সন্ধ্যার কদম',
      uploaderId: 'boighor_editorial',
      content: `টিনের চালে রিমঝিম সুর তুলেছে রাত,
জানালার শার্শিতে জমে আছে বাষ্পের রেখা।
কদম ফুলের রেণু ছড়ায় বাতাসের গায়,
নীরব প্রহর কাটে একাকী প্রদীপের ছায়ায়।`,
    },
  ],
  starter_bengal_architecture: [
    {
      id: 'ch_1',
      bookId: 'starter_bengal_architecture',
      chapterIndex: 0,
      title: 'অধ্যায় ১: পোড়ামাটির কারুকাজ',
      uploaderId: 'boighor_editorial',
      content: `বাংলার বদ্বীপ অঞ্চলে পাথরের সহজলভ্যতা না থাকায় প্রাচীনকাল থেকেই এখানকার স্থপতিরা কাদামাটি পুড়িয়ে তৈরি করেছেন অনুপম টেরাকোটা ফলক। বাগেরহাটের ষাটগম্বুজ মসজিদ থেকে শুরু করে দিনাজপুরের কান্তজিউ মন্দির কিংবা পুঠিয়ার রাজবাড়ি—সর্বত্রই পোড়ামাটির জ্যামিতিক ও লতাপাতার নকশা বাংলার নিজস্ব স্থাপত্য ভাষাকে চিহ্নিত করে।

দোচালা ও চৌচালা ছাদের বাঁকা কার্নিশ মূলত বাংলার গ্রামীণ কুঁড়েঘরের স্থাপত্য থেকেই অনুপ্রাণিত, যা বর্ষার প্রবল বৃষ্টি দ্রুত নামিয়ে দেওয়ার জন্য অত্যন্ত কার্যকর ছিল।`,
    },
    {
      id: 'ch_2',
      bookId: 'starter_bengal_architecture',
      chapterIndex: 1,
      title: 'অধ্যায় ২: প্রাচীন পুঁথি ও পাঠাগার',
      uploaderId: 'boighor_editorial',
      content: `কাগজের প্রচলনের আগে বাংলার পণ্ডিতেরা তালপাতা ও ভুজপত্রে কালি দিয়ে পুঁথি লিখতেন। মসলিন ও পটচিত্রের মতো এই পুঁথিগুলো সংরক্ষণের জন্য জমিদার বাড়ি ও বিহারগুলোতে তৈরি হতো বিশেষ গ্রন্থাগার কক্ষ, যেখানে কাঠের আলমারিতে লাল শালুতে মোড়ানো থাকত শত শত বছরের জ্ঞানভান্ডার।`,
    },
  ],
  starter_android_kotlin: [
    {
      id: 'ch_1',
      bookId: 'starter_android_kotlin',
      chapterIndex: 0,
      title: 'Chapter 1: Why Kotlin & Jetpack Compose',
      uploaderId: 'boighor_editorial',
      content: `অ্যান্ড্রয়েড অ্যাপ ডেভেলপমেন্টের জন্য বর্তমানে গুগল অফিশিয়ালি Kotlin এবং Jetpack Compose ব্যবহারের পরামর্শ দেয়। Kotlin একটি আধুনিক, নিরাপদ (Null-safe) এবং সংক্ষিপ্ত প্রোগ্রামিং ভাষা যা Java-এর চেয়ে অনেক কম কোডে শক্তিশালী অ্যান্ড্রয়েড অ্যাপ তৈরি করতে সাহায্য করে।

Jetpack Compose হলো Declarative UI টুলকিট—অর্থাৎ আগে যেমন XML ফাইলে ডিজাইন করে আলাদাভাবে Java/Kotlin ফাইলে যুক্ত করতে হতো, এখন সরাসরি Kotlin কোডের ভেতরেই সুন্দর Material 3 UI তৈরি করা যায়।`,
    },
    {
      id: 'ch_2',
      bookId: 'starter_android_kotlin',
      chapterIndex: 1,
      title: 'Chapter 2: Offline-First Library Architecture',
      uploaderId: 'boighor_editorial',
      content: `BoiGhor-এর মতো একটি বইয়ের অ্যাপে সবচেয়ে গুরুত্বপূর্ণ হলো Offline-First আর্কিটেকচার। পাঠক যেন ইন্টারনেট না থাকলেও ডাউনলোড করা বই পড়তে পারেন:

1. UI Layer: Jetpack Compose (বইয়ের গ্রিড, সার্চ বার, রিডার স্ক্রিন)
2. State Layer: ViewModel + Kotlin Coroutines & StateFlow
3. Local Cache: Room Database (SQLite) + Device Storage (PDF/EPUB)
4. Cloud Sync: Firebase Firestore + Firebase Storage + Google Auth`,
    },
  ],
  starter_polyglot_coding: [
    {
      id: 'ch_1',
      bookId: 'starter_polyglot_coding',
      chapterIndex: 0,
      title: 'অধ্যায় ১: Python দিয়ে অটোমেশন ও PDF প্রসেসিং',
      uploaderId: 'boighor_editorial',
      content: `Python বিশ্বের অন্যতম শক্তিশালী ও সহজলভ্য প্রোগ্রামিং ভাষা। BoiGhor-এর অ্যাডমিন সিস্টেমে Python ব্যবহার করে আপনি হাজার হাজার PDF বা টেক্সট বই স্বয়ংক্রিয়ভাবে অধ্যায়ে ভাগ করে Firestore-এ আপলোড করতে পারেন।

বিশেষত PyMuPDF (fitz) এবং firebase-admin প্যাকেজ ব্যবহার করে বড় PDF বই থেকে অধ্যায় বের করে ডাটাবেসে সংরক্ষণ করা অত্যন্ত দ্রুত ও নির্ভরযোগ্য।`,
    },
    {
      id: 'ch_2',
      bookId: 'starter_polyglot_coding',
      chapterIndex: 1,
      title: 'অধ্যায় ২: JavaScript ও TypeScript-এ ওয়েব ও PWA',
      uploaderId: 'boighor_editorial',
      content: `JavaScript এবং TypeScript ছাড়া আধুনিক ওয়েব অ্যাপ কল্পনা করা যায় না। React 19, Vite PWA এবং Tailwind CSS ব্যবহার করে BoiGhor এমনভাবে তৈরি করা হয়েছে যেন ব্রাউজার থেকেই এটি অ্যান্ড্রয়েড ফোনে সরাসরি ইনস্টল হয়ে অফলাইনেও কাজ করে।`,
    },
    {
      id: 'ch_3',
      bookId: 'starter_polyglot_coding',
      chapterIndex: 2,
      title: 'অধ্যায় ৩: Kotlin দিয়ে নেটিভ অ্যান্ড্রয়েড (Play Store)',
      uploaderId: 'boighor_editorial',
      content: `আপনি যদি গুগল প্লে স্টোরে সরাসরি APK বা AAB ফাইল প্রকাশ করতে চান, তবে Kotlin ও Jetpack Compose সেরা সমাধান। Kotlin কোড Java-র সাথে ১০০% সামঞ্জস্যপূর্ণ এবং মেমোরি সেফটি নিশ্চিত করে।`,
    },
  ],
};
