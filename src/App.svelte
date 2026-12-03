<!--
  Root layout. The left column manages participants (Phase 3, done).
  The right column holds a TEMPORARY draw panel until the wheel (Phase 4) and
  the winner flow (Phase 5) replace it.

  SVELTE LESSON, compared with React:
  - No JSX. Markup is plain HTML, logic goes in <script>, styles in <style>
    (styles are automatically scoped to this component).
  - `{#if}`, `{#each}` are template blocks instead of && and .map().
  - Components are imported and used like React components: <AddNameForm />.
-->
<script lang="ts">
  import AddNameForm from './lib/components/AddNameForm.svelte';
  import ConfirmDialog from './lib/components/ConfirmDialog.svelte';
  import CsvImport from './lib/components/CsvImport.svelte';
  import DuplicateReview from './lib/components/DuplicateReview.svelte';
  import LanguageSwitch from './lib/components/LanguageSwitch.svelte';
  import ParticipantList from './lib/components/ParticipantList.svelte';
  import PrivacyNote from './lib/components/PrivacyNote.svelte';
  import { MIN_PARTICIPANTS } from './lib/core/session';
  import { i18n } from './lib/i18n/i18n.svelte';
  import { session } from './lib/stores/session.svelte';

  let confirmReset = $state(false);

  // Keep the browser tab title in the current language.
  $effect(() => {
    document.title = i18n.t.appTitle;
  });
</script>

<header>
  <h1>{i18n.t.appTitle}</h1>
  <LanguageSwitch />
</header>

<main>
  <div class="column">
    <AddNameForm />
    <CsvImport />
    <DuplicateReview />
    <ParticipantList />
  </div>

  <div class="column">
    <!-- TEMPORARY: replaced by the wheel and winner flow in Phases 4–5 -->
    <section class="draw" aria-labelledby="draw-title">
      <h2 id="draw-title" class="visually-hidden">{i18n.t.drawButton}</h2>
      {#if session.state.pendingWinner}
        {@const w = session.state.pendingWinner}
        <p class="winner-label">{i18n.t.winnerLabel(w.round)}</p>
        <p class="winner-name" aria-live="assertive">{w.name}</p>
        <div class="stack">
          <button class="primary" onclick={() => session.resolveWinner('keep')}>{i18n.t.keepWinner}</button>
          <button class="primary" onclick={() => session.resolveWinner('remove')}>{i18n.t.removeWinner}</button>
        </div>
      {:else}
        <button class="primary big" onclick={() => session.draw()} disabled={!session.canDraw}>
          {i18n.t.drawButton}
        </button>
        {#if session.participantCount < MIN_PARTICIPANTS}
          <p class="hint">{i18n.t.minParticipants(MIN_PARTICIPANTS)}</p>
        {:else if session.duplicateReview.length > 0}
          <p class="hint">{i18n.t.dupTitle(session.duplicateReview.length)}</p>
        {/if}
      {/if}
    </section>

    {#if session.state.winners.length > 0}
      <section aria-labelledby="winners-title">
        <h2 id="winners-title">{i18n.t.winnersTitle}</h2>
        <ol>
          {#each session.state.winners as w (w.round)}
            <li>
              <strong>{w.name}</strong>
              <small>({w.removedFromList ? i18n.t.removedFromList : i18n.t.keptInList})</small>
            </li>
          {/each}
        </ol>
      </section>
    {/if}

    <button class="danger" onclick={() => (confirmReset = true)}>{i18n.t.resetAll}</button>
  </div>
</main>

<footer>
  <PrivacyNote />
</footer>

<ConfirmDialog
  bind:open={confirmReset}
  message={i18n.t.resetAllConfirm}
  confirmLabel={i18n.t.confirmReset}
  onconfirm={() => session.reset()}
/>

<style>
  header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
    flex-wrap: wrap;
    padding: 1rem clamp(1rem, 3vw, 2rem);
    border-bottom: 1px solid var(--border);
  }
  h1 {
    margin: 0;
    font-size: 1.5rem;
  }
  main {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 22rem), 1fr));
    gap: 2rem;
    padding: 1rem clamp(1rem, 3vw, 2rem);
    max-width: 72rem;
    margin: 0 auto;
  }
  .column {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    min-width: 0;
  }
  .draw {
    text-align: center;
    padding: 2rem 1rem;
    border: 2px dashed var(--border);
    border-radius: var(--radius);
  }
  .big {
    font-size: 1.4rem;
    padding: 0.9rem 2rem;
  }
  .hint {
    color: var(--muted);
  }
  .winner-label {
    margin: 0;
    color: var(--muted);
  }
  .winner-name {
    font-size: clamp(1.8rem, 5vw, 3rem);
    font-weight: 700;
    margin: 0.25rem 0 1rem;
    overflow-wrap: anywhere;
  }
  .stack {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }
  footer {
    max-width: 72rem;
    margin: 0 auto;
    padding: 1rem clamp(1rem, 3vw, 2rem) 2rem;
  }
  small {
    color: var(--muted);
  }
</style>
