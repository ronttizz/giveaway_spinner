import { describe, expect, it } from 'vitest';
import { duplicateKey, findDuplicateGroups, findMatches, normalizeName } from './names';

describe('normalizeName', () => {
  it('trims and collapses whitespace', () => {
    expect(normalizeName('  Matti   Meikäläinen \t')).toBe('Matti Meikäläinen');
  });

  it('treats differently encoded ä as the same letter', () => {
    const composed = 'Mäkinen'; // ä as one character
    const decomposed = 'Mäkinen'; // a + combining diaeresis
    expect(normalizeName(decomposed)).toBe(composed);
  });
});

describe('duplicate detection', () => {
  const entries = [
    { id: 1, name: 'Matti' },
    { id: 2, name: 'Liisa' },
    { id: 3, name: 'matti' },
    { id: 4, name: 'Åsa' },
    { id: 5, name: 'Pekka' },
    { id: 6, name: 'MATTI ' },
  ];

  it('is case-insensitive', () => {
    expect(duplicateKey('ÅSA')).toBe(duplicateKey('åsa'));
  });

  it('finds existing matches for a new name', () => {
    expect(findMatches(entries, ' matti').map((e) => e.id)).toEqual([1, 3, 6]);
    expect(findMatches(entries, 'Ville')).toEqual([]);
  });

  it('groups duplicates and ignores unique names', () => {
    const groups = findDuplicateGroups(entries);
    expect(groups).toHaveLength(1);
    expect(groups[0].map((e) => e.id)).toEqual([1, 3, 6]);
  });

  it('handles tens of thousands of names quickly', () => {
    const big = Array.from({ length: 50_000 }, (_, i) => ({ id: i, name: `Person ${i % 40_000}` }));
    const start = performance.now();
    const groups = findDuplicateGroups(big);
    expect(groups).toHaveLength(10_000);
    expect(performance.now() - start).toBeLessThan(1000);
  });
});
