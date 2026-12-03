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

  privacyTitle: 'Your data stays on this device',
  privacyBody:
    'This app does not collect, send or store any information about you or the names you enter. ' +
    'Names are saved only in this browser on this device, so they survive a refresh or a lost connection. ' +
    'Nothing is ever uploaded. Clearing the list or your browser data deletes them for good.',

  addNameTitle: 'Add a name',
  addNameLabel: 'Name',
  addNameButton: 'Add',
  duplicateWarning: (name: string) => `“${name}” is already in the list.`,
  addAnyway: 'Add anyway',
  changeName: 'Change name',

  importTitle: 'Import from a CSV file',
  importHelp:
    'One name per entry. Names can be on separate lines or separated by comma, semicolon, tab or |.',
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
  resetAll: 'Start over',
  resetAllConfirm: 'Clear all names and winners? This cannot be undone.',
  confirmReset: 'Yes, start over',
};

export type Messages = typeof en;

const fi: Messages = {
  appTitle: 'Arvontapyörä',
  language: 'Kieli',

  privacyTitle: 'Tietosi pysyvät tällä laitteella',
  privacyBody:
    'Tämä sovellus ei kerää, lähetä eikä tallenna mitään tietoja sinusta tai syöttämistäsi nimistä. ' +
    'Nimet tallennetaan vain tähän selaimeen tällä laitteella, joten ne säilyvät sivun päivityksen tai yhteyskatkon yli. ' +
    'Mitään ei koskaan lähetetä verkkoon. Listan tai selaimen tietojen tyhjentäminen poistaa ne pysyvästi.',

  addNameTitle: 'Lisää nimi',
  addNameLabel: 'Nimi',
  addNameButton: 'Lisää',
  duplicateWarning: (name) => `”${name}” on jo listalla.`,
  addAnyway: 'Lisää silti',
  changeName: 'Muuta nimeä',

  importTitle: 'Tuo CSV-tiedostosta',
  importHelp:
    'Yksi nimi per kohta. Nimet voivat olla omilla riveillään tai eroteltuina pilkulla, puolipisteellä, sarkaimella tai |-merkillä.',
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
  resetAll: 'Aloita alusta',
  resetAllConfirm: 'Tyhjennetäänkö kaikki nimet ja voittajat? Tätä ei voi perua.',
  confirmReset: 'Kyllä, aloita alusta',
};

export const dictionaries = { en, fi } as const;
export type Locale = keyof typeof dictionaries;
