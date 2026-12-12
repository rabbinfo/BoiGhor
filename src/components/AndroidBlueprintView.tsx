import React, { useState } from 'react';
import { Check, Code2, Copy, FolderGit2, Layers, Smartphone } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

const KOTLIN_BOOK_SNIPPET = `// app/src/main/java/com/rabbinfo/boighor/model/Book.kt
package com.rabbinfo.boighor.model

data class Book(
    val id: String = "",
    val title: String = "",
    val author: String = "",
    val category: String = "উপন্যাস",
    val language: String = "বাংলা",
    val fileFormat: String = "pdf",
    val chapterCount: Int = 1,
    val visibility: String = "public",
    val uploaderId: String = ""
)`;

const COMPOSE_UI_SNIPPET = `// app/src/main/java/com/rabbinfo/boighor/ui/BoiGhorHomeScreen.kt
package com.rabbinfo.boighor.ui

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.grid.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.rabbinfo.boighor.model.Book

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun BoiGhorHomeScreen(
    books: List<Book>,
    onUploadClick: () -> Unit,
    onBookClick: (Book) -> Unit
) {
    Scaffold(
        topBar = { TopAppBar(title = { Text("BoiGhor — বইঘর") }) },
        floatingActionButton = {
            ExtendedFloatingActionButton(
                onClick = onUploadClick,
                text = { Text("বই আপলোড") },
                icon = {}
            )
        }
    ) { padding ->
        LazyVerticalGrid(
            columns = GridCells.Adaptive(minSize = 150.dp),
            contentPadding = padding,
            modifier = Modifier.fillMaxSize().padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            items(books, key = { it.id }) { book ->
                Card(onClick = { onBookClick(book) }) {
                    Column(Modifier.padding(12.dp)) {
                        Text(book.title, style = MaterialTheme.typography.titleMedium)
                        Text(book.author, style = MaterialTheme.typography.bodySmall)
                    }
                }
            }
        }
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
    title: '০১. সর্বজনীন ফাইল আপলোড (PDF, EPUB, TXT)',
    detail: 'ফোন থেকে যেকোনো PDF, EPUB বা Text বই আপলোড করে ক্লাউড ও ডিভাইসে সেভ রাখা।',
  },
  {
    title: '০২. কাস্টম রিডার (সাদা, সেপিয়া ও ডার্ক মোড)',
    detail: 'চোখের আরামের জন্য পৃষ্ঠার রঙ পরিবর্তন, বাংলা ফন্ট সাইজ ছোট-বড় করা এবং সূচিপত্র নেভিগেশন।',
  },
  {
    title: '০৩. অফলাইন রিডিং ও বুকমার্ক সিঙ্ক',
    detail: 'ইন্টারনেট ছাড়াও ডাউনলোড করা বই পড়া এবং শেষ পড়া অধ্যায় স্বয়ংক্রিয়ভাবে মনে রাখা।',
  },
  {
    title: '০৪. স্মার্ট ক্যাটাগরি ও বাংলা সার্চ',
    detail: 'উপন্যাস, গল্প, কবিতা, ইসলামিক, একাডেমিক ও বিজ্ঞান ক্যাটাগরি অনুযায়ী দ্রুত বই খোঁজা।',
  },
  {
    title: '০৫. পাবলিক ও প্রাইভেট শেলফ',
    detail: 'আপলোড করা বই সবার জন্য উন্মুক্ত (Public) অথবা একান্ত ব্যক্তিগত (Private) রাখার সুবিধা।',
  },
  {
    title: '০৬. অডিও বুক / Text-to-Speech (পরবর্তী ধাপ)',
    detail: 'অ্যান্ড্রয়েডে বাংলা ভয়েস দিয়ে বই শুনে পড়ার সুবিধা এবং হাইলাইট নোট সংরক্ষণ।',
  },
];

const TECH_STACK_ROWS = [
  {
    layer: 'অ্যান্ড্রয়েড নেটিভ UI (Play Store APK)',
    language: 'Kotlin + Jetpack Compose',
    purpose: 'আধুনিক Material 3 ডিজাইন, দ্রুত স্ক্রল ও অফিশিয়াল অ্যান্ড্রয়েড অভিজ্ঞতা',
  },
  {
    layer: 'ওয়েব + ইনস্টলেবল অ্যান্ড্রয়েড অ্যাপ (PWA)',
    language: 'TypeScript + React + Tailwind',
    purpose: 'এই প্রজেক্টটিই—যা ব্রাউজারে চলে ও সরাসরি অ্যান্ড্রয়েডে অ্যাপ হিসেবে ইনস্টল করা যায়',
  },
  {
    layer: 'ডাটাবেস ও লগইন ব্যাকএন্ড',
    language: 'Firebase Firestore & Auth',
    purpose: 'বইয়ের তালিকা, অধ্যায়, ইউজার অ্যাকাউন্ট ও রিয়েল-টাইম বুকমার্ক সংরক্ষণ',
  },
  {
    layer: 'অফলাইন ফাইল ও ক্যাশ',
    language: 'Room (Android) / IndexedDB (PWA)',
    purpose: 'বড় PDF ফাইল ডিভাইসে অফলাইন সংরক্ষণ করে দ্রুত খোলার জন্য',
  },
];

export const AndroidBlueprintView: React.FC = () => {
  const [activeCode, setActiveCode] = useState<'kotlin' | 'compose' | 'gradle'>('kotlin');
  const [copied, setCopied] = useState(false);

  const snippet =
    activeCode === 'kotlin'
      ? KOTLIN_BOOK_SNIPPET
      : activeCode === 'compose'
        ? COMPOSE_UI_SNIPPET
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
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            BoiGhor অ্যান্ড্রয়েড ও GitHub ডেভেলপমেন্ট গাইড
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            আপনার <span className="font-mono-code font-medium">github.com/rabbinfo/BoiGhor</span> প্রজেক্টের জন্য কী কী ফিচার, প্রোগ্রামিং ভাষা ও আর্কিটেকচার প্রয়োজন তার পূর্ণাঙ্গ রোডম্যাপ নিচে দেওয়া হলো।
          </p>
        </div>
        <PWAInstallButton />
      </div>

      {/* Recommended Features */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-teal-700 dark:text-teal-400" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            BoiGhor অ্যাপে যেসব ফিচার রাখা সবচেয়ে ভালো হবে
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
            কী কী কোডিং ও প্রোগ্রামিং ভাষা লাগবে?
          </h3>
        </div>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                <th className="py-3.5 px-4 font-semibold">অংশ</th>
                <th className="py-3.5 px-4 font-semibold">প্রোগ্রামিং ভাষা / টুল</th>
                <th className="py-3.5 px-4 font-semibold">কাজ ও সুবিধা</th>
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

      {/* Native Android Kotlin Starter Code */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Code2 className="w-5 h-5 text-teal-700 dark:text-teal-400" />
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Android Studio (Kotlin + Compose) স্টার্টার কোড
            </h3>
          </div>
          <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800 self-start">
            <button
              type="button"
              onClick={() => setActiveCode('kotlin')}
              className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                activeCode === 'kotlin'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Book.kt
            </button>
            <button
              type="button"
              onClick={() => setActiveCode('compose')}
              className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                activeCode === 'compose'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              HomeScreen.kt
            </button>
            <button
              type="button"
              onClick={() => setActiveCode('gradle')}
              className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                activeCode === 'gradle'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              build.gradle.kts
            </button>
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
