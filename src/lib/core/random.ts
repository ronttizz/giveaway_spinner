/**
 * A function that returns a uniformly random integer in [0, maxExclusive).
 * Injected into the draw so tests can use a predictable version.
 */
export type RandomInt = (maxExclusive: number) => number;

const UINT32_RANGE = 2 ** 32;

/**
 * Cryptographically secure, unbiased random integer in [0, maxExclusive).
 *
 * Why not `Math.floor(Math.random() * n)`? Math.random is not designed to be
 * unpredictable. And why not `crypto value % n`? Because 2^32 is usually not a
 * multiple of n, so small numbers would win slightly more often ("modulo bias").
 * We fix that with rejection sampling: throw away values from the incomplete
 * last block and draw again.
 */
export const secureRandomInt: RandomInt = (maxExclusive) => {
  if (!Number.isInteger(maxExclusive) || maxExclusive <= 0 || maxExclusive > UINT32_RANGE) {
    throw new RangeError(`maxExclusive must be an integer in 1..2^32, got ${maxExclusive}`);
  }
  // Largest multiple of maxExclusive that fits in the uint32 range.
  const limit = UINT32_RANGE - (UINT32_RANGE % maxExclusive);
  const buf = new Uint32Array(1);
  for (;;) {
    crypto.getRandomValues(buf);
    if (buf[0] < limit) return buf[0] % maxExclusive;
  }
};
