/**
 * Saves the session in the browser's IndexedDB on this device only.
 * Nothing is ever sent over the network.
 *
 * Why IndexedDB and not localStorage? localStorage is capped at ~5 MB, blocks
 * the page while writing, and tens of thousands of names get close to that.
 * IndexedDB has far more room and writes asynchronously.
 */
import { get, set, del } from 'idb-keyval';
import { createEmptySession } from './session';
import type { SessionState } from './types';

const KEY = 'giveaway-spinner:session';

export async function loadSession(): Promise<SessionState> {
  try {
    const saved = await get<unknown>(KEY);
    return isValidSession(saved) ? saved : createEmptySession();
  } catch (err) {
    console.error('Could not read saved session', err);
    return createEmptySession();
  }
}

export async function saveSession(state: SessionState): Promise<void> {
  // $state proxies from Svelte can't be stored directly; snapshot to plain data.
  await set(KEY, structuredClone(state));
}

export async function deleteSavedSession(): Promise<void> {
  await del(KEY);
}

/**
 * Asks the browser not to evict our data when the device is low on space.
 * Browsers may grant it silently, ask the user, or refuse; the app works either
 * way. Installing the app to the home screen makes it far more likely.
 */
export async function requestPersistentStorage(): Promise<boolean> {
  try {
    if (!navigator.storage?.persist) return false;
    if (await navigator.storage.persisted()) return true;
    return await navigator.storage.persist();
  } catch {
    return false;
  }
}

/** Guards against corrupt or old-format data. */
export function isValidSession(value: unknown): value is SessionState {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Partial<SessionState>;
  return (
    v.version === 1 &&
    Array.isArray(v.entries) &&
    Array.isArray(v.winners) &&
    typeof v.nextId === 'number' &&
    (v.pendingWinner === null || typeof v.pendingWinner === 'object') &&
    v.entries.every((e) => typeof e?.id === 'number' && typeof e?.name === 'string')
  );
}
