/**
 * The math behind the wheel, kept separate from drawing so it can be tested.
 *
 * THE PROBLEM: with 30,000 names, a real wheel would give each name a slice
 * thinner than a pixel. Nobody could read it.
 *
 * THE SOLUTION: the wheel has fixed-size, readable slices ("slots"), and the
 * names flow through them like a slot-machine reel bent into a circle. Slot
 * number `s` (any integer, it goes on forever) shows name number
 * `(s + shift) mod N`. When idle, the names appear in list order.
 *
 * `position` is a decimal slot number: the slot currently under the pointer is
 * Math.round(position). Spinning = animating position upwards.
 *
 * LANDING ON THE WINNER: the winner is drawn securely BEFORE the spin (see
 * session.drawWinner). To make the reel stop on them without spinning through
 * thousands of names, we change the mapping for slots far ahead of the visible
 * area (beyond the "splice"). That part of the reel is off-screen when we
 * change it, and passes the pointer at full speed, so there is no visible jump.
 */

export interface ReelMapping {
  /** Offset for slots before the splice. */
  shift: number;
  /** Slots >= splice use spliceShift instead. Null when no spin is planned. */
  splice: number | null;
  spliceShift: number;
}

export const IDLE_MAPPING: ReelMapping = { shift: 0, splice: null, spliceShift: 0 };

/** Always-positive modulo (JavaScript's % can return negatives). */
export function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

/** Which name (index into the entries list) is shown in slot `slot`. */
export function nameIndexAt(slot: number, count: number, mapping: ReelMapping): number {
  if (count <= 0) return -1;
  const useSplice = mapping.splice !== null && slot >= mapping.splice;
  return mod(slot + (useSplice ? mapping.spliceShift : mapping.shift), count);
}

export interface SpinPlan {
  from: number;
  /** Final position. Math.round(to) is the winning slot. */
  to: number;
  /** Mapping to use while spinning. */
  spinMapping: ReelMapping;
  /** Simpler equivalent mapping to switch to once the wheel has stopped. */
  restMapping: ReelMapping;
}

export interface PlanSpinOptions {
  position: number;
  mapping: ReelMapping;
  count: number;
  winnerIndex: number;
  /** How many slots the wheel travels. Must be well over 2 × slots visible. */
  distance: number;
  /** How many slots are visible on each side of the pointer (upper bound). */
  visibleHalf: number;
  /** Where in the winning slot the pointer stops, -0.5..0.5. 0 = dead centre. */
  landingOffset?: number;
}

export function planSpin(opts: PlanSpinOptions): SpinPlan {
  const { position, mapping, count, winnerIndex, distance, visibleHalf, landingOffset = 0 } = opts;
  if (winnerIndex < 0 || winnerIndex >= count) throw new RangeError('winnerIndex out of range');
  if (distance < 2 * visibleHalf + 4) throw new RangeError('distance too short to hide the splice');
  if (Math.abs(landingOffset) >= 0.5) throw new RangeError('landingOffset must be within the slot');

  const startSlot = Math.round(position);
  const winningSlot = startSlot + Math.round(distance);
  // Everything visible now keeps its name; the change starts just off-screen.
  const splice = startSlot + visibleHalf + 2;
  // Choose spliceShift so that nameIndexAt(winningSlot) === winnerIndex.
  const spliceShift = mod(winnerIndex - winningSlot, count);

  // The current mapping may itself contain a splice (if a previous spin was
  // interrupted); flatten it to the shift visible at the start position.
  const currentShift =
    mapping.splice !== null && startSlot >= mapping.splice ? mapping.spliceShift : mapping.shift;

  return {
    from: position,
    to: winningSlot + landingOffset,
    spinMapping: { shift: currentShift, splice, spliceShift },
    restMapping: { shift: spliceShift, splice: null, spliceShift: 0 },
  };
}

/**
 * Easing for the spin: fast start, long slow finish for suspense.
 * t goes 0→1 (time), returns 0→1 (distance travelled).
 */
export function easeOutQuart(t: number): number {
  const c = Math.min(Math.max(t, 0), 1);
  return 1 - (1 - c) ** 4;
}
