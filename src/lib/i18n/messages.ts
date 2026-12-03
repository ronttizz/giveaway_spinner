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
  updateAvailable: 'A new version of the app is available. Your names and winners are kept.',
  updateNow: 'Update now',
  updateLater: 'Later',
  offlineReady: 'Ready to work offline on this device.',
  ok: 'OK',
  drawShortcutHint: 'Tip: press Space to draw',
  goToParticipants: 'Add participants',

  privacyTitle: 'Your data stays on this device',
  privacyBody:
    'This app never collects or sends any information about you or the names you enter. ' +
    'Names are saved only in this browser on this device, so they survive a refresh or a lost connection.',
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
  privacyMore: 'How your data is handled',
  privacyPoints: [
    'The names you enter or import, the winners and an unfinished draw are saved only in this browser on this device (in its IndexedDB storage), so they survive a refresh, a closed tab or a lost connection.',
    'Your language choice is saved in this browser too, and the app keeps a copy of its own files so it works offline. Nothing else is stored.',
    'Nothing you enter is ever sent anywhere. The app has no server, no accounts, no cookies, no analytics, no ads and no third-party content. The browser is told to block any connection to other sites.',
    'CSV files you import are read on this device and never uploaded. Exported files are saved straight to this device.',
    '“Start over” deletes all names and winners. To remove everything, including the language choice and the offline copy, clear this site’s data in your browser settings.',
    'This website is hosted on GitHub Pages. Like most web hosts, GitHub logs the IP address of every visitor for security purposes when the page is loaded. GitHub never sees the names you enter.',
  ],
  githubPrivacyLink: 'GitHub’s privacy statement',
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
  updateAvailable: 'Sovelluksesta on saatavilla uusi versio. Nimet ja voittajat säilyvät.',
  updateNow: 'Päivitä nyt',
  updateLater: 'Myöhemmin',
  offlineReady: 'Valmis toimimaan ilman verkkoyhteyttä tällä laitteella.',
  ok: 'OK',
  drawShortcutHint: 'Vinkki: arvo painamalla välilyöntiä',
  goToParticipants: 'Lisää osallistujia',

  privacyTitle: 'Tietosi pysyvät tällä laitteella',
  privacyBody:
    'Tämä sovellus ei koskaan kerää eikä lähetä mitään tietoja sinusta tai syöttämistäsi nimistä. ' +
    'Nimet tallennetaan vain tähän selaimeen tällä laitteella, joten ne säilyvät sivun päivityksen tai yhteyskatkon yli.',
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
  privacyMore: 'Miten tietojasi käsitellään',
  privacyPoints: [
    'Syöttämäsi tai tuomasi nimet, voittajat ja kesken jäänyt arvonta tallennetaan vain tähän selaimeen tällä laitteella (selaimen IndexedDB-tallennustilaan), joten ne säilyvät sivun päivityksen, suljetun välilehden tai yhteyskatkon yli.',
    'Myös kielivalintasi tallennetaan tähän selaimeen, ja sovellus säilyttää kopion omista tiedostoistaan, jotta se toimii ilman verkkoyhteyttä. Muuta ei tallenneta.',
    'Mitään syöttämääsi ei koskaan lähetetä minnekään. Sovelluksella ei ole palvelinta, käyttäjätilejä, evästeitä, analytiikkaa, mainoksia eikä kolmansien osapuolten sisältöä. Selainta on käsketty estämään kaikki yhteydet muille sivustoille.',
    'Tuomasi CSV-tiedostot luetaan tällä laitteella eikä niitä koskaan lähetetä. Viedyt tiedostot tallennetaan suoraan tälle laitteelle.',
    '”Aloita alusta” poistaa kaikki nimet ja voittajat. Jos haluat poistaa kaiken, myös kielivalinnan ja offline-kopion, tyhjennä tämän sivuston tiedot selaimen asetuksista.',
    'Tämä verkkosivusto toimii GitHub Pages -palvelussa. Kuten useimmat verkkopalvelimet, GitHub kirjaa turvallisuussyistä jokaisen kävijän IP-osoitteen sivua ladattaessa. GitHub ei koskaan näe syöttämiäsi nimiä.',
  ],
  githubPrivacyLink: 'GitHubin tietosuojaseloste',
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
