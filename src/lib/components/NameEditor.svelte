<!--
  Inline editor for renaming an entry. Warns if the new name is already in the
  list and asks for a second click to save anyway. Used by the participant list
  and the duplicate review, so both behave the same.
-->
<script lang="ts">
  import { findMatches, normalizeName } from '../core/names';
  import { validateName } from '../core/validation';
  import NameProblems from './NameProblems.svelte';
  import { i18n } from '../i18n/i18n.svelte';
  import { session } from '../stores/session.svelte';
  import { MAX_NAME_LENGTH } from '../config';

  let {
    entryId,
    initial,
    onsave,
    oncancel,
  }: {
    entryId: number;
    initial: string;
    onsave: (name: string) => void;
    oncancel: () => void;
  } = $props();

  // We only want the initial value, not to follow later changes of `initial`.
  // svelte-ignore state_referenced_locally
  let value = $state(initial);
  let warnedFor = $state<string | null>(null);
  let input: HTMLInputElement;
  let problems = $derived(validateName(value));

  $effect(() => {
    input.focus();
    input.select();
  });

  function save(e: SubmitEvent) {
    e.preventDefault();
    const name = normalizeName(value);
    if (!name || problems.length > 0) return;
    const others = findMatches(session.state.entries, name).filter((m) => m.id !== entryId);
    if (others.length > 0 && warnedFor !== name) {
      warnedFor = name; // first click: warn
      return;
    }
    onsave(name); // second click (or no duplicate): save
  }
</script>

<form class="editor" onsubmit={save}>
  <input
    bind:this={input}
    bind:value
    oninput={() => (warnedFor = null)}
    onkeydown={(e) => e.key === 'Escape' && oncancel()}
    aria-label={i18n.t.addNameLabel}
    aria-invalid={problems.length > 0}
    title={i18n.t.nameRules(MAX_NAME_LENGTH)}
  />
  <button type="submit" disabled={problems.length > 0}>{warnedFor ? i18n.t.saveAnyway : i18n.t.save}</button>
  <button type="button" onclick={oncancel}>{i18n.t.cancel}</button>
  {#if warnedFor}
    <span class="warn" role="alert">{i18n.t.duplicateWarning(warnedFor)}</span>
  {/if}
  <NameProblems problems={problems.filter((p) => p.kind !== 'empty')} />
</form>

<style>
  .editor {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
    align-items: center;
    width: 100%;
  }
  input {
    flex: 1 1 10rem;
    min-width: 0;
  }
  input[aria-invalid='true'] {
    border-color: var(--danger);
  }
  .warn {
    color: var(--warn-text);
    font-size: 0.85rem;
  }
</style>
