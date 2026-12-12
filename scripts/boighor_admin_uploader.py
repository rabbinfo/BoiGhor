"""
BoiGhor Admin Bulk Book Uploader (Python)
-----------------------------------------
Only authorized BoiGhor Admins should hold the Firebase service account key.
Dependencies:
  pip install firebase-admin pymupdf
Usage:
  python scripts/boighor_admin_uploader.py --file ./book.pdf --title "বইয়ের নাম" --author "লেখক" --category "উপন্যাস" --uid "<ADMIN_UID>"
"""

import argparse
import math
import time
from pathlib import Path
import firebase_admin
from firebase_admin import credentials, firestore

try:
    import fitz  # PyMuPDF for PDF text extraction
except ImportError:
    fitz = None


def extract_chapters(file_path: Path, max_chars: int = 120_000) -> list[dict]:
    suffix = file_path.suffix.lower()
    if suffix == ".pdf":
        if fitz is None:
            raise RuntimeError("Install pymupdf first: pip install pymupdf")
        doc = fitz.open(str(file_path))
        full_text = "\n\n".join(page.get_text("text") for page in doc).strip()
    else:
        full_text = file_path.read_text(encoding="utf-8").strip()

    if not full_text:
        raise ValueError("Selected book file contains no readable text.")

    chapters = []
    for idx, start in enumerate(range(0, len(full_text), max_chars)):
        chapters.append(
            {
                "chapterIndex": idx,
                "title": f"অধ্যায় {idx + 1}",
                "content": full_text[start : start + max_chars],
            }
        )
    return chapters[:40]


def upload_book_as_admin(
    service_account_path: str,
    database_id: str,
    file_path: Path,
    title: str,
    author: str,
    category: str,
    language: str,
    visibility: str,
    admin_uid: str,
) -> str:
    if not firebase_admin._apps:
        cred = credentials.Certificate(service_account_path)
        firebase_admin.initialize_app(cred)

    db = firestore.client(database_id=database_id)
    chapters = extract_chapters(file_path)
    total_chars = sum(len(c["content"]) for c in chapters)
    book_id = f"book_{int(time.time() * 1000)}"

    batch = db.batch()
    book_ref = db.collection("books").document(book_id)
    batch.set(
        book_ref,
        {
            "title": title[:160],
            "author": author[:120],
            "category": category,
            "language": language,
            "description": f"{author} রচিত {title}",
            "coverTheme": "emerald",
            "fileFormat": "pdf" if file_path.suffix.lower() == ".pdf" else "text",
            "pageCount": max(1, math.ceil(total_chars / 1400)),
            "chapterCount": len(chapters),
            "visibility": visibility,
            "uploaderId": admin_uid,
            "uploaderName": "বইঘর অ্যাডমিন (Python)",
            "createdAt": firestore.SERVER_TIMESTAMP,
            "updatedAt": firestore.SERVER_TIMESTAMP,
        },
    )

    for idx, ch in enumerate(chapters):
        ch_ref = book_ref.collection("chapters").document(f"ch_{idx + 1}")
        batch.set(
            ch_ref,
            {
                "bookId": book_id,
                "chapterIndex": ch["chapterIndex"],
                "title": ch["title"],
                "content": ch["content"],
                "uploaderId": admin_uid,
                "createdAt": firestore.SERVER_TIMESTAMP,
            },
        )

    batch.commit()
    return book_id


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="BoiGhor Admin Python Book Uploader")
    parser.add_argument("--creds", default="serviceAccountKey.json")
    parser.add_argument("--db", required=True, help="Firestore Database ID")
    parser.add_argument("--file", required=True, type=Path)
    parser.add_argument("--title", required=True)
    parser.add_argument("--author", required=True)
    parser.add_argument("--category", default="উপন্যাস")
    parser.add_argument("--language", default="বাংলা")
    parser.add_argument("--visibility", default="public", choices=["public", "private"])
    parser.add_argument("--uid", required=True, help="Admin Firebase UID")
    args = parser.parse_args()

    uploaded_id = upload_book_as_admin(
        args.creds,
        args.db,
        args.file,
        args.title,
        args.author,
        args.category,
        args.language,
        args.visibility,
        args.uid,
    )
    print(f"Uploaded book successfully: {uploaded_id}")
