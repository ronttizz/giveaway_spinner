import { describe, expect, it } from 'vitest';
import {
  addNames,
  canDraw,
  clearEntries,
  createEmptySession,
  drawWinner,
  MIN_PARTICIPANTS,
  removeEntries,
  renameEntry,
  resolveWinner,
} from './session';

/** A fake "random" that always picks the given index, so tests are predictable. */
const pick = (index: number) => () => index;
const NOW = new Date('2026-12-03T10:00:00Z');

describe('participants', () => {
  it('adds names with unique ids and skips blanks', () => {
    const s = addNames(createEmptySession(), ['Matti', '  ', 'Liisa', '']);
    expect(s.entries).toEqual([
      { id: 1, name: 'Matti' },
      { id: 2, name: 'Liisa' },
    ]);
    expect(s.nextId).toBe(3);
  });

  it('refuses names that break the character rules, adding none', () => {
    const s = addNames(createEmptySession(), ['Matti']);
    expect(() => addNames(s, ['Liisa', 'Pekka, P'])).toThrow();
    expect(() => renameEntry(s, 1, 'Matti?')).toThrow();
  });

  it('allows duplicate names as separate entries', () => {
    const s = addNames(createEmptySession(), ['Matti', 'Matti']);
    expect(s.entries.map((e) => e.id)).toEqual([1, 2]);
  });

  it('never reuses ids after removal', () => {
    let s = addNames(createEmptySession(), ['A', 'B']);
    s = removeEntries(s, [2]);
    s = addNames(s, ['C']);
    expect(s.entries).toEqual([
      { id: 1, name: 'A' },
      { id: 3, name: 'C' },
    ]);
  });

  it('renames and rejects empty names', () => {
    let s = addNames(createEmptySession(), ['Mati']);
    s = renameEntry(s, 1, ' Matti ');
    expect(s.entries[0].name).toBe('Matti');
    expect(() => renameEntry(s, 1, '   ')).toThrow();
  });

  it('does not mutate the previous state', () => {
    const before = addNames(createEmptySession(), ['A', 'B']);
    const snapshot = structuredClone(before);
    removeEntries(before, [1]);
    renameEntry(before, 2, 'X');
    expect(before).toEqual(snapshot);
  });

  it('clearEntries keeps the winners history', () => {
    let s = addNames(createEmptySession(), ['A', 'B']);
    s = resolveWinner(drawWinner(s, pick(0), NOW).state, 'keep');
    s = clearEntries(s);
    expect(s.entries).toEqual([]);
    expect(s.winners).toHaveLength(1);
  });
});

describe('drawing', () => {
  it(`requires at least ${MIN_PARTICIPANTS} participants`, () => {
    const one = addNames(createEmptySession(), ['Solo']);
    expect(canDraw(one)).toBe(false);
    expect(() => drawWinner(one, pick(0))).toThrow();
    expect(canDraw(addNames(one, ['Duo']))).toBe(true);
  });

  it('picks the entry at the random index and marks it pending', () => {
    const s = addNames(createEmptySession(), ['A', 'B', 'C']);
    const { state, winner, winnerIndex } = drawWinner(s, pick(2), NOW);
    expect(winnerIndex).toBe(2);
    expect(winner).toEqual({ entryId: 3, name: 'C', round: 1, drawnAt: NOW.toISOString() });
    expect(state.pendingWinner).toEqual(winner);
    expect(canDraw(state)).toBe(false);
  });

  it('cannot draw again before deciding keep/remove', () => {
    const s = drawWinner(addNames(createEmptySession(), ['A', 'B']), pick(0)).state;
    expect(() => drawWinner(s, pick(1))).toThrow();
  });

  it('keep: winner stays in the list and is recorded', () => {
    let s = addNames(createEmptySession(), ['A', 'B', 'C']);
    s = resolveWinner(drawWinner(s, pick(1), NOW).state, 'keep');
    expect(s.entries).toHaveLength(3);
    expect(s.winners).toEqual([
      { entryId: 2, name: 'B', round: 1, drawnAt: NOW.toISOString(), removedFromList: false },
    ]);
    expect(s.pendingWinner).toBeNull();
  });

  it('remove: only the winning entry is removed, not same-named duplicates', () => {
    let s = addNames(createEmptySession(), ['Matti', 'Matti', 'Liisa']);
    s = resolveWinner(drawWinner(s, pick(1), NOW).state, 'remove');
    expect(s.entries).toEqual([
      { id: 1, name: 'Matti' },
      { id: 3, name: 'Liisa' },
    ]);
    expect(s.winners[0].removedFromList).toBe(true);
  });

  it('supports unlimited rounds until fewer than 2 remain', () => {
    let s = addNames(createEmptySession(), ['A', 'B', 'C', 'D']);
    s = resolveWinner(drawWinner(s, pick(0)).state, 'remove'); // 3 left
    s = resolveWinner(drawWinner(s, pick(0)).state, 'keep'); //   3 left
    s = resolveWinner(drawWinner(s, pick(0)).state, 'remove'); // 2 left
    s = resolveWinner(drawWinner(s, pick(0)).state, 'remove'); // 1 left
    expect(s.winners.map((w) => w.round)).toEqual([1, 2, 3, 4]);
    expect(s.entries).toHaveLength(1);
    expect(canDraw(s)).toBe(false);
  });

  it('every participant can win (secure random, many draws)', () => {
    const s = addNames(createEmptySession(), ['A', 'B', 'C', 'D', 'E']);
    const seen = new Set<string>();
    for (let i = 0; i < 500; i++) seen.add(drawWinner(s).winner.name);
    expect(seen.size).toBe(5);
  });

  it('throws if resolving with nothing pending', () => {
    expect(() => resolveWinner(createEmptySession(), 'keep')).toThrow();
  });
});
