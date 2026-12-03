<!--
  The "show" screen: the wheel on the left, controls and winners on the right.
  On narrow portrait screens the controls move below the wheel.

  The winner is drawn (securely, and saved) the moment the button is pressed.
  The wheel then only animates to that result. A refresh mid-spin shows the
  same winner; it can't be re-rolled.

  NOTE: the winner flow here is a prototype; Phase 5 finalizes it.
-->
<script lang="ts">
  import { MIN_PARTICIPANTS } from '../core/session';
  import type { AfterDrawChoice } from '../core/types';
  import { i18n } from '../i18n/i18n.svelte';
  import { session } from '../stores/session.svelte';
  import { onMount } from 'svelte';
  import Wheel from './Wheel.svelte';

  let { ongotoparticipants, onfinish }: { ongotoparticipants: () => void; onfinish: () => void } =
    $props();

  let wheel: Wheel;
  let spinning = $state(false);
  let resultBox: HTMLDivElement;

  let pending = $derived(session.state.pendingWinner);
  let showWinner = $derived(pending !== null && !spinning);

  // After a refresh with an undecided winner, show them under the pointer.
  // onMount runs once, after the component is on the page (like React's
  // useEffect with an empty dependency array).
  onMount(() => {
    const p = session.state.pendingWinner;
    if (!p) return;
    const index = session.state.entries.findIndex((e) => e.id === p.entryId);
    if (index >= 0) wheel.showAt(index, true);
  });

  async function spin() {
    if (!session.canDraw || spinning) return;
    const { winnerIndex } = session.draw(); // decided and saved here
    spinning = true;
    await wheel.spinTo(winnerIndex);
    spinning = false;
    // Move keyboard focus to the result (not to a button, so a stray key press
    // can't accidentally start the next round). Screen readers read it out.
    resultBox.focus();
  }

  /**
   * Space = Draw, for presenters using a keyboard or clicker.
   * Ignored while typing, when a button/link has focus (Space already presses
   * it), in dialogs, while spinning, and while a winner is waiting.
   */
  function onKeydown(e: KeyboardEvent) {
    if (e.key !== ' ' || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('input, textarea, select, button, a, summary, dialog, [contenteditable]')) return;
    if (!session.canDraw || spinning) return;
    e.preventDefault(); // don't scroll the page
    void spin();
  }

  function finish() {
    session.finish(); // records the last winner, keeping them in the list
    wheel.clearHighlight();
    onfinish();
  }

  function next(choice: AfterDrawChoice) {
    session.resolveWinner(choice);
    wheel.clearHighlight();
    if (session.canDraw) void spin();
  }
</script>

<!-- SVELTE LESSON: <svelte:window> attaches event listeners to the window and
     removes them automatically when this component is removed. -->
<svelte:window onkeydown={onKeydown} />

<main class="stage">
  <div class="wheel-area">
    <Wheel bind:this={wheel} entries={session.state.entries} label={i18n.t.wheelLabel(session.participantCount)} />
  </div>

  <div class="panel">
    <div class="result" aria-live="assertive" tabindex="-1" bind:this={resultBox}>
      {#if showWinner && pending}
        <p class="winner-label">{i18n.t.winnerLabel(pending.round)}</p>
        <p class="winner-name">{pending.name}</p>
      {:else if spinning}
        <p class="winner-label">{i18n.t.spinning}</p>
      {/if}
    </div>

    {#if showWinner}
      <div class="stack">
        <button class="primary" onclick={() => next('keep')}>{i18n.t.keepWinner}</button>
        <button class="primary" onclick={() => next('remove')}>{i18n.t.removeWinner}</button>
        <button onclick={finish}>{i18n.t.finish}</button>
      </div>
    {:else}
      <button
        class="primary big"
        onclick={spin}
        disabled={!session.canDraw || spinning}
        aria-keyshortcuts="Space">{i18n.t.drawButton}</button
      >
      {#if session.canDraw && !spinning}
        <p class="shortcut-hint">{i18n.t.drawShortcutHint}</p>
      {/if}
      {#if !spinning && session.participantCount < MIN_PARTICIPANTS}
        <p class="hint">{i18n.t.minParticipants(MIN_PARTICIPANTS)}</p>
        <button onclick={ongotoparticipants}>{i18n.t.goToParticipants}</button>
      {:else if !spinning && session.duplicateReview.length > 0}
        <p class="hint">{i18n.t.dupTitle(session.duplicateReview.length)}</p>
        <button onclick={ongotoparticipants}>{i18n.t.viewParticipants}</button>
      {/if}
      {#if !spinning && session.state.winners.length > 0}
        <button onclick={finish}>{i18n.t.finish}</button>
      {/if}
    {/if}

    {#if session.state.winners.length > 0}
      <section class="winners" aria-labelledby="winners-title">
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

    <p class="privacy">{i18n.t.privacyShort}</p>
  </div>
</main>

<style>
  .stage {
    flex: 1;
    min-height: 0;
    display: grid;
    grid-template-columns: minmax(0, 3fr) minmax(17rem, 2fr);
  }
  .wheel-area {
    min-height: 0;
    min-width: 0;
  }
  .panel {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 1rem;
    padding: 1.5rem clamp(1rem, 3vw, 2.5rem);
    overflow-y: auto;
    text-align: center;
  }
  /* Phone portrait: wheel on top (still hub-left), controls below. */
  @media (max-width: 700px) and (orientation: portrait) {
    .stage {
      grid-template-columns: 1fr;
      /* Wheel takes whatever the controls leave over. */
      grid-template-rows: minmax(0, 1fr) auto;
    }
    .panel {
      justify-content: flex-start;
      gap: 0.6rem;
      padding: 0.75rem 1rem 1rem;
      max-height: 48dvh;
    }
    .winner-name {
      font-size: 1.75rem;
    }
    .big {
      padding: 0.75rem 1.5rem;
    }
  }
  .result {
    min-height: 1.5rem;
    border-radius: var(--radius);
  }
  .result:focus {
    outline: none; /* focus is only moved here programmatically */
  }
  .shortcut-hint {
    margin: 0;
    font-size: 0.85rem;
    color: var(--muted);
  }
  /* Touch screens have no Space bar: hide the tip there. */
  @media (hover: none) {
    .shortcut-hint {
      display: none;
    }
  }
  .winner-label {
    margin: 0;
    color: var(--muted);
    font-size: 1.1rem;
  }
  .winner-name {
    margin: 0.25rem 0 0;
    font-size: clamp(2rem, 4.5vw, 3.5rem);
    font-weight: 800;
    line-height: 1.1;
    overflow-wrap: anywhere;
  }
  .stack {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }
  .big {
    font-size: clamp(1.3rem, 2.5vw, 1.8rem);
    padding: 0.9rem 2rem;
  }
  .hint {
    color: var(--muted);
    margin: 0;
  }
  .winners {
    text-align: left;
  }
  .winners ol {
    margin: 0;
    padding-left: 1.5rem;
  }
  small {
    color: var(--muted);
  }
  .privacy {
    font-size: 0.8rem;
    color: var(--muted);
    margin: 0;
  }
</style>
