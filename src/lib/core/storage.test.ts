import 'fake-indexeddb/auto'; // an in-memory IndexedDB for tests
import { beforeEach, describe, expect, it } from 'vitest';
import { addNames, createEmptySession, drawWinner } from './session';
import { deleteSavedSession, isValidSession, loadSession, saveSession } from './storage';

describe('storage', () => {
  beforeEach(async () => {
    await deleteSavedSession();
  });

  it('returns an empty session when nothing is saved', async () => {
    expect(await loadSession()).toEqual(createEmptySession());
  });

  it('round-trips a session including a pending winner', async () => {
    const s = drawWinner(addNames(createEmptySession(), ['Matti', 'Liisa']), () => 1).state;
    await saveSession(s);
    expect(await loadSession()).toEqual(s);
  });

  it('stores 50,000 names', async () => {
    const names = Array.from({ length: 50_000 }, (_, i) => `Participant number ${i}`);
    const s = addNames(createEmptySession(), names);
    await saveSession(s);
    expect((await loadSession()).entries).toHaveLength(50_000);
  });

  it('rejects corrupt data', () => {
    expect(isValidSession(null)).toBe(false);
    expect(isValidSession({ version: 2 })).toBe(false);
    expect(isValidSession({ ...createEmptySession(), entries: [{ id: 'x' }] })).toBe(false);
    expect(isValidSession(createEmptySession())).toBe(true);
  });
});
