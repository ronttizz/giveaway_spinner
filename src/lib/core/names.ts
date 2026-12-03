import type { Entry } from './types';

/**
 * Clean up a name the way a human would expect:
 * - Unicode NFC, so "ä" typed two different ways counts as the same letter
 * - trim, and collapse runs of whitespace to a single space
 */
export function normalizeName(raw: string): string {
  return raw.normalize('NFC').replace(/\s+/gu, ' ').trim();
}

/**
 * Key used only for duplicate detection. Case-insensitive, so "Matti" and
 * "matti" are flagged as possible duplicates. It's only a warning; the user
 * decides what to do.
 */
export function duplicateKey(name: string): string {
  return normalizeName(name).toLocaleLowerCase();
}

/** Builds a lookup of existing entries by duplicate key. O(n), fine for tens of thousands. */
export function indexByKey(entries: readonly Entry[]): Map<string, Entry[]> {
  const map = new Map<string, Entry[]>();
  for (const e of entries) {
    const key = duplicateKey(e.name);
    const list = map.get(key);
    if (list) list.push(e);
    else map.set(key, [e]);
  }
  return map;
}

/** Existing entries whose name matches `name` (same duplicate key). */
export function findMatches(entries: readonly Entry[], name: string): Entry[] {
  const key = duplicateKey(name);
  return entries.filter((e) => duplicateKey(e.name) === key);
}

/**
 * Groups of entries that share a name. Each group has 2+ entries.
 * Used after a CSV import so the user can resolve each duplicate.
 */
export function findDuplicateGroups(entries: readonly Entry[]): Entry[][] {
  return [...indexByKey(entries).values()].filter((group) => group.length > 1);
}
