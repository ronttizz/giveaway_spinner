/** One entry in the draw. Duplicate names are allowed (user decides), so the id is what identifies an entry. */
export interface Entry {
  id: number;
  name: string;
}

/** A drawn winner, kept in the history shown at the end. */
export interface Winner {
  /** Id of the entry that won. */
  entryId: number;
  name: string;
  /** 1 for the first winner, 2 for the second, ... */
  round: number;
  /** ISO timestamp of the draw. */
  drawnAt: string;
  /** Whether this winner was removed from the participants afterwards. Undefined until the user decides. */
  removedFromList?: boolean;
}

/** Everything the app needs to restore itself after a refresh or a lost connection. */
export interface SessionState {
  /** Bump when the shape changes so old saved data can be migrated. */
  version: 1;
  entries: Entry[];
  winners: Winner[];
  /** Next id to hand out. Ids never repeat within a session. */
  nextId: number;
  /**
   * A winner that has been drawn but the user has not yet chosen keep/remove.
   * Saved so a refresh right after a draw doesn't lose the result.
   */
  pendingWinner: Winner | null;
  /**
   * Ids of entries flagged as duplicates that the user hasn't decided on yet
   * (keep / edit / remove). Saved so a refresh mid-review doesn't lose progress.
   * Optional so sessions saved by older versions still load.
   */
  duplicateReview?: number[];
}

export type AfterDrawChoice = 'keep' | 'remove';
