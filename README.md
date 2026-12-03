# Giveaway Spinner

A spinner for drawing giveaway winners at conventions and other live events.

- Runs entirely in the browser. **No backend, no analytics, no data leaves the device.**
- Works offline after the first visit (PWA). The participant list survives refreshes, closed tabs and lost connections.
- Draws use the browser's cryptographically secure random generator.

## Getting started

Requires Node.js 22 or newer.

```bash
npm install
npm run dev        # dev server at http://localhost:5173
npm test           # run unit tests once
npm run test:watch # re-run tests on save
npm run check      # TypeScript + Svelte type checks
npm run build      # production build into dist/
npm run preview    # serve the production build locally (offline mode works here, not in dev)
```

To test on your phone on the same Wi-Fi: `npm run dev -- --host`, then open the "Network" URL it prints.

## Project structure

```
src/
  main.ts                    Entry point: loads saved data, then mounts the app
  App.svelte                 Root layout: Participants / Draw / Results views
  app.css                    Global styles and color tokens (light + dark)
  lib/
    core/                    Plain TypeScript, no Svelte. All the rules live here.
      types.ts               Entry, Winner, SessionState
      random.ts              Secure, unbiased random integers
      names.ts               Name cleanup and duplicate detection
      csv.ts                 CSV decoding (UTF-8 / old Excel), delimiter + header detection
      session.ts             Add/remove/rename, import, duplicate review, draw, keep/remove winner
      storage.ts             Save/load to IndexedDB on this device
      *.test.ts              Unit tests (Vitest)
    stores/
      session.svelte.ts      Reactive wrapper around core/ that components use
    i18n/
      messages.ts            All UI text in English and Finnish
      i18n.svelte.ts         Current language (English default, choice remembered)
    components/
      AddNameForm.svelte     Add one name, warns about duplicates
      CsvImport.svelte       Choose file -> preview -> import
      DuplicateReview.svelte Keep / edit / remove each duplicate, or all at once
      ParticipantList.svelte Search, edit, remove, clear (virtualized)
      VirtualList.svelte     Renders only visible rows, for huge lists
      NameEditor.svelte      Inline rename with duplicate warning
      ConfirmDialog.svelte   "Are you sure?" modal
      LanguageSwitch.svelte  English / Suomi
      PrivacyNote.svelte     The privacy statement (summary + details)
      Wheel.svelte           The canvas wheel (hub off-screen left)
      DrawStage.svelte       Wheel + draw controls
      Results.svelte         Winners list + CSV export
      NameProblems.svelte    Shows why a name is not allowed
      UpdateBanner.svelte    "New version available" / "Ready to work offline"
    stores/pwa.svelte.ts     Service worker registration and update state
  config.ts                  Tweakable settings: spin timing, max name length
```

Core files added later: `reel.ts` (wheel math), `export.ts` (CSV export), `validation.ts` (name rules).

## Adding or changing text

All UI text lives in `src/lib/i18n/messages.ts`. Add the key to `en` first; TypeScript
then refuses to compile until `fi` has it too.

**Rule of thumb:** logic goes in `core/` as pure functions with tests. Components only display state and call store methods.

## How a draw works (fairness)

1. `drawWinner()` picks a winner index with `crypto.getRandomValues` (with rejection sampling to avoid modulo bias).
2. The winner is saved immediately as `pendingWinner`, so a refresh can't lose or re-roll it.
3. The wheel animation (coming in Phase 4) is then told where to stop. **The animation never decides the result.**
4. The user chooses keep or remove, and the winner is added to the history.

## Privacy

The in-app statement lives in `src/lib/i18n/messages.ts` (`privacyBody`, `privacyPoints`) and is
shown by `src/lib/components/PrivacyNote.svelte`.

What the app stores, all in the visitor's own browser:

| What | Where | Removed by |
|---|---|---|
| Names, winners, unfinished draw, duplicate review | IndexedDB (`keyval-store`) | "Start over" / clearing site data |
| Language choice | localStorage (`giveaway-spinner:locale`) | Clearing site data |
| The app's own files (offline mode) | Cache Storage (service worker) | Clearing site data |

How "nothing is sent" is enforced:

- No backend, analytics, cookies, external fonts or CDNs; everything is bundled.
- Production builds include a Content Security Policy (`vite.config.ts`) that makes the browser
  block connections to any other site.
- CSV files are read with the File API in the browser; exports are made with a local Blob download.

Hosting note: GitHub Pages logs visitor IP addresses for security purposes when the page is
loaded. The statement says so. The app itself never sends anything.

### Privacy audit (last run: Phase 6)

A full session (add names, import CSV, spin, export both files, switch language, reload offline)
in a production build made **only same-origin GET requests**, set **no cookies**, and stored
only the items in the table above. Re-run this check after adding any dependency.

## Svelte notes for React developers

| React | Svelte 5 |
|---|---|
| `const [x, setX] = useState(0)` | `let x = $state(0)`, then just `x = 1` |
| `useMemo(() => a * 2, [a])` | `let double = $derived(a * 2)` (dependencies tracked automatically) |
| `useEffect(() => {...}, [deps])` | `$effect(() => {...})` (dependencies tracked automatically) |
| props: `function C({ name })` | `let { name } = $props()` |
| `{cond && <p/>}` | `{#if cond}<p/>{/if}` |
| `{items.map(i => <li key={i.id}/>)}` | `{#each items as i (i.id)}<li/>{/each}` |
| `onChange={e => setV(e.target.value)}` | `bind:value={v}` |
| Context / Redux / Zustand | A `.svelte.ts` file exporting an object that uses `$state` (see `stores/session.svelte.ts`) |
| CSS modules / styled-components | A `<style>` block in the component, scoped automatically |

Good starting points: the official interactive tutorial at svelte.dev/tutorial, and the `SVELTE LESSON` comments in this codebase.

## Offline mode and updates

After the first visit the service worker keeps a copy of the app, so it opens with no connection.
It only runs in production builds: use `npm run build && npm run preview` to try it
(`npm run dev` has no offline mode).

When you deploy a new version, open copies of the app show a banner: **"A new version is
available"** with *Update now* / *Later*. The app never reloads by itself, so a draw is never
interrupted. Names and winners live in IndexedDB, so they survive the update.

## Accessibility

- Space draws a winner on the Draw screen (only when no winner is waiting, and never while typing).
- After a spin, focus moves to the result so screen readers read the winner.
- Wheel colors have at least 4.5:1 text contrast; spins are short for people who turn on
  "reduce motion" in their system settings.
- Checked with axe-core (WCAG 2.2 AA) on every screen in light and dark mode: no violations.

## Deploying

Build with the repository name as the base path, e.g. `BASE_PATH=/spinner/ npm run build`. Hosting setup to be decided.

## License

[MIT](LICENSE) © 2026 ronttizz

The built app bundles open-source libraries (Svelte, Papa Parse, idb-keyval, Workbox). Their
license notices are collected automatically at build time into `third-party-licenses.md`, which is
published alongside the app (e.g. `https://<user>.github.io/<repo>/third-party-licenses.md`).
