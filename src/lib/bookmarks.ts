export interface Bookmark {
  url: string;
  slug: string;
}

const slugPattern = /^mona-[0-9A-Za-z]{4}$/;
export const bookmarkSeparator = ' :: ';

export function normalizeBookmarkUrl(input: string): string | null {
  const value = input.trim();
  if (!value) return null;

  const candidate = value.startsWith('//')
    ? `https:${value}`
    : /^https?:\/\//i.test(value)
      ? value
      : `https://${value}`;

  try {
    const url = new URL(candidate);
    if ((url.protocol !== 'http:' && url.protocol !== 'https:') || !url.hostname) {
      return null;
    }
    return url.toString();
  } catch {
    return null;
  }
}

export function loadBookmarks(serialized: string | null): Bookmark[] {
  if (!serialized) return [];

  try {
    const parsed: unknown = JSON.parse(serialized);
    if (!Array.isArray(parsed)) return [];

    return parsed.flatMap((item): Bookmark[] => {
      if (typeof item !== 'object' || item === null) return [];

      const record = item as Record<string, unknown>;
      if (typeof record.url !== 'string' || typeof record.slug !== 'string') return [];

      const url = normalizeBookmarkUrl(record.url);
      if (!url || !slugPattern.test(record.slug)) return [];

      return [{ url, slug: record.slug }];
    });
  } catch {
    return [];
  }
}

export function formatBookmark(bookmark: Bookmark): string {
  return `${bookmark.url}${bookmarkSeparator}${bookmark.slug}`;
}

export function createBookmarkSlug(bytes: Uint8Array): string {
  const alphabet = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  return `mona-${Array.from(bytes.slice(0, 4), (byte) => alphabet[byte % alphabet.length]).join('')}`;
}
