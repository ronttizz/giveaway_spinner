<!--
  Small banner at the bottom of the screen for "new version available" and
  the one-time "ready to work offline" notice.
-->
<script lang="ts">
  import { i18n } from '../i18n/i18n.svelte';
  import { pwa } from '../stores/pwa.svelte';
</script>

{#if pwa.needRefresh || pwa.offlineReady}
  <div class="banner" role="status">
    {#if pwa.needRefresh}
      <p>{i18n.t.updateAvailable}</p>
      <div class="actions">
        <button class="primary" onclick={() => pwa.update()}>{i18n.t.updateNow}</button>
        <button onclick={() => pwa.dismiss()}>{i18n.t.updateLater}</button>
      </div>
    {:else}
      <p>✓ {i18n.t.offlineReady}</p>
      <div class="actions">
        <button onclick={() => pwa.dismiss()}>{i18n.t.ok}</button>
      </div>
    {/if}
  </div>
{/if}

<style>
  .banner {
    position: fixed;
    z-index: 10;
    left: 50%;
    bottom: calc(1rem + env(safe-area-inset-bottom));
    translate: -50% 0;
    width: min(32rem, calc(100vw - 2rem));
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem 1rem;
    padding: 0.75rem 1rem;
    background: var(--bg);
    color: var(--text);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    box-shadow: 0 6px 24px rgb(0 0 0 / 0.25);
  }
  p {
    margin: 0;
    flex: 1 1 14rem;
  }
  .actions {
    display: flex;
    gap: 0.5rem;
  }
</style>
