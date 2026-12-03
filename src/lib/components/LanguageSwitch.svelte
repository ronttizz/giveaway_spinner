<script lang="ts">
  import { i18n } from '../i18n/i18n.svelte';
  import type { Locale } from '../i18n/messages';

  const options: { locale: Locale; label: string }[] = [
    { locale: 'en', label: 'English' },
    { locale: 'fi', label: 'Suomi' },
  ];
</script>

<div class="switch" role="group" aria-label={i18n.t.language}>
  {#each options as opt (opt.locale)}
    <button
      lang={opt.locale}
      aria-pressed={i18n.locale === opt.locale}
      onclick={() => i18n.setLocale(opt.locale)}>{opt.label}</button
    >
  {/each}
</div>

<style>
  .switch {
    display: inline-flex;
    border: 1px solid var(--border);
    border-radius: 999px;
    overflow: hidden;
  }
  button {
    border: none;
    border-radius: 0;
    background: transparent;
    padding: 0.35rem 0.9rem;
  }
  button[aria-pressed='true'] {
    background: var(--accent);
    color: var(--accent-text);
  }
</style>
