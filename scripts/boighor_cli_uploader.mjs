/**
 * BoiGhor JavaScript (Node.js) Admin Book Importer
 * Parses local .txt / .md files into chapter payloads ready for Firebase Admin upload.
 * Usage: node scripts/boighor_cli_uploader.mjs ./path/to/book.txt "বইয়ের নাম" "লেখক"
 */

import fs from 'node:fs/promises';
import path from 'node:path';

const [, , fileArg, titleArg, authorArg] = process.argv;

if (!fileArg) {
  console.error('Usage: node scripts/boighor_cli_uploader.mjs <file> [title] [author]');
  process.exit(1);
}

const MAX_CHAPTER_CHARS = 120000;

async function buildBookPayload(filePath, title, author) {
  const raw = (await fs.readFile(filePath, 'utf8')).replace(/\r\n/g, '\n').trim();
  const chapters = [];

  for (let i = 0; i < raw.length; i += MAX_CHAPTER_CHARS) {
    chapters.push({
      chapterIndex: chapters.length,
      title: `অধ্যায় ${chapters.length + 1}`,
      content: raw.slice(i, i + MAX_CHAPTER_CHARS),
    });
  }

  return {
    title: title || path.basename(filePath, path.extname(filePath)),
    author: author || 'বইঘর অ্যাডমিন',
    category: 'প্রোগ্রামিং ও কোডিং',
    language: 'বাংলা',
    chapterCount: chapters.length,
    pageCount: Math.max(1, Math.round(raw.length / 1400)),
    chapters,
  };
}

const payload = await buildBookPayload(fileArg, titleArg, authorArg);
console.log(JSON.stringify({ title: payload.title, chapters: payload.chapterCount, pages: payload.pageCount }, null, 2));
