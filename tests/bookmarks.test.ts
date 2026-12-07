import assert from 'node:assert/strict';
import test from 'node:test';
import {
  formatBookmark,
  loadBookmarks,
  normalizeBookmarkUrl,
} from '../src/lib/bookmarks.ts';

test('URLs with and without https normalize to the same saved value', () => {
  assert.equal(
    normalizeBookmarkUrl('www.example.com'),
    normalizeBookmarkUrl('https://www.example.com'),
  );
});

test('empty, corrupted, legacy, and non-array storage values recover as an empty list', () => {
  for (const value of [
    null,
    '',
    '{corrupted',
    JSON.stringify(['https://legacy.example.com']),
    JSON.stringify({ url: 'https://example.com', slug: 'mona-7fk2' }),
  ]) {
    assert.deepEqual(loadBookmarks(value), []);
  }
});

test('loading drops malformed bookmark entries', () => {
  assert.deepEqual(
    loadBookmarks(JSON.stringify([
      { url: 'https://www.example.com', slug: 'mona-7fk2' },
      { url: 'javascript:alert(1)', slug: 'mona-bad!' },
      null,
    ])),
    [{ url: 'https://www.example.com/', slug: 'mona-7fk2' }],
  );
});

test('a saved bookmark uses the exact visible separator', () => {
  assert.equal(
    formatBookmark({ url: 'https://www.example.com', slug: 'mona-7fk2' }),
    'https://www.example.com :: mona-7fk2',
  );
});
