import { describe, expect, it } from 'vitest';
import { easeOutQuart, IDLE_MAPPING, mod, nameIndexAt, planSpin } from './reel';

describe('nameIndexAt', () => {
  it('shows names in list order and wraps around', () => {
    const shown = [0, 1, 2, 3, 4, 5, -1, -2].map((s) => nameIndexAt(s, 3, IDLE_MAPPING));
    expect(shown).toEqual([0, 1, 2, 0, 1, 2, 2, 1]);
  });

  it('returns -1 for an empty list', () => {
    expect(nameIndexAt(5, 0, IDLE_MAPPING)).toBe(-1);
  });

  it('mod is always positive', () => {
    expect(mod(-7, 3)).toBe(2);
  });
});

describe('planSpin', () => {
  const VISIBLE = 12;

  it.each([2, 3, 7, 36, 1000, 50_000])('lands on the winner with %i names', (count) => {
    for (let trial = 0; trial < 200; trial++) {
      const winnerIndex = Math.floor(Math.random() * count);
      const position = Math.random() * 1e5 - 5e4;
      const distance = 80 + Math.floor(Math.random() * 60);
      const landingOffset = Math.random() * 0.8 - 0.4;
      const plan = planSpin({
        position,
        mapping: IDLE_MAPPING,
        count,
        winnerIndex,
        distance,
        visibleHalf: VISIBLE,
        landingOffset,
      });
      const winningSlot = Math.round(plan.to);
      expect(nameIndexAt(winningSlot, count, plan.spinMapping)).toBe(winnerIndex);
      expect(nameIndexAt(winningSlot, count, plan.restMapping)).toBe(winnerIndex);
    }
  });

  it('does not change any name that is visible when the spin starts', () => {
    const count = 500;
    const plan = planSpin({ position: 10, mapping: IDLE_MAPPING, count, winnerIndex: 321, distance: 90, visibleHalf: VISIBLE });
    for (let s = 10 - VISIBLE; s <= 10 + VISIBLE; s++) {
      expect(nameIndexAt(s, count, plan.spinMapping)).toBe(nameIndexAt(s, count, IDLE_MAPPING));
    }
  });

  it('rest mapping matches spin mapping everywhere visible at the end', () => {
    const count = 500;
    const plan = planSpin({ position: 10, mapping: IDLE_MAPPING, count, winnerIndex: 7, distance: 90, visibleHalf: VISIBLE });
    const end = Math.round(plan.to);
    for (let s = end - VISIBLE; s <= end + VISIBLE; s++) {
      expect(nameIndexAt(s, count, plan.restMapping)).toBe(nameIndexAt(s, count, plan.spinMapping));
    }
  });

  it('chains spins: the second starts from the first one’s rest mapping', () => {
    const count = 30_000;
    const first = planSpin({ position: 0, mapping: IDLE_MAPPING, count, winnerIndex: 12_345, distance: 100, visibleHalf: VISIBLE });
    const second = planSpin({ position: first.to, mapping: first.restMapping, count, winnerIndex: 99, distance: 100, visibleHalf: VISIBLE });
    const start = Math.round(first.to);
    expect(nameIndexAt(start, count, second.spinMapping)).toBe(12_345); // no jump at start
    expect(nameIndexAt(Math.round(second.to), count, second.spinMapping)).toBe(99);
  });

  it('rejects distances too short to hide the change', () => {
    expect(() =>
      planSpin({ position: 0, mapping: IDLE_MAPPING, count: 10, winnerIndex: 1, distance: 10, visibleHalf: VISIBLE }),
    ).toThrow();
  });
});

describe('easeOutQuart', () => {
  it('starts at 0, ends at 1, and only moves forward', () => {
    expect(easeOutQuart(0)).toBe(0);
    expect(easeOutQuart(1)).toBe(1);
    let prev = 0;
    for (let t = 0; t <= 1; t += 0.01) {
      const v = easeOutQuart(t);
      expect(v).toBeGreaterThanOrEqual(prev);
      prev = v;
    }
  });
});
