import { describe, expect, it } from 'vitest';
import {
  addNames,
  canDraw,
  createEmptySession,
  importNames,
  keepAllDuplicates,
  keepDuplicates,
  removeAllDuplicates,
  removeEntries,
  renameEntry,
} from './session';

const names = (s: { entries: { name: string }[] }) => s.entries.map((e) => e.name);

describe('importNames duplicate flagging', () => {
  it('flags copies of names already in the list, not the originals', () => {
    const before = addNames(createEmptySession(), ['Matti', 'Liisa']); // ids 1,2
    const { state, added, flagged } = importNames(before, ['matti', 'Pekka']); // ids 3,4
    expect(added).toBe(2);
    expect(flagged).toBe(1);
    expect(state.duplicateReview).toEqual([3]);
  });

  it('flags repeats inside the same file, keeping the first', () => {
    const { state } = importNames(createEmptySession(), ['Liisa', 'Pekka', 'Liisa', 'LIISA']);
    expect(state.duplicateReview).toEqual([3, 4]);
  });

  it('keeps earlier unresolved flags when importing again', () => {
    let s = importNames(createEmptySession(), ['A', 'A']).state; // flags 2
    s = importNames(s, ['B', 'B']).state; // flags 4
    expect(s.duplicateReview).toEqual([2, 4]);
  });

  it('blocks drawing until duplicates are resolved', () => {
    const s = importNames(createEmptySession(), ['A', 'B', 'A']).state;
    expect(canDraw(s)).toBe(false);
    expect(canDraw(keepAllDuplicates(s))).toBe(true);
  });
});

describe('resolving duplicates', () => {
  const start = () => importNames(createEmptySession(), ['Matti', 'Liisa', 'Matti', 'Liisa', 'Pekka']).state;
  // ids: 1 Matti, 2 Liisa, 3 Matti*, 4 Liisa*, 5 Pekka   (* = flagged)

  it('keep one: it stays and is unflagged', () => {
    const s = keepDuplicates(start(), [3]);
    expect(s.duplicateReview).toEqual([4]);
    expect(s.entries).toHaveLength(5);
  });

  it('remove one: it is removed and unflagged', () => {
    const s = removeEntries(start(), [3]);
    expect(names(s)).toEqual(['Matti', 'Liisa', 'Liisa', 'Pekka']);
    expect(s.duplicateReview).toEqual([4]);
  });

  it('edit one: renamed and unflagged', () => {
    const s = renameEntry(start(), 3, 'Matti Virtanen');
    expect(names(s)[2]).toBe('Matti Virtanen');
    expect(s.duplicateReview).toEqual([4]);
  });

  it('keep all', () => {
    const s = keepAllDuplicates(start());
    expect(s.duplicateReview).toEqual([]);
    expect(s.entries).toHaveLength(5);
  });

  it('remove all duplicates keeps one of each name', () => {
    const s = removeAllDuplicates(start());
    expect(names(s)).toEqual(['Matti', 'Liisa', 'Pekka']);
    expect(s.duplicateReview).toEqual([]);
  });

  it('removing an original does not remove its flagged copy', () => {
    const s = removeEntries(start(), [1]);
    expect(names(s)).toEqual(['Liisa', 'Matti', 'Liisa', 'Pekka']);
    expect(s.duplicateReview).toEqual([3, 4]);
  });

  it('handles a 30,000-name import with many duplicates quickly', () => {
    const big = Array.from({ length: 30_000 }, (_, i) => `Person ${i % 25_000}`);
    const t = performance.now();
    const { state, flagged } = importNames(createEmptySession(), big);
    const cleaned = removeAllDuplicates(state);
    expect(flagged).toBe(5_000);
    expect(cleaned.entries).toHaveLength(25_000);
    expect(performance.now() - t).toBeLessThan(1500);
  });
});
