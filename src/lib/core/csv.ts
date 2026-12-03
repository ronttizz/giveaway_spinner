/**
 * Turns a CSV/text file into a list of names. Runs entirely in the browser:
 * the file is read from disk into memory and never uploaded anywhere.
 *
 * Accepted input: one name per entry. Entries can be separated by line breaks
 * and/or the common delimiters , ; tab |. Every non-empty cell becomes a name.
 */
import Papa from 'papaparse';
import { normalizeName } from './names';

export const SUPPORTED_DELIMITERS = [',', ';', '\t', '|'] as const;

/** Header words we recognise, so "Name" or "Nimi" in the first row isn't imported as a person. */
const HEADER_WORDS = new Set([
  'name', 'names', 'full name', 'participant', 'participants',
  'nimi', 'nimet', 'koko nimi', 'osallistuja', 'osallistujat',
]);

export interface ParsedCsv {
  /** Names in file order, cleaned up, empty cells skipped. Includes the first row. */
  names: string[];
  /** For each name, the row (line) in the file it came from, counted from 1. */
  rows: number[];
  /** True if the first name looks like a column header ("Name", "Nimi"...). */
  firstRowLooksLikeHeader: boolean;
  /** Number of names that came from the first row (to drop them if it's a header). */
  firstRowCount: number;
}

/**
 * Decodes file bytes to text.
 * Tries UTF-8 first. If the bytes aren't valid UTF-8, the file is most likely
 * from an older Excel on Windows (Windows-1252), which is how ä/ö/å usually
 * get mangled. We decode that correctly instead.
 */
export function decodeBytes(bytes: ArrayBuffer | Uint8Array): string {
  const data = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  try {
    // ignoreBOM: false (default) strips a UTF-8 byte-order mark automatically.
    return new TextDecoder('utf-8', { fatal: true }).decode(data);
  } catch {
    return new TextDecoder('windows-1252').decode(data);
  }
}

/**
 * Picks the delimiter that appears most often outside quoted text.
 * (Papa Parse's own guessing requires every row to have the same number of
 * cells, which hand-made name lists often don't.) With no delimiter at all the
 * file is one name per line, and any delimiter works for parsing it.
 */
export function detectDelimiter(text: string): (typeof SUPPORTED_DELIMITERS)[number] {
  const counts = new Map<string, number>(SUPPORTED_DELIMITERS.map((d) => [d, 0]));
  let inQuotes = false;
  for (const ch of text) {
    if (ch === '"') inQuotes = !inQuotes;
    else if (!inQuotes && counts.has(ch)) counts.set(ch, counts.get(ch)! + 1);
  }
  let best: (typeof SUPPORTED_DELIMITERS)[number] = ',';
  let bestCount = 0;
  for (const d of SUPPORTED_DELIMITERS) {
    if (counts.get(d)! > bestCount) {
      best = d;
      bestCount = counts.get(d)!;
    }
  }
  return best;
}

export function parseNames(text: string): ParsedCsv {
  const result = Papa.parse<string[]>(text, {
    delimiter: detectDelimiter(text),
    // Keep empty lines so record N is line N, for row numbers in error messages.
    skipEmptyLines: false,
  });
  // Errors from Papa are about malformed quotes; it still returns its best
  // effort, which we keep. The user sees a preview before importing.

  const names: string[] = [];
  const rows: number[] = [];
  let firstRowCount = 0;
  let seenFirstRow = false;
  result.data.forEach((row, rowIndex) => {
    let rowCount = 0;
    for (const cell of row) {
      // Our exports prefix names like "=x" or "-x" with an apostrophe so
      // spreadsheet apps don't treat them as formulas; remove it again.
      const name = normalizeName(cell ?? '').replace(/^'(?=[=+\-@])/, '');
      if (!name) continue;
      names.push(name);
      rows.push(rowIndex + 1);
      rowCount++;
    }
    // "First row" = first row that actually contains a name.
    if (!seenFirstRow && rowCount > 0) {
      firstRowCount = rowCount;
      seenFirstRow = true;
    }
  });

  const firstRowLooksLikeHeader =
    firstRowCount === 1 && HEADER_WORDS.has(names[0]?.toLocaleLowerCase() ?? '');

  return { names, rows, firstRowLooksLikeHeader, firstRowCount };
}

/** Reads a File chosen by the user. */
export async function readNamesFromFile(file: File): Promise<ParsedCsv> {
  return parseNames(decodeBytes(await file.arrayBuffer()));
}
