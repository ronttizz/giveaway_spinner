import { describe, expect, it } from 'vitest';
import { MAX_NAME_LENGTH } from '../config';
import { displayChar, findInvalidNames, isValidName, validateName } from './validation';

describe('validateName: allowed', () => {
  it.each([
    'Matti Meikäläinen',
    'Åsa Öhman',
    'Anna-Liisa Virtanen',
    'José Müller',
    'Øystein Ærø',
    'Straße',
    'bchoi672',
    'chonkyshark_',
    'aka.nela',
    'x0xlulx0x',
    '2024',
    '  Extra   spaces  ', // cleaned up first
    'Mäkinen', // ä typed as a + combining mark: normalised to ä
  ])('%s', (name) => {
    expect(validateName(name)).toEqual([]);
  });

  it(`accepts exactly ${MAX_NAME_LENGTH} characters`, () => {
    expect(isValidName('a'.repeat(MAX_NAME_LENGTH))).toBe(true);
  });
});

describe('validateName: rejected', () => {
  it.each([
    ['Virtanen, Liisa', [',']],
    ['Matti: winner?', [':', '?']],
    ['Pekka (x)', ['(', ')']],
    ['[admin]', ['[', ']']],
    ['<script>alert(1)</script>', ['<', '>', '(', ')', '/']],
    ['O\'Brien', ["'"]],
    ['say "hi"', ['"']],
    ['@user', ['@']],
    ['=SUM(A1)', ['=', '(', ')']],
    ['a;b|c', [';', '|']],
    ['Иван', ['И', 'в', 'а', 'н']],
    ['名前', ['名', '前']],
    ['Party 🎉', ['🎉']],
    ['Ｍatti', ['Ｍ']], // full-width look-alike
    ['zero​width', ['​']],
  ])('%s', (name, chars) => {
    expect(validateName(name)).toContainEqual({ kind: 'invalidChars', chars });
  });

  it('rejects names that are too long', () => {
    const long = 'a'.repeat(MAX_NAME_LENGTH + 1);
    expect(validateName(long)).toEqual([{ kind: 'tooLong', length: MAX_NAME_LENGTH + 1, max: MAX_NAME_LENGTH }]);
  });

  it('rejects names with no letter or digit', () => {
    expect(validateName('-')).toEqual([{ kind: 'noLetterOrDigit' }]);
    expect(validateName('._.')).toEqual([{ kind: 'noLetterOrDigit' }]);
  });

  it('rejects empty names', () => {
    expect(validateName('   ')).toEqual([{ kind: 'empty' }]);
  });
});

describe('displayChar', () => {
  it('shows invisible characters as codes', () => {
    expect(displayChar('​')).toBe('U+200B');
    expect(displayChar(',')).toBe(',');
  });
});

describe('findInvalidNames', () => {
  it('reports row numbers of bad names only', () => {
    const result = findInvalidNames(['Matti', 'Liisa, V', 'Pekka', 'a?'], [2, 3, 5, 6]);
    expect(result.map((r) => [r.row, r.name])).toEqual([
      [3, 'Liisa, V'],
      [6, 'a?'],
    ]);
  });
});
