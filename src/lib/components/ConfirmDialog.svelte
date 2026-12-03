<!--
  A modal "are you sure?" dialog using the native <dialog> element, which gives
  us focus trapping, Esc-to-close and a backdrop for free.

  SVELTE LESSON: `$props()` declares the component's inputs (like a React
  function's props). `bind:open` lets the parent control visibility two-way.
  `$effect` runs after render whenever something it reads changes; here, `open`.
-->
<script lang="ts">
  import { i18n } from '../i18n/i18n.svelte';

  let {
    open = $bindable(false),
    message,
    confirmLabel,
    onconfirm,
  }: {
    open?: boolean;
    message: string;
    confirmLabel: string;
    onconfirm: () => void;
  } = $props();

  let dialog: HTMLDialogElement;

  $effect(() => {
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  });
</script>

<dialog bind:this={dialog} onclose={() => (open = false)}>
  <p>{message}</p>
  <div class="actions">
    <button onclick={() => (open = false)}>{i18n.t.cancel}</button>
    <button
      class="danger"
      onclick={() => {
        onconfirm();
        open = false;
      }}>{confirmLabel}</button
    >
  </div>
</dialog>

<style>
  dialog {
    border: none;
    border-radius: var(--radius);
    padding: 1.5rem;
    max-width: min(28rem, 90vw);
  }
  dialog::backdrop {
    background: rgb(0 0 0 / 0.4);
  }
  .actions {
    display: flex;
    gap: 0.5rem;
    justify-content: flex-end;
  }
</style>
