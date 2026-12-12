import React, { useState } from 'react';
import { Check, Code2, Copy, FolderGit2, Layers, ShieldCheck, Smartphone } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

const PYTHON_ADMIN_SNIPPET = `# scripts/boighor_admin_uploader.py (Python + PyMuPDF + Firebase Admin)
import firebase_admin
from firebase_admin import credentials, firestore
import fitz  # pip install pymupdf firebase-admin

def upload_pdf_as_admin(creds_path, db_id, pdf_path, title, author, admin_uid):
    cred = credentials.Certificate(creds_path)
    firebase_admin.initialize_app(cred)
    db = firestore.client(database_id=db_id)

    doc = fitz.open(pdf_path)
    text = "\\n\\n".join(page.get_text("text") for page in doc).strip()
    book_ref = db.collection("books").document()

    batch = db.batch()
    batch.set(book_ref, {
        "title": title,
        "author": author,
        "category": "প্রোগ্রামিং ও কোডিং",
        "language": "বাংলা",
        "visibility": "public",
        "uploaderId": admin_uid,
        "createdAt": firestore.SERVER_TIMESTAMP,
        "updatedAt": firestore.SERVER_TIMESTAMP,
    })
    batch.set(book_ref.collection("chapters").document("ch_1"), {
        "bookId": book_ref.id,
        "chapterIndex": 0,
        "title": "অধ্যায় ১",
        "content": text[:120000],
        "uploaderId": admin_uid,
        "createdAt": firestore.SERVER_TIMESTAMP,
    })
    batch.commit()`;

const JAVASCRIPT_UPLOADER_SNIPPET = `// scripts/boighor_cli_uploader.mjs (JavaScript / Node.js ESM)
import fs from 'node:fs/promises';
import { initializeApp } from 'firebase/app';
import { getFirestore, doc, writeBatch, serverTimestamp } from 'firebase/firestore';

export async function splitAndPublishText(db, adminUser, filePath, meta) {
  const raw = (await fs.readFile(filePath, 'utf8')).trim();
  const bookId = \`book_\${Date.now()}\`;
  const batch = writeBatch(db);

  batch.set(doc(db, 'books', bookId), {
    ...meta,
    uploaderId: adminUser.uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.set(doc(db, 'books', bookId, 'chapters', 'ch_1'), {
    bookId,
    chapterIndex: 0,
    title: 'অধ্যায় ১',
    content: raw.slice(0, 120000),
    uploaderId: adminUser.uid,
    createdAt: serverTimestamp(),
  });

  await batch.commit();
}`;

const KOTLIN_ADMIN_SNIPPET = `// android/BoiGhorAdmin.kt (Kotlin + Jetpack Compose + Firebase)
object BoiGhorAdminConfig {
    const val ADMIN_EMAIL = "mdrabbimia.info@gmail.com"
}

class AdminBookRepository(
    private val auth: FirebaseAuth = FirebaseAuth.getInstance(),
    private val db: FirebaseFirestore = FirebaseFirestore.getInstance()
) {
    fun isVerifiedAdmin(): Boolean {
        val user = auth.currentUser ?: return false
        return user.isEmailVerified &&
            user.email.equals(BoiGhorAdminConfig.ADMIN_EMAIL, ignoreCase = true)
    }

    fun publishBook(title: String, author: String, content: String) {
        if (!isVerifiedAdmin()) return // Blocked for non-admin users
        val bookId = "book_\${System.currentTimeMillis()}"
        val batch = db.batch()
        val bookRef = db.collection("books").document(bookId)
        batch.set(bookRef, mapOf(
            "title" to title,
            "author" to author,
            "visibility" to "public",
            "uploaderId" to auth.currentUser!!.uid,
            "createdAt" to FieldValue.serverTimestamp(),
            "updatedAt" to FieldValue.serverTimestamp()
        ))
        batch.commit()
    }
}`;

const GRADLE_SNIPPET = `// app/build.gradle.kts (Android Native Dependencies)
dependencies {
    implementation(platform("androidx.compose:compose-bom:2025.02.00"))
    implementation("androidx.compose.material3:material3")
    implementation("androidx.navigation:navigation-compose:2.8.5")

    // Firebase (Auth, Firestore, Storage)
    implementation(platform("com.google.firebase:firebase-bom:33.9.0"))
    implementation("com.google.firebase:firebase-auth")
    implementation("com.google.firebase:firebase-firestore")
    implementation("com.google.firebase:firebase-storage")

    // Offline Storage & PDF Reader
    implementation("androidx.room:room-runtime:2.6.1")
    implementation("io.coil-kt:coil-compose:2.7.0")
}`;

const RECOMMENDED_FEATURES = [
  {
    title: '০১. অ্যাডমিন প্রাইভেট আপলোড লক',
    detail: 'ডাটাবেস ও অ্যাপ লেভেলে অ্যাডমিন ব্যতীত অন্য কেউ বই আপলোড, এডিট বা ডিলিট করতে পারবে না।',
  },
  {
    title: '০২. বহুভাষিক ও প্রোগ্রামিং লাইব্রেরি',
    detail: 'বাংলা, English, দ্বিভাষিক, আরবি, হিন্দি, উর্দু এবং Python/JS/Kotlin কোডিং বই পড়ার সুবিধা।',
  },
  {
    title: '০৩. কাস্টম রিডার (সাদা, সেপিয়া ও ডার্ক মোড)',
    detail: 'চোখের আরামের জন্য পৃষ্ঠার রঙ পরিবর্তন, বাংলা ফন্ট সাইজ ছোট-বড় করা এবং সূচিপত্র নেভিগেশন।',
  },
  {
    title: '০৪. অফলাইন PDF ক্যাশ ও বুকমার্ক সিঙ্ক',
    detail: 'ইন্টারনেট ছাড়াও PDF বই পড়া এবং প্রতিটি পাঠকের ব্যক্তিগত শেলফে পড়ার অগ্রগতি সেভ রাখা।',
  },
  {
    title: '০৫. Python বাল্ক PDF আপলোডার',
    detail: 'বড় PDF বইগুলোকে Python (PyMuPDF) দিয়ে স্বয়ংক্রিয়ভাবে অধ্যায়ে ভাগ করে আপলোড করার স্ক্রিপ্ট।',
  },
  {
    title: '০৬. Android Kotlin + Compose অ্যাপ',
    detail: 'Play Store-এ প্রকাশের জন্য প্রস্তুত Kotlin ডেটা মডেল, অ্যাডমিন গেট এবং Gradle কনফিগ।',
  },
];

const TECH_STACK_ROWS = [
  {
    layer: 'অ্যান্ড্রয়েড নেটিভ অ্যাপ (APK / AAB)',
    language: 'Kotlin + Jetpack Compose',
    purpose: 'Play Store-এর জন্য Material 3 নেটিভ অ্যান্ড্রয়েড অ্যাপ ও অ্যাডমিন প্যানেল',
  },
  {
    layer: 'ওয়েব ও অ্যান্ড্রয়েড ইনস্টলেবল PWA',
    language: 'JavaScript / TypeScript + React',
    purpose: 'এই প্রজেক্টটিই—যা ওয়েব ও অ্যান্ড্রয়েড উভয় ডিভাইসে ইনস্টল হয়ে অফলাইনে চলে',
  },
  {
    layer: 'বাল্ক PDF পার্সিং ও অটোমেশন',
    language: 'Python (PyMuPDF + Firebase Admin)',
    purpose: 'কম্পিউটার বা সার্ভার থেকে বড় PDF বই অধ্যায়ে ভাগ করে ডাটাবেসে আপলোড করা',
  },
  {
    layer: 'ডাটাবেস নিরাপত্তা ও রোল-গেট',
    language: 'Firestore Security Rules',
    purpose: 'সার্ভার-সাইডে অ্যাডমিন ইমেইল যাচাই করে সাধারণ ইউজারের আপলোড ব্লক করা',
  },
];

export const AndroidBlueprintView: React.FC = () => {
  const [activeCode, setActiveCode] = useState<'python' | 'javascript' | 'kotlin' | 'gradle'>(
    'python',
  );
  const [copied, setCopied] = useState(false);

  const snippet =
    activeCode === 'python'
      ? PYTHON_ADMIN_SNIPPET
      : activeCode === 'javascript'
        ? JAVASCRIPT_UPLOADER_SNIPPET
        : activeCode === 'kotlin'
          ? KOTLIN_ADMIN_SNIPPET
          : GRADLE_SNIPPET;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(snippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section className="max-w-6xl mx-auto space-y-8">
      {/* Header Summary */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 dark:text-teal-400">
            <ShieldCheck className="w-4 h-4" />
            <span>Admin-Only Private Upload + Multi-Language Stack</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            Python, JavaScript, TypeScript ও Kotlin কোডিং আর্কিটেকচার
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            আপনার <span className="font-mono-code font-medium">github.com/rabbinfo/BoiGhor</span> রিপোজিটরির জন্য Python অটোমেশন স্ক্রিপ্ট, JavaScript/TypeScript PWA এবং Android Kotlin কোড একসাথে যুক্ত করা হয়েছে।
          </p>
        </div>
        <PWAInstallButton />
      </div>

      {/* Recommended Features */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-teal-700 dark:text-teal-400" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            আপগ্রেড করা BoiGhor-এর মূল সুবিধাসমূহ
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {RECOMMENDED_FEATURES.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2"
            >
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {item.title}
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Coding & Languages Table */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Smartphone className="w-5 h-5 text-teal-700 dark:text-teal-400" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            প্রজেক্টে ব্যবহৃত প্রোগ্রামিং ভাষা ও কাজ
          </h3>
        </div>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                <th className="py-3.5 px-4 font-semibold">স্তর (Layer)</th>
                <th className="py-3.5 px-4 font-semibold">প্রোগ্রামিং ভাষা</th>
                <th className="py-3.5 px-4 font-semibold">ভূমিকা ও ব্যবহার</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {TECH_STACK_ROWS.map((row) => (
                <tr key={row.layer}>
                  <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-slate-100">
                    {row.layer}
                  </td>
                  <td className="py-3.5 px-4 font-mono-code text-xs text-teal-800 dark:text-teal-300">
                    {row.language}
                  </td>
                  <td className="py-3.5 px-4 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                    {row.purpose}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Multi-Language Code Viewer */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Code2 className="w-5 h-5 text-teal-700 dark:text-teal-400" />
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              রিপোজিটরি কোড মডিউল (Python · JS · Kotlin)
            </h3>
          </div>
          <div className="inline-flex flex-wrap p-1 rounded-xl bg-slate-100 dark:bg-slate-800 self-start gap-1">
            {(
              [
                { id: 'python', label: 'Python' },
                { id: 'javascript', label: 'JavaScript' },
                { id: 'kotlin', label: 'Kotlin' },
                { id: 'gradle', label: 'Gradle' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveCode(tab.id)}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeCode === tab.id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-950 text-slate-100 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-800 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5 font-mono-code">
              <FolderGit2 className="w-3.5 h-3.5" />
              rabbinfo/BoiGhor
            </span>
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="min-h-[34px] px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 inline-flex items-center gap-1.5 font-medium transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>কপি হয়েছে</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>কোড কপি</span>
                </>
              )}
            </button>
          </div>
          <pre className="p-4 overflow-x-auto text-xs font-mono-code leading-relaxed text-slate-200">
            <code>{snippet}</code>
          </pre>
        </div>
      </div>
    </section>
  );
};
