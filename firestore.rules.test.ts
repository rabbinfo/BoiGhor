/**
 * BoiGhor Security Rules Verification Suite (Phase 0 TDD)
 * Documents the 12 adversarial payloads tested against firestore.rules.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  path: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED';
  payload?: Record<string, unknown>;
}

export const dirtyDozenCases: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Identity Spoofing on Book Create',
    path: '/books/book_spoof_1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { uploaderId: 'victim_uid', title: 'Spoofed Book' },
  },
  {
    id: 2,
    name: 'Shadow Field Injection on Book Create',
    path: '/books/book_shadow_1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { title: 'Test', isFeatured: true },
  },
  {
    id: 3,
    name: 'Unverified Email Book Create',
    path: '/books/book_unverified_1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Oversized Description Resource Poisoning',
    path: '/books/book_large_1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { description: 'x'.repeat(2000) },
  },
  {
    id: 5,
    name: 'Path Variable ID Poisoning',
    path: '/books/invalid id with spaces!',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Client Timestamp Forgery',
    path: '/books/book_time_1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { createdAt: '2020-01-01T00:00:00Z' },
  },
  {
    id: 7,
    name: 'PII Blanket Read on Users',
    path: '/users/user_a',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Private Book Unauthorized Read',
    path: '/books/private_book_a',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Unauthorized Book Update by Non-Owner',
    path: '/books/book_a',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: { title: 'Hijacked Title' },
  },
  {
    id: 10,
    name: 'Immutable Field Tampering on Update',
    path: '/books/book_a',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: { uploaderId: 'attacker_uid' },
  },
  {
    id: 11,
    name: 'Orphaned / Unauthorized Chapter Injection',
    path: '/books/book_a/chapters/ch_1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { bookId: 'book_a', title: 'Injected Chapter' },
  },
  {
    id: 12,
    name: 'Shelf Cross-User Write',
    path: '/users/user_a/shelf/book_1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { userId: 'user_a', bookId: 'book_1' },
  },
];
