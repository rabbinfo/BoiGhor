# BoiGhor — ডিজিটাল বইঘর

**BoiGhor** হলো একটি আধুনিক বাংলা ও ইংরেজি ডিজিটাল লাইব্রেরি এবং অ্যান্ড্রয়েড-বান্ধব ওয়েব অ্যাপ (PWA), যেখানে যেকোনো ধরনের বই (`.txt`, `.md`, `.pdf`) আপলোড, সংরক্ষণ ও পড়া যায়।

## মূল ফিচারসমূহ
- **অ্যাডমিন-অনলি প্রাইভেট আপলোড**: Firestore Security Rules ও অ্যাপ গেটের মাধ্যমে শুধুমাত্র নির্ধারিত অ্যাডমিন বই আপলোড, এডিট ও ডিলিট করতে পারেন।
- **কাস্টম বুক রিডার**: সাদা, সেপিয়া এবং ডার্ক মোড, ফন্ট সাইজ নিয়ন্ত্রণ, সূচিপত্র নেভিগেশন এবং অফলাইন PDF প্রিভিউ।
- **বহুভাষিক ও প্রোগ্রামিং লাইব্রেরি**: বাংলা, English, দ্বিভাষিক, আরবি, হিন্দি, উর্দু এবং প্রোগ্রামিং ও কোডিং বইয়ের সংগ্রহ।
- **ব্যক্তিগত শেলফ ও বুকমার্ক**: Firebase Firestore-এ পড়ার অগ্রগতি ও পছন্দের বই সংরক্ষণ।
- **অ্যান্ড্রয়েড ইনস্টলেবল (PWA) ও মাল্টি-ল্যাঙ্গুয়েজ স্ক্রিপ্ট**: React/TypeScript PWA-এর পাশাপাশি `scripts/boighor_admin_uploader.py` (Python), `scripts/boighor_cli_uploader.mjs` (JavaScript) এবং `android/BoiGhorAdmin.kt` (Kotlin) যুক্ত রয়েছে।

## প্রযুক্তি (Tech Stack)
- **Web & PWA**: TypeScript, React 19, Tailwind CSS v4, Vite PWA
- **Android Native**: Kotlin, Jetpack Compose, Material 3 (`android/BoiGhorAdmin.kt`)
- **Admin Automation**: Python + PyMuPDF (`scripts/boighor_admin_uploader.py`), JavaScript Node.js (`scripts/boighor_cli_uploader.mjs`)
- **Backend & Security**: Firebase Authentication & Cloud Firestore (`firestore.rules`)

## লোকাল সেটআপ
```bash
npm install
npm run dev
```

প্রোডাকশন বিল্ড:
```bash
npm run build
```
