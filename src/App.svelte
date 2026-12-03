<!--
  Root layout with two views:
  - Participants: add names, import CSV, check duplicates, manage the list.
  - Draw: the wheel (left) and controls (right), for the audience.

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
  import DrawStage from './lib/components/DrawStage.svelte';
  import DuplicateReview from './lib/components/DuplicateReview.svelte';
  import LanguageSwitch from './lib/components/LanguageSwitch.svelte';
  import ParticipantList from './lib/components/ParticipantList.svelte';
  import PrivacyNote from './lib/components/PrivacyNote.svelte';
  import Results from './lib/components/Results.svelte';
  import UpdateBanner from './lib/components/UpdateBanner.svelte';
  import { i18n } from './lib/i18n/i18n.svelte';
  import { session } from './lib/stores/session.svelte';

  type View = 'participants' | 'draw' | 'results';
  // Open straight to the wheel when the list is ready (e.g. reopening at the event).
  let view = $state<View>(session.canDraw || session.state.pendingWinner ? 'draw' : 'participants');
  let confirmReset = $state(false);

  $effect(() => {
    document.title = i18n.t.appTitle;
  });
</script>

<div class="app" class:stage-mode={view === 'draw'}>
  <header>
    <h1>{i18n.t.appTitle}</h1>
    <nav class="views" aria-label={i18n.t.views}>
      <button aria-pressed={view === 'participants'} onclick={() => (view = 'participants')}>
        {i18n.t.viewParticipants} ({session.participantCount})
      </button>
      <button aria-pressed={view === 'draw'} onclick={() => (view = 'draw')}>{i18n.t.viewDraw}</button>
    </nav>
    <LanguageSwitch />
  </header>

  {#if view === 'draw'}
    <DrawStage ongotoparticipants={() => (view = 'participants')} onfinish={() => (view = 'results')} />
  {:else if view === 'results'}
    <Results onbacktodraw={() => (view = 'draw')} onstartover={() => (confirmReset = true)} />
  {:else}
    <main>
      <div class="column">
        <AddNameForm />
        <CsvImport />
        <DuplicateReview />
      </div>
      <div class="column">
        <ParticipantList />
        <button class="danger reset" onclick={() => (confirmReset = true)}>{i18n.t.resetAll}</button>
      </div>
    </main>
    <footer>
      <PrivacyNote />
    </footer>
  {/if}
</div>

<UpdateBanner />

<ConfirmDialog
  bind:open={confirmReset}
  message={i18n.t.resetAllConfirm}
  confirmLabel={i18n.t.confirmReset}
  onconfirm={() => {
    session.reset();
    view = 'participants';
  }}
/>

<style>
  /* Full screen height minus any notch / home-indicator padding (see app.css). */
  .app {
    --screen-h: calc(100dvh - env(safe-area-inset-top) - env(safe-area-inset-bottom));
    min-height: var(--screen-h);
    display: flex;
    flex-direction: column;
  }
  /* The draw view fills exactly one screen, no page scrolling. */
  .app.stage-mode {
    height: var(--screen-h);
  }
  header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.75rem 1rem;
    flex-wrap: wrap;
    padding: 0.75rem clamp(1rem, 3vw, 2rem);
    border-bottom: 1px solid var(--border);
  }
  h1 {
    margin: 0;
    font-size: 1.35rem;
    margin-right: auto;
  }
  .views {
    display: inline-flex;
    gap: 0.25rem;
  }
  .views button[aria-pressed='true'] {
    background: var(--accent);
    border-color: var(--accent);
    color: var(--accent-text);
  }
  /* Phones: compact header so the wheel gets the space. */
  @media (max-width: 700px) {
    header {
      padding: 0.5rem 0.75rem;
      gap: 0.5rem;
    }
    h1 {
      font-size: 1.05rem;
      flex-basis: 100%;
    }
    header :global(button) {
      padding: 0.3rem 0.65rem;
      font-size: 0.9rem;
    }
  }
  main {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 22rem), 1fr));
    gap: 2rem;
    padding: 1rem clamp(1rem, 3vw, 2rem);
    max-width: 72rem;
    width: 100%;
    margin: 0 auto;
  }
  .column {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    min-width: 0;
  }
  .reset {
    align-self: flex-start;
  }
  footer {
    max-width: 72rem;
    width: 100%;
    margin: 0 auto;
    padding: 1rem clamp(1rem, 3vw, 2rem) 2rem;
  }
</style>
