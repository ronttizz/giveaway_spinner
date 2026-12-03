import { describe, expect, it } from 'vitest';
import { secureRandomInt } from './random';

describe('secureRandomInt', () => {
  it('stays within range', () => {
    for (let i = 0; i < 10_000; i++) {
      const n = secureRandomInt(7);
      expect(n).toBeGreaterThanOrEqual(0);
      expect(n).toBeLessThan(7);
      expect(Number.isInteger(n)).toBe(true);
    }
  });

  it('always returns 0 when there is one option', () => {
    expect(secureRandomInt(1)).toBe(0);
  });

  it('rejects invalid ranges', () => {
    expect(() => secureRandomInt(0)).toThrow(RangeError);
    expect(() => secureRandomInt(-3)).toThrow(RangeError);
    expect(() => secureRandomInt(2.5)).toThrow(RangeError);
  });

  it('is roughly uniform (chi-squared test)', () => {
    const buckets = 10;
    const samples = 100_000;
    const counts = new Array(buckets).fill(0);
    for (let i = 0; i < samples; i++) counts[secureRandomInt(buckets)]++;
    const expected = samples / buckets;
    const chi2 = counts.reduce((sum, c) => sum + (c - expected) ** 2 / expected, 0);
    // 9 degrees of freedom: p = 0.0001 critical value is ~33.7.
    // A fair generator fails this about once in 10,000 runs.
    expect(chi2).toBeLessThan(33.7);
  });
});
