/**
 * What a name may contain. One set of rules for the add form, renaming and
 * CSV import, so there's a single place to change them.
 *
 * Allowed:
 * - Latin letters, upper or lower case, including accented ones
 *   (A–Z, Å Ä Ö, é ü ñ ß ø æ ...). Not Cyrillic, Greek, Chinese etc.
 * - Digits 0–9
 * - Space, hyphen (-), underscore (_), dot (.)
 * Plus: at most MAX_NAME_LENGTH characters, and at least one letter or digit
 * (so "-" or "..." alone isn't a name).
 *
 * Note: this is about clean, predictable data. Names can't run as code anyway:
 * Svelte inserts text safely and the wheel draws names as pixels.
 */
import { MAX_NAME_LENGTH } from '../config';
import { normalizeName } from './names';

export type NameProblem =
  | { kind: 'empty' }
  | { kind: 'tooLong'; length: number; max: number }
  | { kind: 'invalidChars'; chars: string[] }
  | { kind: 'noLetterOrDigit' };

const EXTRA_ALLOWED = new Set([' ', '-', '_', '.']);
const LETTER = /\p{L}/u;
const LATIN = /\p{Script=Latin}/u;
const DIGIT = /[0-9]/;
const FULLWIDTH = /[＀-￯]/; // "Ａ" etc.: look-alikes of normal letters

export function isAllowedChar(ch: string): boolean {
  if (DIGIT.test(ch) || EXTRA_ALLOWED.has(ch)) return true;
  return LETTER.test(ch) && LATIN.test(ch) && !FULLWIDTH.test(ch);
}

/**
 * Checks a name (it is normalised first, like when it's added).
 * Returns an empty array when the name is fine.
 */
export function validateName(raw: string): NameProblem[] {
  const name = normalizeName(raw);
  if (!name) return [{ kind: 'empty' }];

  const problems: NameProblem[] = [];
  // [...name] splits by character (code point), so emoji count as one.
  const chars = [...name];
  if (chars.length > MAX_NAME_LENGTH) {
    problems.push({ kind: 'tooLong', length: chars.length, max: MAX_NAME_LENGTH });
  }
  const bad = [...new Set(chars.filter((c) => !isAllowedChar(c)))];
  if (bad.length > 0) problems.push({ kind: 'invalidChars', chars: bad });
  if (!chars.some((c) => DIGIT.test(c) || (LETTER.test(c) && isAllowedChar(c)))) {
    problems.push({ kind: 'noLetterOrDigit' });
  }
  return problems;
}

export function isValidName(raw: string): boolean {
  return validateName(raw).length === 0;
}

/**
 * How to show a rejected character to the user. Invisible ones (zero-width
 * spaces, control characters) are shown as their code, e.g. U+200B.
 */
export function displayChar(ch: string): string {
  if (/[\p{C}\p{Z}]/u.test(ch)) {
    return 'U+' + ch.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0');
  }
  return ch;
}

export interface InvalidName {
  /** Row in the CSV file, counted from 1. */
  row: number;
  name: string;
  problems: NameProblem[];
}

/** Finds every invalid name in an import. Empty array = the import is OK. */
export function findInvalidNames(names: readonly string[], rows: readonly number[]): InvalidName[] {
  const invalid: InvalidName[] = [];
  names.forEach((name, i) => {
    const problems = validateName(name);
    if (problems.length > 0) invalid.push({ row: rows[i], name, problems });
  });
  return invalid;
}
