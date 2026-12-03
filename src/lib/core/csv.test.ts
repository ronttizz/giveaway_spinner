import { describe, expect, it } from 'vitest';
import { decodeBytes, parseNames } from './csv';

describe('parseNames', () => {
  it('one name per line (no delimiter)', () => {
    expect(parseNames('Matti Meikäläinen\nLiisa Virtanen\n\nPekka\n').names).toEqual([
      'Matti Meikäläinen',
      'Liisa Virtanen',
      'Pekka',
    ]);
  });

  it.each([
    ['comma', 'Matti,Liisa,Pekka'],
    ['semicolon (Finnish Excel)', 'Matti;Liisa;Pekka'],
    ['tab', 'Matti\tLiisa\tPekka'],
    ['pipe', 'Matti|Liisa|Pekka'],
  ])('splits on %s', (_, input) => {
    expect(parseNames(input).names).toEqual(['Matti', 'Liisa', 'Pekka']);
  });

  it('handles Windows line endings and blank cells', () => {
    expect(parseNames('Matti;\r\n;Liisa\r\n;;\r\nPekka;').names).toEqual(['Matti', 'Liisa', 'Pekka']);
  });

  it('keeps quoted names that contain the delimiter', () => {
    expect(parseNames('"Virtanen, Liisa"\n"Korhonen, Pekka"').names).toEqual([
      'Virtanen, Liisa',
      'Korhonen, Pekka',
    ]);
  });

  it('detects a header row in English or Finnish', () => {
    expect(parseNames('Name\nMatti\nLiisa').firstRowLooksLikeHeader).toBe(true);
    expect(parseNames('NIMI\nMatti').firstRowLooksLikeHeader).toBe(true);
    expect(parseNames('Matti\nLiisa').firstRowLooksLikeHeader).toBe(false);
  });

  it('remembers the file row of every name, counting empty lines', () => {
    const parsed = parseNames('Matti\n\nLiisa;Pekka\r\n\r\nVille\n');
    expect(parsed.names).toEqual(['Matti', 'Liisa', 'Pekka', 'Ville']);
    expect(parsed.rows).toEqual([1, 3, 3, 5]);
  });

  it('counts names on the first row', () => {
    expect(parseNames('Matti;Liisa\nPekka').firstRowCount).toBe(2);
  });

  it('returns nothing for an empty file', () => {
    expect(parseNames('').names).toEqual([]);
    expect(parseNames('\n \n;;\n').names).toEqual([]);
  });
});

describe('decodeBytes', () => {
  it('decodes UTF-8 and strips the byte-order mark Excel adds', () => {
    const bytes = new Uint8Array([0xef, 0xbb, 0xbf, ...new TextEncoder().encode('Äijä\nÅsa')]);
    expect(decodeBytes(bytes)).toBe('Äijä\nÅsa');
  });

  it('falls back to Windows-1252 for old Excel files', () => {
    // "Mäkinen;Öhman" saved as Windows-1252: ä = 0xE4, Ö = 0xD6
    const bytes = new Uint8Array([0x4d, 0xe4, 0x6b, 0x69, 0x6e, 0x65, 0x6e, 0x3b, 0xd6, 0x68, 0x6d, 0x61, 0x6e]);
    expect(decodeBytes(bytes)).toBe('Mäkinen;Öhman');
  });
});
