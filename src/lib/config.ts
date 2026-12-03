/**
 * Settings you may want to tweak. Change a number here, save, and the dev
 * server reloads with the new value.
 */

/** How long a spin lasts, in milliseconds. */
export const SPIN_DURATION_MS = 6500;

/**
 * Spin length when the device asks for reduced motion
 * (accessibility setting "Reduce motion" on iOS/macOS, "Remove animations" on Android/Windows).
 */
export const REDUCED_MOTION_SPIN_DURATION_MS = 1200;

/**
 * How many names pass the pointer during a spin: a random number between
 * MIN and MIN + EXTRA. More = faster-looking spin for the same duration.
 */
export const SPIN_MIN_SLOTS = 90;
export const SPIN_EXTRA_SLOTS = 50;

/**
 * Where inside the winning slice the pointer stops, as a fraction of the
 * slice height from its centre. 0 = always dead centre; 0.3 = anywhere in the
 * middle 60%, which looks more natural. Must be below 0.5.
 */
export const LANDING_OFFSET_MAX = 0.3;

/** Longest allowed name, in characters (after extra spaces are removed). */
export const MAX_NAME_LENGTH = 50;
