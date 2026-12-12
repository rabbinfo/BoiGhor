# BoiGhor Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. User profiles at `/users/{userId}` contain PII (`email`) and are strictly readable and writable only by the authenticated owner (`request.auth.uid == userId`).
2. Books at `/books/{bookId}` can only be created by verified authenticated users (`request.auth.token.email_verified == true`) with `uploaderId == request.auth.uid`.
3. Private books (`visibility == 'private'`) are never readable or listable by any user other than `uploaderId`.
4. Chapters at `/books/{bookId}/chapters/{chapterId}` derive read/write authorization from the parent `/books/{bookId}` document (Master Gate).
5. Personal shelf items at `/users/{userId}/shelf/{bookId}` are strictly private to `userId`.
6. All timestamps (`createdAt`, `updatedAt`) must match `request.time`; `createdAt` and ownership fields (`uid`, `uploaderId`, `userId`, `bookId`) are immutable after creation.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Identity Spoofing on Book Create**: User A sets `uploaderId: "user_B"` -> Must fail `PERMISSION_DENIED`.
2. **Shadow Field Injection on Book Create**: Payload adds `isFeatured: true` -> Must fail `keys().hasOnly(...)`.
3. **Unverified Email Write**: `request.auth.token.email_verified == false` tries to create book -> Must fail `PERMISSION_DENIED`.
4. **Oversized Book Title / Description**: 500-char `title` or 5000-char `description` -> Must fail `.size()` validation.
5. **Path ID Poisoning**: Document ID contains spaces or 300 characters -> Must fail `isValidId()`.
6. **Client Timestamp Forgery**: `createdAt` set to past date instead of `request.time` -> Must fail `incoming().createdAt == request.time`.
7. **PII Blanket Read**: User B attempts `get` on `/users/userA` or `list` on `/users` -> Must fail `PERMISSION_DENIED`.
8. **Private Book Scraping**: User B runs `list` or `get` on `/books` where `visibility == 'private'` and `uploaderId == 'userA'` -> Must fail `PERMISSION_DENIED`.
9. **Unauthorized Book Update**: User B attempts to edit User A's book title -> Must fail `PERMISSION_DENIED`.
10. **Immutable Field Tampering**: User A attempts to change `createdAt` or `uploaderId` on book update -> Must fail `PERMISSION_DENIED`.
11. **Orphaned Chapter Injection**: User B creates a chapter under User A's book `/books/bookA/chapters/ch1` -> Must fail Master Gate `getAfter`.
12. **Shelf Cross-User Tampering**: User B writes to `/users/userA/shelf/book1` -> Must fail `request.auth.uid == userId`.
