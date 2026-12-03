/**
 * Pure functions that take a SessionState and return a NEW SessionState.
 * They never mutate their input. That makes them easy to test and lets the
 * Svelte layer simply replace its state with the result.
 */
import { findDuplicateGroups, normalizeName } from './names';
import { isValidName } from './validation';
import { secureRandomInt, type RandomInt } from './random';
import type { AfterDrawChoice, Entry, SessionState, Winner } from './types';

/** At least this many participants are needed to draw. */
export const MIN_PARTICIPANTS = 2;

export function createEmptySession(): SessionState {
  return { version: 1, entries: [], winners: [], nextId: 1, pendingWinner: null, duplicateReview: [] };
}

/**
 * Adds names as new entries. Blank names are skipped. Duplicates are NOT
 * checked here; the UI asks first. Throws if any name breaks the character
 * rules (the UI checks first too; this is a safety net), adding none of them.
 */
export function addNames(state: SessionState, names: readonly string[]): SessionState {
  const cleaned = names.map(normalizeName).filter((n) => n !== '');
  const invalid = cleaned.find((n) => !isValidName(n));
  if (invalid !== undefined) throw new Error(`Name not allowed: ${invalid}`);

  let nextId = state.nextId;
  const added: Entry[] = cleaned.map((name) => ({ id: nextId++, name }));
  if (added.length === 0) return state;
  return { ...state, entries: [...state.entries, ...added], nextId };
}

/**
 * Adds imported names and flags the ones that duplicate a name already in the
 * list or earlier in the same file. The first occurrence of a name is never
 * flagged; only later copies are, so "remove all duplicates" keeps one of each.
 */
export function importNames(
  state: SessionState,
  names: readonly string[],
): { state: SessionState; added: number; flagged: number } {
  const firstNewId = state.nextId;
  const next = addNames(state, names);
  const added = next.entries.length - state.entries.length;

  const alreadyFlagged = new Set(state.duplicateReview ?? []);
  const newlyFlagged: number[] = [];
  for (const group of findDuplicateGroups(next.entries)) {
    // Groups keep list order, so group[0] is the first occurrence.
    for (const entry of group.slice(1)) {
      if (entry.id >= firstNewId && !alreadyFlagged.has(entry.id)) newlyFlagged.push(entry.id);
    }
  }
  return {
    state: { ...next, duplicateReview: [...alreadyFlagged, ...newlyFlagged] },
    added,
    flagged: newlyFlagged.length,
  };
}

/** Drops ids from the duplicate review list (the user decided on them). */
function unflag(state: SessionState, ids: Set<number>): number[] {
  return (state.duplicateReview ?? []).filter((id) => !ids.has(id));
}

export function removeEntries(state: SessionState, ids: Iterable<number>): SessionState {
  const toRemove = new Set(ids);
  if (toRemove.size === 0) return state;
  return {
    ...state,
    entries: state.entries.filter((e) => !toRemove.has(e.id)),
    duplicateReview: unflag(state, toRemove),
  };
}

/** Renames an entry. Throws if the new name is blank. Renaming also resolves a duplicate flag. */
export function renameEntry(state: SessionState, id: number, newName: string): SessionState {
  const name = normalizeName(newName);
  if (!name) throw new Error('Name cannot be empty');
  if (!isValidName(name)) throw new Error(`Name not allowed: ${name}`);
  return {
    ...state,
    entries: state.entries.map((e) => (e.id === id ? { ...e, name } : e)),
    duplicateReview: unflag(state, new Set([id])),
  };
}

/** "Keep this duplicate": it stays in the list and is no longer flagged. */
export function keepDuplicates(state: SessionState, ids: Iterable<number>): SessionState {
  return { ...state, duplicateReview: unflag(state, new Set(ids)) };
}

/** "Keep all": every flagged duplicate stays. */
export function keepAllDuplicates(state: SessionState): SessionState {
  return { ...state, duplicateReview: [] };
}

/** "Remove all duplicates": every flagged entry is removed; first occurrences stay. */
export function removeAllDuplicates(state: SessionState): SessionState {
  return removeEntries(state, state.duplicateReview ?? []);
}

export function clearEntries(state: SessionState): SessionState {
  return { ...state, entries: [], pendingWinner: null, duplicateReview: [] };
}

/** Starts over completely: clears entries and the winners history. */
export function resetSession(): SessionState {
  return createEmptySession();
}

export function hasUnresolvedDuplicates(state: SessionState): boolean {
  return (state.duplicateReview?.length ?? 0) > 0;
}

/** Drawing is blocked while duplicates are under review, so nobody wins with an unchecked extra entry. */
export function canDraw(state: SessionState): boolean {
  return (
    state.pendingWinner === null &&
    !hasUnresolvedDuplicates(state) &&
    state.entries.length >= MIN_PARTICIPANTS
  );
}

/**
 * Picks a winner. The result is decided HERE, before any animation runs; the
 * wheel is then animated to land on `winnerIndex`. The animation can never
 * change who wins.
 */
export function drawWinner(
  state: SessionState,
  random: RandomInt = secureRandomInt,
  now: Date = new Date(),
): { state: SessionState; winner: Winner; winnerIndex: number } {
  if (state.pendingWinner) {
    throw new Error('Decide what to do with the previous winner before drawing again');
  }
  if (hasUnresolvedDuplicates(state)) {
    throw new Error('Resolve duplicate names before drawing');
  }
  if (state.entries.length < MIN_PARTICIPANTS) {
    throw new Error(`At least ${MIN_PARTICIPANTS} participants are needed to draw`);
  }
  const winnerIndex = random(state.entries.length);
  const entry = state.entries[winnerIndex];
  const winner: Winner = {
    entryId: entry.id,
    name: entry.name,
    round: state.winners.length + 1,
    drawnAt: now.toISOString(),
  };
  return { state: { ...state, pendingWinner: winner }, winner, winnerIndex };
}

/** After a draw: record the winner and keep them in, or remove them from, the participants. */
export function resolveWinner(state: SessionState, choice: AfterDrawChoice): SessionState {
  const pending = state.pendingWinner;
  if (!pending) throw new Error('There is no winner waiting for a decision');
  const winner: Winner = { ...pending, removedFromList: choice === 'remove' };
  const entries =
    choice === 'remove' ? state.entries.filter((e) => e.id !== pending.entryId) : state.entries;
  return { ...state, entries, winners: [...state.winners, winner], pendingWinner: null };
}
