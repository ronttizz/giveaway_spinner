<!--
  The full participant list: search, edit, remove, clear. Uses VirtualList so
  tens of thousands of names scroll smoothly.
-->
<script lang="ts">
  import { buildParticipantsCsv, downloadTextFile, participantsFileName } from '../core/export';
  import type { Entry } from '../core/types';
  import { i18n } from '../i18n/i18n.svelte';
  import { session } from '../stores/session.svelte';
  import ConfirmDialog from './ConfirmDialog.svelte';
  import NameEditor from './NameEditor.svelte';
  import VirtualList from './VirtualList.svelte';

  let query = $state('');
  let editingId = $state<number | null>(null);
  let confirmClear = $state(false);

  let filtered = $derived.by(() => {
    const q = query.trim().toLocaleLowerCase();
    if (!q) return session.state.entries;
    return session.state.entries.filter((e) => e.name.toLocaleLowerCase().includes(q));
  });
  let flaggedIds = $derived(new Set(session.duplicateReview));
  let savedMessage = $state('');

  function exportNames() {
    const fileName = participantsFileName();
    downloadTextFile(buildParticipantsCsv(session.state.entries, i18n.t.csvName), fileName);
    savedMessage = i18n.t.exportDone(fileName);
  }
</script>

<section aria-labelledby="list-title">
  <div class="heading">
    <h2 id="list-title">{i18n.t.participantsTitle(session.participantCount)}</h2>
    {#if session.participantCount > 0}
      <div class="heading-actions">
        <button onclick={exportNames} title={i18n.t.exportNamesHelp}>{i18n.t.exportNames}</button>
        <button class="danger" onclick={() => (confirmClear = true)}>{i18n.t.clearList}</button>
      </div>
    {/if}
  </div>
  {#if savedMessage}<p class="saved" aria-live="polite">{savedMessage}</p>{/if}

  {#if session.participantCount === 0}
    <p class="empty">{i18n.t.noParticipants}</p>
  {:else}
    <label class="visually-hidden" for="search">{i18n.t.searchLabel}</label>
    <input id="search" type="search" bind:value={query} placeholder={i18n.t.searchLabel} />

    {#if filtered.length === 0}
      <p class="empty">{i18n.t.noSearchResults}</p>
    {:else}
      <!--
        SVELTE LESSON: {#snippet} defines a reusable piece of markup and
        passes it to VirtualList as its `row` prop.
      -->
      <VirtualList items={filtered} rowHeight={48} height="min(24rem, 50vh)" key={(e: Entry) => e.id}>
        {#snippet row(entry: Entry)}
          <div class="row" class:flagged={flaggedIds.has(entry.id)}>
            {#if editingId === entry.id}
              <NameEditor
                entryId={entry.id}
                initial={entry.name}
                onsave={(name) => {
                  session.renameEntry(entry.id, name);
                  editingId = null;
                }}
                oncancel={() => (editingId = null)}
              />
            {:else}
              <span class="name">{entry.name}</span>
              <button
                class="icon"
                aria-label={i18n.t.editName(entry.name)}
                title={i18n.t.edit}
                onclick={() => (editingId = entry.id)}>✎</button
              >
              <button
                class="icon"
                aria-label={i18n.t.removeName(entry.name)}
                title={i18n.t.remove}
                onclick={() => session.removeEntries([entry.id])}>✕</button
              >
            {/if}
          </div>
        {/snippet}
      </VirtualList>
    {/if}
  {/if}
</section>

<ConfirmDialog
  bind:open={confirmClear}
  message={i18n.t.clearListConfirm(session.participantCount)}
  confirmLabel={i18n.t.confirmClear}
  onconfirm={() => {
    session.clearEntries();
    query = '';
  }}
/>

<style>
  .heading {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 0.5rem 1rem;
  }
  .heading-actions {
    display: flex;
    gap: 0.5rem;
  }
  .saved {
    color: var(--ok-text);
    margin: 0 0 0.5rem;
    font-size: 0.9rem;
  }
  input[type='search'] {
    width: 100%;
    margin-bottom: 0.5rem;
  }
  .row {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    width: 100%;
    padding: 0 0.5rem;
    border-bottom: 1px solid var(--border);
    height: 100%;
  }
  .row.flagged {
    background: var(--surface-warn);
  }
  .name {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  /* 44 px: the recommended minimum touch target size. */
  .icon {
    border: none;
    background: transparent;
    width: 2.75rem;
    height: 2.75rem;
    padding: 0;
    flex-shrink: 0;
  }
  .empty {
    color: var(--muted);
  }
</style>
