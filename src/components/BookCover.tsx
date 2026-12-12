import React, { useState } from 'react';
import { BookOpen } from 'lucide-react';
import { CoverTheme } from '../types/book';

interface BookCoverProps {
  title: string;
  author: string;
  coverTheme: CoverTheme;
  coverImage?: string;
  className?: string;
  compact?: boolean;
}

const THEME_STYLES: Record<
  CoverTheme,
  { bg: string; spine: string; text: string; accent: string }
> = {
  emerald: {
    bg: 'from-teal-800 via-teal-900 to-emerald-950',
    spine: 'bg-teal-950/60',
    text: 'text-teal-50',
    accent: 'text-teal-200/90',
  },
  navy: {
    bg: 'from-slate-800 via-slate-900 to-indigo-950',
    spine: 'bg-slate-950/60',
    text: 'text-slate-50',
    accent: 'text-sky-200/90',
  },
  amber: {
    bg: 'from-amber-800 via-stone-800 to-stone-950',
    spine: 'bg-stone-950/60',
    text: 'text-amber-50',
    accent: 'text-amber-200/90',
  },
  sage: {
    bg: 'from-emerald-800 via-teal-900 to-slate-900',
    spine: 'bg-slate-950/50',
    text: 'text-emerald-50',
    accent: 'text-emerald-200/90',
  },
  charcoal: {
    bg: 'from-zinc-800 via-neutral-900 to-zinc-950',
    spine: 'bg-black/50',
    text: 'text-zinc-50',
    accent: 'text-zinc-300',
  },
  crimson: {
    bg: 'from-rose-900 via-stone-900 to-stone-950',
    spine: 'bg-black/50',
    text: 'text-rose-50',
    accent: 'text-rose-200/90',
  },
};

export const BookCover: React.FC<BookCoverProps> = ({
  title,
  author,
  coverTheme,
  coverImage,
  className = '',
  compact = false,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const style = THEME_STYLES[coverTheme] || THEME_STYLES.emerald;

  if (coverImage && !imgFailed) {
    return (
      <div
        className={`relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-slate-200 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 ${className}`}
      >
        <img
          src={coverImage}
          alt={`${title} - ${author}`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-2.5 bg-gradient-to-r from-black/30 to-transparent"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-gradient-to-br ${style.bg} border border-black/15 dark:border-white/10 flex flex-col justify-between ${
        compact ? 'p-3' : 'p-4'
      } ${className}`}
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 left-0 w-2.5 ${style.spine}`}
      />
      <div className="pl-2 flex items-center justify-between">
        <BookOpen className={`w-4 h-4 ${style.accent}`} aria-hidden="true" />
        <span className={`text-[10px] font-medium tracking-wide ${style.accent}`}>
          বইঘর
        </span>
      </div>
      <div className="pl-2 space-y-1.5 my-auto">
        <h4
          className={`font-serif-book font-bold leading-snug line-clamp-3 ${style.text} ${
            compact ? 'text-xs' : 'text-sm sm:text-base'
          }`}
        >
          {title}
        </h4>
      </div>
      <div className="pl-2 pt-2 border-t border-white/15">
        <p className={`truncate ${style.accent} ${compact ? 'text-[10px]' : 'text-xs'}`}>
          {author}
        </p>
      </div>
    </div>
  );
};
