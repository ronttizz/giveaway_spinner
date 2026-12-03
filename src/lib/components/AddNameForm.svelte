<!--
  Add one name. If the name is already in the list, warn and let the user
  either add it anyway or change it.
-->
<script lang="ts">
  import { findMatches, normalizeName } from '../core/names';
  import { i18n } from '../i18n/i18n.svelte';
  import { session } from '../stores/session.svelte';

  let name = $state('');
  /** The name we warned about, or null when there's no warning showing. */
  let duplicateOf = $state<string | null>(null);
  let input: HTMLInputElement;

  function submit(e: SubmitEvent) {
    e.preventDefault();
    const clean = normalizeName(name);
    if (!clean) return;
    if (findMatches(session.state.entries, clean).length > 0) {
      duplicateOf = clean;
      return;
    }
    add(clean);
  }

  function add(clean: string) {
    session.addNames([clean]);
    name = '';
    duplicateOf = null;
    input.focus();
  }

  function changeName() {
    duplicateOf = null;
    input.focus();
    input.select();
  }
</script>

<section aria-labelledby="add-title">
  <h2 id="add-title">{i18n.t.addNameTitle}</h2>
  <form onsubmit={submit}>
    <label class="visually-hidden" for="new-name">{i18n.t.addNameLabel}</label>
    <input
      id="new-name"
      bind:this={input}
      bind:value={name}
      oninput={() => (duplicateOf = null)}
      autocomplete="off"
      placeholder={i18n.t.addNameLabel}
    />
    <button type="submit" class="primary" disabled={!name.trim() || duplicateOf !== null}>
      {i18n.t.addNameButton}
    </button>
  </form>

  {#if duplicateOf}
    <div class="warning" role="alert">
      <p>{i18n.t.duplicateWarning(duplicateOf)}</p>
      <button onclick={() => add(duplicateOf!)}>{i18n.t.addAnyway}</button>
      <button onclick={changeName}>{i18n.t.changeName}</button>
    </div>
  {/if}
</section>

<style>
  form {
    display: flex;
    gap: 0.5rem;
  }
  input {
    flex: 1;
    min-width: 0;
  }
  .warning {
    margin-top: 0.5rem;
    padding: 0.6rem 0.8rem;
    background: var(--surface-warn);
    border-radius: var(--radius);
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    align-items: center;
  }
  .warning p {
    margin: 0;
    flex-basis: 100%;
  }
</style>
