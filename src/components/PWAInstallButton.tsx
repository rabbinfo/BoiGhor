import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl border border-teal-700/25 dark:border-teal-400/30 bg-teal-50/70 dark:bg-teal-950/50 text-teal-800 dark:text-teal-200 hover:bg-teal-100/80 dark:hover:bg-teal-900/60 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
      >
        {isInstallable ? (
          <Download className="w-4 h-4" aria-hidden="true" />
        ) : (
          <Smartphone className="w-4 h-4" aria-hidden="true" />
        )}
        <span>অ্যাপ ইনস্টল করুন</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3
                id="pwa-guide-title"
                className="text-lg font-bold text-slate-900 dark:text-slate-100"
              >
                ফোনে BoiGhor ইনস্টল করুন
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="বন্ধ করুন"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {isIOS ? (
              <ol className="space-y-2 text-sm text-slate-600 dark:text-slate-300 list-decimal pl-5 leading-relaxed">
                <li>Safari ব্রাউজারের নিচে <strong>Share</strong> বাটনে ট্যাপ করুন।</li>
                <li>নিচে স্ক্রল করে <strong>Add to Home Screen</strong> নির্বাচন করুন।</li>
                <li>উপরের ডানদিকের <strong>Add</strong> বাটনে ট্যাপ করলেই অ্যাপ হিসেবে সেভ হবে।</li>
              </ol>
            ) : (
              <ol className="space-y-2 text-sm text-slate-600 dark:text-slate-300 list-decimal pl-5 leading-relaxed">
                <li>Android Chrome-এ উপরের ডানদিকের <strong>তিন ডট (⋮)</strong> মেনুতে ট্যাপ করুন।</li>
                <li><strong>Install app</strong> অথবা <strong>Add to Home screen</strong> অপশনে চাপুন।</li>
                <li>এটি সরাসরি অ্যান্ড্রয়েড অ্যাপের মতো হোম স্ক্রিনে যুক্ত হয়ে অফলাইনেও কাজ করবে।</li>
              </ol>
            )}
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full min-h-[44px] rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold transition-colors"
            >
              বুঝেছি
            </button>
          </div>
        </div>
      )}
    </>
  );
};
