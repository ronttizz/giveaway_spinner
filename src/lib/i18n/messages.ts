/**
 * All UI text. English is the source of truth: TypeScript forces the Finnish
 * dictionary to have exactly the same keys, so a missing translation is a
 * compile error, not a blank button at an event.
 *
 * Values are either plain strings or functions for text with numbers/names.
 */
const en = {
  appTitle: 'Giveaway Spinner',
  language: 'Language',
  viewParticipants: 'Participants',
  viewDraw: 'Draw',
  views: 'Views',
  privacyShort: '🔒 Names stay on this device. Nothing is collected or sent.',
  wheelLabel: (count: number) => `Prize wheel with ${count} names`,
  spinning: 'Spinning…',
  goToParticipants: 'Add participants',

  privacyTitle: 'Your data stays on this device',
  privacyBody:
    'This app does not collect, send or store any information about you or the names you enter. ' +
    'Names are saved only in this browser on this device, so they survive a refresh or a lost connection. ' +
    'Nothing is ever uploaded. Clearing the list or your browser data deletes them for good.',

  nameRules: (max: number) =>
    `Allowed: letters, numbers, spaces, hyphens (-), underscores (_) and dots (.). Max ${max} characters.`,
  problemInvalidChars: (chars: string) => `Not allowed: ${chars}`,
  problemTooLong: (length: number, max: number) => `Too long: ${length} characters (max ${max})`,
  problemNoLetterOrDigit: 'Must contain at least one letter or number',
  importInvalid: (count: number) =>
    count === 1
      ? 'Nothing was imported: 1 name breaks the rules below. Fix it in the file and choose the file again.'
      : `Nothing was imported: ${count} names break the rules below. Fix them in the file and choose the file again.`,
  rowLabel: (row: number) => `Row ${row}`,
  andMore: (n: number) => `…and ${n} more`,
  addNameTitle: 'Add a name',
  addNameLabel: 'Name',
  addNameButton: 'Add',
  duplicateWarning: (name: string) => `“${name}” is already in the list.`,
  addAnyway: 'Add anyway',
  changeName: 'Change name',

  importTitle: 'Import from a CSV file',
  importHelp:
    'One name per entry. Names can be on separate lines or separated by comma, semicolon, tab or |. If any name breaks the rules, nothing is imported.',
  chooseFile: 'Choose file',
  importReading: 'Reading file…',
  importError: 'Could not read the file. Make sure it is a CSV or text file.',
  importEmpty: 'No names found in the file.',
  importPreview: (count: number, file: string) => `Found ${count} names in ${file}`,
  importFirstRowHeader: 'First row is a header (don’t import it)',
  importConfirm: (count: number) => `Import ${count} names`,
  cancel: 'Cancel',
  importDone: (added: number, flagged: number) =>
    flagged > 0
      ? `Imported ${added} names. ${flagged} possible duplicates need checking.`
      : `Imported ${added} names.`,

  dupTitle: (count: number) => `Check duplicates (${count})`,
  dupHelp:
    'These names are already in the list. Decide for each one, or use the buttons for all. Drawing is paused until done.',
  dupKeepAll: 'Keep all',
  dupRemoveAll: 'Remove all duplicates',
  dupKeep: 'Keep',
  dupEdit: 'Edit',
  dupRemove: 'Remove',
  dupAlsoIn: (n: number) => (n === 1 ? 'Already in the list once' : `Already in the list ${n} times`),
  save: 'Save',
  saveAnyway: 'Save anyway',
  showMore: (n: number) => `Show ${n} more`,

  participantsTitle: (count: number) => `Participants (${count})`,
  searchLabel: 'Search names',
  noParticipants: 'No names yet. Add names or import a CSV file.',
  noSearchResults: 'No names match your search.',
  edit: 'Edit',
  remove: 'Remove',
  removeName: (name: string) => `Remove ${name}`,
  editName: (name: string) => `Edit ${name}`,
  exportNames: 'Export names',
  exportNamesHelp: 'Save the list as a CSV file to import on another device.',
  clearList: 'Clear list',
  clearListConfirm: (count: number) => `Remove all ${count} names? This cannot be undone.`,
  confirmClear: 'Yes, clear list',

  minParticipants: (min: number) => `At least ${min} names are needed to draw.`,
  drawButton: 'Draw winner',
  winnerLabel: (round: number) => `Winner #${round}`,
  keepWinner: 'Draw again – keep winner in',
  removeWinner: 'Draw again – remove winner',
  winnersTitle: 'Winners',
  keptInList: 'kept in list',
  removedFromList: 'removed from list',
  finish: 'Finish',
  resultsTitle: (count: number) => `Winners (${count})`,
  noWinners: 'No winners drawn yet.',
  exportCsv: 'Export as CSV',
  exportDone: (file: string) => `Saved ${file} to your device.`,
  backToDraw: 'Back to draw',
  csvRound: '#',
  csvName: 'Name',
  csvDrawnAt: 'Drawn at',
  resetAll: 'Start over',
  resetAllConfirm: 'Clear all names and winners? This cannot be undone.',
  confirmReset: 'Yes, start over',
};

export type Messages = typeof en;

const fi: Messages = {
  appTitle: 'Arvontapyörä',
  language: 'Kieli',
  viewParticipants: 'Osallistujat',
  viewDraw: 'Arvonta',
  views: 'Näkymät',
  privacyShort: '🔒 Nimet pysyvät tällä laitteella. Mitään ei kerätä eikä lähetetä.',
  wheelLabel: (count) => `Arvontapyörä, jossa on ${count} nimeä`,
  spinning: 'Pyörii…',
  goToParticipants: 'Lisää osallistujia',

  privacyTitle: 'Tietosi pysyvät tällä laitteella',
  privacyBody:
    'Tämä sovellus ei kerää, lähetä eikä tallenna mitään tietoja sinusta tai syöttämistäsi nimistä. ' +
    'Nimet tallennetaan vain tähän selaimeen tällä laitteella, joten ne säilyvät sivun päivityksen tai yhteyskatkon yli. ' +
    'Mitään ei koskaan lähetetä verkkoon. Listan tai selaimen tietojen tyhjentäminen poistaa ne pysyvästi.',

  nameRules: (max) =>
    `Sallitut merkit: kirjaimet, numerot, välilyönti, yhdysmerkki (-), alaviiva (_) ja piste (.). Enintään ${max} merkkiä.`,
  problemInvalidChars: (chars) => `Kielletyt merkit: ${chars}`,
  problemTooLong: (length, max) => `Liian pitkä: ${length} merkkiä (enintään ${max})`,
  problemNoLetterOrDigit: 'Nimessä pitää olla vähintään yksi kirjain tai numero',
  importInvalid: (count) =>
    count === 1
      ? 'Mitään ei tuotu: 1 nimi rikkoo alla olevia sääntöjä. Korjaa se tiedostoon ja valitse tiedosto uudelleen.'
      : `Mitään ei tuotu: ${count} nimeä rikkoo alla olevia sääntöjä. Korjaa ne tiedostoon ja valitse tiedosto uudelleen.`,
  rowLabel: (row) => `Rivi ${row}`,
  andMore: (n) => `…ja ${n} muuta`,
  addNameTitle: 'Lisää nimi',
  addNameLabel: 'Nimi',
  addNameButton: 'Lisää',
  duplicateWarning: (name) => `”${name}” on jo listalla.`,
  addAnyway: 'Lisää silti',
  changeName: 'Muuta nimeä',

  importTitle: 'Tuo CSV-tiedostosta',
  importHelp:
    'Yksi nimi per kohta. Nimet voivat olla omilla riveillään tai eroteltuina pilkulla, puolipisteellä, sarkaimella tai |-merkillä. Jos yksikin nimi rikkoo sääntöjä, mitään ei tuoda.',
  chooseFile: 'Valitse tiedosto',
  importReading: 'Luetaan tiedostoa…',
  importError: 'Tiedostoa ei voitu lukea. Varmista, että se on CSV- tai tekstitiedosto.',
  importEmpty: 'Tiedostosta ei löytynyt nimiä.',
  importPreview: (count, file) => `Tiedostosta ${file} löytyi ${count} nimeä`,
  importFirstRowHeader: 'Ensimmäinen rivi on otsikko (älä tuo sitä)',
  importConfirm: (count) => `Tuo ${count} nimeä`,
  cancel: 'Peruuta',
  importDone: (added, flagged) =>
    flagged > 0
      ? `Tuotiin ${added} nimeä. ${flagged} mahdollista kaksoiskappaletta pitää tarkistaa.`
      : `Tuotiin ${added} nimeä.`,

  dupTitle: (count) => `Tarkista kaksoiskappaleet (${count})`,
  dupHelp:
    'Nämä nimet ovat jo listalla. Päätä jokaisesta erikseen tai käytä yhteisiä painikkeita. Arvonta on tauolla, kunnes olet valmis.',
  dupKeepAll: 'Pidä kaikki',
  dupRemoveAll: 'Poista kaikki kaksoiskappaleet',
  dupKeep: 'Pidä',
  dupEdit: 'Muokkaa',
  dupRemove: 'Poista',
  dupAlsoIn: (n) => (n === 1 ? 'Listalla jo kerran' : `Listalla jo ${n} kertaa`),
  save: 'Tallenna',
  saveAnyway: 'Tallenna silti',
  showMore: (n) => `Näytä ${n} lisää`,

  participantsTitle: (count) => `Osallistujat (${count})`,
  searchLabel: 'Hae nimiä',
  noParticipants: 'Ei vielä nimiä. Lisää nimiä tai tuo CSV-tiedosto.',
  noSearchResults: 'Haulla ei löytynyt nimiä.',
  edit: 'Muokkaa',
  remove: 'Poista',
  removeName: (name) => `Poista ${name}`,
  editName: (name) => `Muokkaa nimeä ${name}`,
  exportNames: 'Vie nimet',
  exportNamesHelp: 'Tallenna lista CSV-tiedostoksi, jonka voit tuoda toiselle laitteelle.',
  clearList: 'Tyhjennä lista',
  clearListConfirm: (count) => `Poistetaanko kaikki ${count} nimeä? Tätä ei voi perua.`,
  confirmClear: 'Kyllä, tyhjennä',

  minParticipants: (min) => `Arvontaan tarvitaan vähintään ${min} nimeä.`,
  drawButton: 'Arvo voittaja',
  winnerLabel: (round) => `Voittaja #${round}`,
  keepWinner: 'Arvo uudelleen – pidä voittaja mukana',
  removeWinner: 'Arvo uudelleen – poista voittaja',
  winnersTitle: 'Voittajat',
  keptInList: 'pidetty listalla',
  removedFromList: 'poistettu listalta',
  finish: 'Lopeta',
  resultsTitle: (count) => `Voittajat (${count})`,
  noWinners: 'Voittajia ei ole vielä arvottu.',
  exportCsv: 'Vie CSV-tiedostoksi',
  exportDone: (file) => `${file} tallennettiin laitteellesi.`,
  backToDraw: 'Takaisin arvontaan',
  csvRound: '#',
  csvName: 'Nimi',
  csvDrawnAt: 'Arvottu',
  resetAll: 'Aloita alusta',
  resetAllConfirm: 'Tyhjennetäänkö kaikki nimet ja voittajat? Tätä ei voi perua.',
  confirmReset: 'Kyllä, aloita alusta',
};

export const dictionaries = { en, fi } as const;
export type Locale = keyof typeof dictionaries;
