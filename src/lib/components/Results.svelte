<!--
  Shown after "Finish": every winner in draw order, with CSV export.
-->
<script lang="ts">
  import { buildWinnersCsv, delimiterForLocale, downloadTextFile, winnersFileName } from '../core/export';
  import { i18n } from '../i18n/i18n.svelte';
  import { session } from '../stores/session.svelte';

  let { onbacktodraw, onstartover }: { onbacktodraw: () => void; onstartover: () => void } = $props();

  let savedMessage = $state('');
  let winners = $derived(session.state.winners);

  const pad = (n: number) => String(n).padStart(2, '0');
  /** "2026-12-03 14:05:10" in local time: unambiguous, and spreadsheets read it as a date. */
  function csvDate(iso: string): string {
    const d = new Date(iso);
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  }

  // SVELTE LESSON: $derived recomputes when i18n.locale changes, so the time
  // format follows the language switch automatically.
  let timeFormat = $derived(
    new Intl.DateTimeFormat(i18n.locale === 'fi' ? 'fi-FI' : 'en-GB', { hour: '2-digit', minute: '2-digit' }),
  );

  function exportCsv() {
    const csv = buildWinnersCsv(winners, {
      delimiter: delimiterForLocale(navigator.language),
      headers: { round: i18n.t.csvRound, name: i18n.t.csvName, drawnAt: i18n.t.csvDrawnAt },
      formatDate: csvDate,
    });
    const fileName = winnersFileName();
    downloadTextFile(csv, fileName);
    savedMessage = i18n.t.exportDone(fileName);
  }
</script>

<main class="results">
  <h2>{i18n.t.resultsTitle(winners.length)}</h2>

  {#if winners.length === 0}
    <p class="muted">{i18n.t.noWinners}</p>
  {:else}
    <ol>
      {#each winners as w (w.round)}
        <li>
          <span class="round">{w.round}.</span>
          <span class="name">{w.name}</span>
          <time datetime={w.drawnAt}>{timeFormat.format(new Date(w.drawnAt))}</time>
        </li>
      {/each}
    </ol>
  {/if}

  <div class="actions">
    <button class="primary" onclick={exportCsv} disabled={winners.length === 0}>{i18n.t.exportCsv}</button>
    <button onclick={onbacktodraw}>{i18n.t.backToDraw}</button>
    <button class="danger" onclick={onstartover}>{i18n.t.resetAll}</button>
  </div>
  <p class="saved" aria-live="polite">{savedMessage}</p>

  <p class="muted small">{i18n.t.privacyShort}</p>
</main>

<style>
  .results {
    max-width: 44rem;
    width: 100%;
    margin: 0 auto;
    padding: 1.5rem clamp(1rem, 3vw, 2rem) 2rem;
  }
  h2 {
    font-size: clamp(1.6rem, 4vw, 2.4rem);
    margin-bottom: 1rem;
  }
  ol {
    list-style: none;
    padding: 0;
    margin: 0 0 1.5rem;
  }
  li {
    display: grid;
    grid-template-columns: 3ch 1fr auto;
    gap: 0.75rem;
    align-items: baseline;
    padding: 0.6rem 0;
    border-bottom: 1px solid var(--border);
  }
  .round {
    color: var(--muted);
    text-align: right;
  }
  .name {
    font-size: clamp(1.15rem, 2.5vw, 1.5rem);
    font-weight: 700;
    overflow-wrap: anywhere;
  }
  time {
    color: var(--muted);
    font-variant-numeric: tabular-nums;
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
  .saved {
    color: var(--ok-text);
    min-height: 1.5em;
  }
  .muted {
    color: var(--muted);
  }
  .small {
    font-size: 0.85rem;
  }
</style>
