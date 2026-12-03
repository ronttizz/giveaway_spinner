<!--
  After an import, lists every flagged duplicate. The user can keep, edit or
  remove each one, or use "Keep all" / "Remove all duplicates".
  Rendered in pages ("Show more") because an import can flag thousands.
-->
<script lang="ts">
  import { duplicateKey, indexByKey } from '../core/names';
  import type { Entry } from '../core/types';
  import { i18n } from '../i18n/i18n.svelte';
  import { session } from '../stores/session.svelte';
  import NameEditor from './NameEditor.svelte';

  const PAGE = 50;
  let limit = $state(PAGE);
  let editingId = $state<number | null>(null);

  let byId = $derived(new Map(session.state.entries.map((e) => [e.id, e])));
  let byKey = $derived(indexByKey(session.state.entries));
  let flagged = $derived(
    session.duplicateReview.map((id) => byId.get(id)).filter((e): e is Entry => e !== undefined),
  );
  let shown = $derived(flagged.slice(0, limit));

  /** How many OTHER entries share this entry's name. */
  function othersWithSameName(entry: Entry): number {
    return (byKey.get(duplicateKey(entry.name))?.length ?? 1) - 1;
  }
</script>

{#if flagged.length > 0}
  <section class="review" aria-labelledby="dup-title">
    <h2 id="dup-title">{i18n.t.dupTitle(flagged.length)}</h2>
    <p class="help">{i18n.t.dupHelp}</p>

    <div class="bulk">
      <button onclick={() => session.keepAllDuplicates()}>{i18n.t.dupKeepAll}</button>
      <button class="danger" onclick={() => session.removeAllDuplicates()}>{i18n.t.dupRemoveAll}</button>
    </div>

    <ul>
      {#each shown as entry (entry.id)}
        <li>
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
            <span class="name">
              <strong>{entry.name}</strong>
              <small>{i18n.t.dupAlsoIn(othersWithSameName(entry))}</small>
            </span>
            <span class="actions">
              <button onclick={() => session.keepDuplicates([entry.id])}>{i18n.t.dupKeep}</button>
              <button onclick={() => (editingId = entry.id)}>{i18n.t.dupEdit}</button>
              <button class="danger" onclick={() => session.removeEntries([entry.id])}>
                {i18n.t.dupRemove}
              </button>
            </span>
          {/if}
        </li>
      {/each}
    </ul>

    {#if flagged.length > limit}
      <button onclick={() => (limit += PAGE)}>
        {i18n.t.showMore(Math.min(PAGE, flagged.length - limit))}
      </button>
    {/if}
  </section>
{/if}

<style>
  .review {
    background: var(--surface-warn);
    border-radius: var(--radius);
    padding: 0.75rem 1rem;
  }
  h2 {
    margin-top: 0;
  }
  .help {
    font-size: 0.9rem;
  }
  .bulk {
    display: flex;
    gap: 0.5rem;
    flex-wrap: wrap;
    margin-bottom: 0.75rem;
  }
  ul {
    list-style: none;
    padding: 0;
    margin: 0 0 0.5rem;
  }
  li {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 0.5rem;
    padding: 0.4rem 0;
    border-top: 1px solid var(--border);
  }
  .name {
    display: flex;
    flex-direction: column;
  }
  small {
    color: var(--muted);
  }
  .actions {
    display: flex;
    gap: 0.35rem;
  }
</style>
