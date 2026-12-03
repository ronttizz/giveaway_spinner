/**
 * The app's single source of truth, shared by every component.
 *
 * SVELTE LESSON: the file name ends in `.svelte.ts`, which lets us use "runes"
 * (`$state`, `$derived`, `$effect`) outside a component. `$state` makes a value
 * reactive: any component that reads `session.state.entries` re-renders when it
 * changes. Coming from React, think of it as a global useState with no setter
 * function and no Context provider needed; you just assign to it.
 */
import * as core from '../core/session';
import { loadSession, requestPersistentStorage, saveSession } from '../core/storage';
import type { AfterDrawChoice, SessionState } from '../core/types';

class SessionStore {
  /**
   * Reactive state. Components read from here.
   *
   * SVELTE LESSON: plain `$state` makes objects *deeply* reactive by wrapping
   * every nested object in a Proxy, so `state.entries[5].name = 'x'` would
   * update the UI. With 50,000 names that wrapping is slow. `$state.raw` skips
   * it: only reassigning `this.state = ...` triggers updates. Our core functions
   * always return a new object anyway, so we lose nothing and stay fast.
   */
  state = $state.raw<SessionState>(core.createEmptySession());
  /** False until the saved session has been loaded from IndexedDB. */
  loaded = $state(false);

  /**
   * SVELTE LESSON: `$derived` is like React's useMemo, but dependencies are
   * tracked automatically, with no dependency array.
   */
  canDraw = $derived(core.canDraw(this.state));
  participantCount = $derived(this.state.entries.length);
  duplicateReview = $derived(this.state.duplicateReview ?? []);

  #saveQueued = false;

  async init(): Promise<void> {
    this.state = await loadSession();
    this.loaded = true;
    void requestPersistentStorage();
  }

  /** Every change goes through here: replace state, then save. */
  #update(next: SessionState): void {
    this.state = next;
    this.#queueSave();
  }

  /**
   * Batches rapid changes (e.g. many edits in a row) into one write.
   * A microtask is short enough that a refresh right after a draw still saves.
   */
  #queueSave(): void {
    if (this.#saveQueued) return;
    this.#saveQueued = true;
    queueMicrotask(() => {
      this.#saveQueued = false;
      saveSession($state.snapshot(this.state)).catch((err) =>
        console.error('Could not save session', err),
      );
    });
  }

  addNames(names: readonly string[]) {
    this.#update(core.addNames(this.state, names));
  }
  /** Adds names from a CSV import; returns how many were added and flagged as duplicates. */
  importNames(names: readonly string[]) {
    const result = core.importNames(this.state, names);
    this.#update(result.state);
    return { added: result.added, flagged: result.flagged };
  }
  keepDuplicates(ids: Iterable<number>) {
    this.#update(core.keepDuplicates(this.state, ids));
  }
  keepAllDuplicates() {
    this.#update(core.keepAllDuplicates(this.state));
  }
  removeAllDuplicates() {
    this.#update(core.removeAllDuplicates(this.state));
  }
  removeEntries(ids: Iterable<number>) {
    this.#update(core.removeEntries(this.state, ids));
  }
  renameEntry(id: number, name: string) {
    this.#update(core.renameEntry(this.state, id, name));
  }
  clearEntries() {
    this.#update(core.clearEntries(this.state));
  }
  reset() {
    this.#update(core.resetSession());
  }
  /** Returns the winner's index so the wheel knows where to stop. */
  draw() {
    const result = core.drawWinner(this.state);
    this.#update(result.state);
    return result;
  }
  resolveWinner(choice: AfterDrawChoice) {
    this.#update(core.resolveWinner(this.state, choice));
  }
  /** Ends the drawing. An undecided last winner is recorded and kept in the list. */
  finish() {
    if (this.state.pendingWinner) this.resolveWinner('keep');
  }
}

export const session = new SessionStore();
