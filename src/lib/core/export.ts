/**
 * Exports the winners list as a CSV file saved on the user's device.
 * The file is built in the browser and handed straight to the browser's
 * download; it is never uploaded anywhere.
 */
import { SUPPORTED_DELIMITERS } from './csv';
import type { Entry, Winner } from './types';

export interface CsvOptions {
  delimiter: ',' | ';';
  headers: { round: string; name: string; drawnAt: string };
  /** Formats the ISO timestamp for the "drawn at" column. */
  formatDate: (iso: string) => string;
}

/**
 * Excel and some other spreadsheet apps use comma OR semicolon depending on
 * the computer's region: where the decimal separator is a comma (Finland and
 * most of Europe) they expect semicolons, otherwise commas. We follow the same
 * rule, so the file opens in columns with a double-click.
 */
export function delimiterForLocale(locale: string | undefined): ',' | ';' {
  try {
    const decimal = new Intl.NumberFormat(locale).format(1.5).replace(/\d/g, '');
    return decimal === ',' ? ';' : ',';
  } catch {
    return ',';
  }
}

/**
 * Quotes a cell when needed (RFC 4180), and stops spreadsheet apps from
 * running a name like "=HYPERLINK(...)" as a formula ("CSV injection") by
 * prefixing such cells with an apostrophe.
 */
export function csvCell(value: string, delimiter: string): string {
  let v = value;
  if (FORMULA_START.test(v)) v = `'${v}`;
  if (v.includes(delimiter) || /["\r\n]/.test(v)) v = `"${v.replace(/"/g, '""')}"`;
  return v;
}

/** Cells starting with these could be run as formulas by spreadsheet apps. */
export const FORMULA_START = /^[=+\-@\t\r]/;

/**
 * Participant list for moving names to another device: a "Name" header and one
 * name per row. Made to be read back by our own importer, so any name that
 * contains ANY supported delimiter is quoted (the importer guesses the
 * delimiter, so an unquoted ";" in a name could otherwise split it).
 * The importer removes the formula-safety apostrophe again, so names come
 * back exactly as they were.
 */
export function buildParticipantsCsv(entries: readonly Entry[], header: string): string {
  const quote = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const cell = (name: string) => {
    const v = FORMULA_START.test(name) ? `'${name}` : name;
    return SUPPORTED_DELIMITERS.some((d) => v.includes(d)) || /["\r\n]/.test(v) ? quote(v) : v;
  };
  return [header, ...entries.map((e) => cell(e.name))].join('\r\n') + '\r\n';
}

export function buildWinnersCsv(winners: readonly Winner[], opts: CsvOptions): string {
  const d = opts.delimiter;
  const rows = [
    [opts.headers.round, opts.headers.name, opts.headers.drawnAt],
    ...winners.map((w) => [String(w.round), w.name, opts.formatDate(w.drawnAt)]),
  ];
  // CRLF line endings are the CSV standard and what Excel expects.
  return rows.map((row) => row.map((cell) => csvCell(cell, d)).join(d)).join('\r\n') + '\r\n';
}

/** e.g. "giveaway-winners-2026-12-03-1430.csv" in the device's local time. */
export function timestampedFileName(prefix: string, now: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  return `${prefix}-${date}-${pad(now.getHours())}${pad(now.getMinutes())}.csv`;
}

export const winnersFileName = (now?: Date) => timestampedFileName('giveaway-winners', now);
export const participantsFileName = (now?: Date) => timestampedFileName('giveaway-participants', now);

/** Saves text as a file using the browser's normal download. */
export function downloadTextFile(text: string, fileName: string): void {
  // The BOM (﻿) tells Excel the file is UTF-8, so ä, ö and å show correctly.
  const blob = new Blob(['﻿', text], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.append(a);
  a.click();
  a.remove();
  // Give the browser a moment to start the download before freeing memory.
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
