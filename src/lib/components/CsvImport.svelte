<!--
  Import names from a CSV/text file: choose file → preview → import.
  The file is read locally with the browser's File API; it is never uploaded.

  SVELTE LESSON: the import goes through a few steps, so we keep a single
  `step` variable and use {#if} blocks for each. Like a tiny state machine.
-->
<script lang="ts">
  import { MAX_NAME_LENGTH } from '../config';
  import { readNamesFromFile, type ParsedCsv } from '../core/csv';
  import { findInvalidNames } from '../core/validation';
  import NameProblems from './NameProblems.svelte';
  import { i18n } from '../i18n/i18n.svelte';
  import { session } from '../stores/session.svelte';

  type Step =
    | { kind: 'idle' }
    | { kind: 'reading' }
    | { kind: 'preview'; parsed: ParsedCsv; fileName: string }
    | { kind: 'error'; message: string };

  let step = $state<Step>({ kind: 'idle' });
  let skipHeader = $state(false);
  /** Result message after an import, e.g. "Imported 120 names." */
  let doneMessage = $state('');
  let fileInput: HTMLInputElement;

  const PREVIEW_COUNT = 8;

  // `$derived.by` is for derived values that need several statements.
  let toImport = $derived.by(() => {
    if (step.kind !== 'preview') return { names: [], rows: [] };
    const { names, rows, firstRowCount } = step.parsed;
    const from = skipHeader ? firstRowCount : 0;
    return { names: names.slice(from), rows: rows.slice(from) };
  });
  let namesToImport = $derived(toImport.names);
  // Rule: if ANY name breaks the character rules, nothing is imported.
  let invalid = $derived(findInvalidNames(toImport.names, toImport.rows));
  const MAX_SHOWN_INVALID = 20;

  async function onFileChosen() {
    const file = fileInput.files?.[0];
    fileInput.value = ''; // so choosing the same file again still triggers a change
    if (!file) return;
    doneMessage = '';
    step = { kind: 'reading' };
    try {
      const parsed = await readNamesFromFile(file);
      if (parsed.names.length === 0) {
        step = { kind: 'error', message: i18n.t.importEmpty };
        return;
      }
      skipHeader = parsed.firstRowLooksLikeHeader;
      step = { kind: 'preview', parsed, fileName: file.name };
    } catch (err) {
      console.error(err);
      step = { kind: 'error', message: i18n.t.importError };
    }
  }

  function confirmImport() {
    if (invalid.length > 0) return;
    const { added, flagged } = session.importNames(namesToImport);
    doneMessage = i18n.t.importDone(added, flagged);
    step = { kind: 'idle' };
  }
</script>

<section aria-labelledby="import-title">
  <h2 id="import-title">{i18n.t.importTitle}</h2>
  <p class="help">{i18n.t.importHelp} {i18n.t.nameRules(MAX_NAME_LENGTH)}</p>

  <input
    id="csv-file"
    class="visually-hidden"
    type="file"
    accept=".csv,.txt,text/csv,text/plain"
    bind:this={fileInput}
    onchange={onFileChosen}
  />
  <label for="csv-file" class="button">{i18n.t.chooseFile}</label>

  <div aria-live="polite">
    {#if step.kind === 'reading'}
      <p>{i18n.t.importReading}</p>
    {:else if step.kind === 'error'}
      <p class="error">{step.message}</p>
    {:else if step.kind === 'preview'}
      <div class="preview">
        <p><strong>{i18n.t.importPreview(step.parsed.names.length, step.fileName)}</strong></p>
        <ol>
          {#each namesToImport.slice(0, PREVIEW_COUNT) as name, i (i)}
            <li>{name}</li>
          {/each}
        </ol>
        {#if namesToImport.length > PREVIEW_COUNT}<p class="more">…</p>{/if}
        <label class="checkbox">
          <input type="checkbox" bind:checked={skipHeader} />
          {i18n.t.importFirstRowHeader}
        </label>
        {#if invalid.length > 0}
          <div class="invalid" role="alert">
            <p><strong>{i18n.t.importInvalid(invalid.length)}</strong></p>
            <ul>
              {#each invalid.slice(0, MAX_SHOWN_INVALID) as bad, i (i)}
                <li>
                  <span class="row">{i18n.t.rowLabel(bad.row)}</span>
                  <span class="bad-name">{bad.name}</span>
                  <NameProblems problems={bad.problems} />
                </li>
              {/each}
            </ul>
            {#if invalid.length > MAX_SHOWN_INVALID}
              <p>{i18n.t.andMore(invalid.length - MAX_SHOWN_INVALID)}</p>
            {/if}
          </div>
        {/if}
        <div class="actions">
          {#if invalid.length === 0}
            <button class="primary" onclick={confirmImport} disabled={namesToImport.length === 0}>
              {i18n.t.importConfirm(namesToImport.length)}
            </button>
          {/if}
          <button onclick={() => (step = { kind: 'idle' })}>{i18n.t.cancel}</button>
        </div>
      </div>
    {:else if doneMessage}
      <p class="done">{doneMessage}</p>
    {/if}
  </div>
</section>

<style>
  .help {
    font-size: 0.9rem;
    color: var(--muted);
    margin-top: 0;
  }
  .preview {
    margin-top: 0.75rem;
    padding: 0.75rem 1rem;
    border: 1px solid var(--border);
    border-radius: var(--radius);
  }
  ol {
    margin: 0.25rem 0;
    font-size: 0.9rem;
    overflow-wrap: anywhere;
  }
  .more {
    margin: 0 0 0.5rem 1.5rem;
  }
  .checkbox {
    display: flex;
    gap: 0.5rem;
    align-items: center;
    margin: 0.5rem 0;
  }
  .actions {
    display: flex;
    gap: 0.5rem;
    flex-wrap: wrap;
  }
  .error {
    color: var(--danger);
  }
  .invalid {
    margin: 0.5rem 0;
    padding: 0.6rem 0.8rem;
    border: 2px solid var(--danger);
    border-radius: var(--radius);
  }
  .invalid p {
    margin: 0 0 0.4rem;
  }
  .invalid ul {
    list-style: none;
    padding: 0;
    margin: 0;
    max-height: 16rem;
    overflow-y: auto;
  }
  .invalid li {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 0 0.75rem;
    padding: 0.3rem 0;
    border-top: 1px solid var(--border);
  }
  .invalid li :global(.problems) {
    grid-column: 2;
  }
  .row {
    color: var(--muted);
    font-variant-numeric: tabular-nums;
  }
  .bad-name {
    font-weight: 600;
    overflow-wrap: anywhere;
  }
  .done {
    color: var(--ok-text);
  }
</style>
