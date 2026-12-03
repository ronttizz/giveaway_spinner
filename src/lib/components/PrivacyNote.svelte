<script lang="ts">
  import { i18n } from '../i18n/i18n.svelte';
</script>

<aside class="privacy" aria-labelledby="privacy-title">
  <h2 id="privacy-title">🔒 {i18n.t.privacyTitle}</h2>
  <p>{i18n.t.privacyBody}</p>
</aside>

<style>
  .privacy {
    background: var(--surface-ok);
    border-radius: var(--radius);
    padding: 0.75rem 1rem;
  }
  h2 {
    font-size: 1rem;
    margin: 0 0 0.25rem;
  }
  p {
    margin: 0;
    font-size: 0.9rem;
  }
</style>
