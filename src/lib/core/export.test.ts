import { describe, expect, it } from 'vitest';
import { parseNames } from './csv';
import {
  buildParticipantsCsv,
  buildWinnersCsv,
  csvCell,
  delimiterForLocale,
  participantsFileName,
  winnersFileName,
} from './export';
import type { Winner } from './types';

const winners: Winner[] = [
  { entryId: 4, name: 'Matti Meikäläinen', round: 1, drawnAt: '2026-12-03T12:00:00.000Z', removedFromList: true },
  { entryId: 9, name: 'Virtanen, Liisa', round: 2, drawnAt: '2026-12-03T12:01:00.000Z', removedFromList: false },
];
const headers = { round: '#', name: 'Name', drawnAt: 'Drawn at' };
const formatDate = (iso: string) => iso.slice(11, 16);

describe('buildWinnersCsv', () => {
  it('builds rows with a header, CRLF line endings and quoting', () => {
    const csv = buildWinnersCsv(winners, { delimiter: ',', headers, formatDate });
    expect(csv).toBe('#,Name,Drawn at\r\n1,Matti Meikäläinen,12:00\r\n2,"Virtanen, Liisa",12:01\r\n');
  });

  it('uses semicolons when asked and then does not need to quote commas', () => {
    const csv = buildWinnersCsv(winners, { delimiter: ';', headers, formatDate });
    expect(csv.split('\r\n')[2]).toBe('2;Virtanen, Liisa;12:01');
  });

  it('works with no winners (header only)', () => {
    expect(buildWinnersCsv([], { delimiter: ',', headers, formatDate })).toBe('#,Name,Drawn at\r\n');
  });
});

describe('csvCell', () => {
  it('escapes quotes and line breaks', () => {
    expect(csvCell('Ville "Vili" K', ',')).toBe('"Ville ""Vili"" K"');
    expect(csvCell('a\nb', ',')).toBe('"a\nb"');
  });

  it('neutralises formulas', () => {
    expect(csvCell('=HYPERLINK("x")', ',')).toBe('"\'=HYPERLINK(""x"")"');
    expect(csvCell('+358 40', ';')).toBe("'+358 40");
    expect(csvCell('@user', ',')).toBe("'@user");
    expect(csvCell('Pekka', ',')).toBe('Pekka');
  });
});

describe('delimiterForLocale', () => {
  it('semicolon where the decimal separator is a comma', () => {
    expect(delimiterForLocale('fi-FI')).toBe(';');
    expect(delimiterForLocale('de-DE')).toBe(';');
  });
  it('comma where the decimal separator is a dot', () => {
    expect(delimiterForLocale('en-US')).toBe(',');
    expect(delimiterForLocale('en-GB')).toBe(',');
  });
});

describe('winnersFileName', () => {
  it('uses the local date and time', () => {
    expect(winnersFileName(new Date(2026, 11, 3, 9, 5))).toBe('giveaway-winners-2026-12-03-0905.csv');
  });
});

describe('participants export → import round trip', () => {
  it('brings every name back exactly, in order, with the header detected', () => {
    const tricky = [
      'Matti Meikäläinen',
      'Virtanen, Liisa',
      'Åsa; Öhman',
      'Pipe | Name',
      'Ville "Vili" Korhonen',
      '=HYPERLINK("x")',
      '-dash-',
      '+358 40 123',
      '@handle',
      "O'Brien",
      'Matti Meikäläinen', // duplicate stays
      '名前',
    ];
    const entries = tricky.map((name, i) => ({ id: i + 1, name }));
    for (const header of ['Name', 'Nimi']) {
      const parsed = parseNames(buildParticipantsCsv(entries, header));
      expect(parsed.firstRowLooksLikeHeader).toBe(true);
      expect(parsed.names.slice(parsed.firstRowCount)).toEqual(tricky);
    }
  });

  it('round-trips a large list', () => {
    const names = Array.from({ length: 30_000 }, (_, i) => `Person ${i}`);
    const parsed = parseNames(buildParticipantsCsv(names.map((name, id) => ({ id, name })), 'Name'));
    expect(parsed.names.slice(1)).toEqual(names);
  });

  it('participantsFileName', () => {
    expect(participantsFileName(new Date(2026, 11, 3, 14, 30))).toBe('giveaway-participants-2026-12-03-1430.csv');
  });
});
