<!--
  Turns validation problems into readable messages. Shared by the add form,
  the rename editor and the CSV import so they all say the same thing.
-->
<script lang="ts">
  import { displayChar, type NameProblem } from '../core/validation';
  import { i18n } from '../i18n/i18n.svelte';

  let { problems, id }: { problems: NameProblem[]; id?: string } = $props();

  function message(p: NameProblem): string {
    switch (p.kind) {
      case 'invalidChars':
        return i18n.t.problemInvalidChars(p.chars.map(displayChar).join('  '));
      case 'tooLong':
        return i18n.t.problemTooLong(p.length, p.max);
      case 'noLetterOrDigit':
        return i18n.t.problemNoLetterOrDigit;
      case 'empty':
        return '';
    }
  }

  let messages = $derived(problems.map(message).filter(Boolean));
</script>

{#if messages.length > 0}
  <span class="problems" {id}>
    {#each messages as m (m)}<span>{m}</span>{/each}
  </span>
{/if}

<style>
  .problems {
    display: flex;
    flex-direction: column;
    color: var(--danger);
    font-size: 0.9rem;
  }
</style>
