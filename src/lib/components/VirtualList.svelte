<!--
  Renders only the rows currently visible in a scrolling box, so a list of
  50,000 names costs about as much as a list of 20.

  How: the inner div is as tall as ALL rows would be (so the scrollbar is
  right), but only rows from `start` to `end` exist in the DOM, positioned
  with a top offset.

  SVELTE LESSON:
  - `generics="T"` makes the component generic, like a TypeScript generic function.
  - `Snippet` is Svelte 5's version of React's render props / children:
    the parent passes markup, and we render it with {@render row(item, index)}.
  - `bind:clientHeight` keeps a variable in sync with the element's size.
    (Scroll position has no element binding, so we use the onscroll event.)
-->
<script lang="ts" generics="T">
  import type { Snippet } from 'svelte';

  let {
    items,
    rowHeight,
    height,
    key,
    row,
  }: {
    items: readonly T[];
    /** Every row must be exactly this many pixels tall. */
    rowHeight: number;
    /** Height of the scrolling box, any CSS length. */
    height: string;
    key: (item: T) => string | number;
    row: Snippet<[T, number]>;
  } = $props();

  let scrollTop = $state(0);
  let viewportHeight = $state(0);
  const OVERSCAN = 5; // extra rows above/below so fast scrolling doesn't show gaps

  let start = $derived(Math.max(0, Math.floor(scrollTop / rowHeight) - OVERSCAN));
  let end = $derived(
    Math.min(items.length, Math.ceil((scrollTop + viewportHeight) / rowHeight) + OVERSCAN),
  );
  let visible = $derived(items.slice(start, end));
</script>

<div
  class="viewport"
  style:height
  bind:clientHeight={viewportHeight}
  onscroll={(e) => (scrollTop = e.currentTarget.scrollTop)}
>
  <div class="spacer" style:height="{items.length * rowHeight}px">
    <ul style:transform="translateY({start * rowHeight}px)">
      {#each visible as item, i (key(item))}
        <li style:height="{rowHeight}px">{@render row(item, start + i)}</li>
      {/each}
    </ul>
  </div>
</div>

<style>
  .viewport {
    overflow-y: auto;
    border: 1px solid var(--border);
    border-radius: var(--radius);
    contain: strict;
  }
  .spacer {
    position: relative;
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
    position: absolute;
    inset: 0 0 auto 0;
  }
  li {
    display: flex;
    align-items: center;
    overflow: hidden;
  }
</style>
