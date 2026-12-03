<!--
  The spinning wheel, drawn on a <canvas>.

  Layout (matches the sketch): the hub is off-screen to the LEFT, so only the
  right edge of a big wheel is visible. Names run along the slices toward the
  rim, and a pointer on the right marks the winning slice.

  Only the ~10–20 visible slices are drawn each frame, so 50,000 names cost the
  same as 20. See ../core/reel.ts for how names map to slices.

  SVELTE LESSON: the parent controls this component by calling its exported
  functions (`spinTo`, `showAt`) through `bind:this`. That is Svelte's version
  of React's useImperativeHandle. Drawing is imperative canvas code, so here we
  deliberately use plain variables, not $state: we redraw ourselves, and Svelte
  doesn't need to track them.
-->
<script lang="ts">
  import type { Entry } from '../core/types';
  import { easeOutQuart, IDLE_MAPPING, nameIndexAt, planSpin, type ReelMapping } from '../core/reel';
  import {
    LANDING_OFFSET_MAX,
    REDUCED_MOTION_SPIN_DURATION_MS,
    SPIN_DURATION_MS,
    SPIN_EXTRA_SLOTS,
    SPIN_MIN_SLOTS,
  } from '../config';

  let {
    entries,
    /** Text read by screen readers describing the wheel. */
    label,
  }: { entries: readonly Entry[]; label: string } = $props();

  // Slice colors, each with a text color that has at least 4.5:1 contrast
  // (WCAG AA): red 5.0, yellow 9.9, green 5.0, blue 5.8.
  const PALETTE = [
    { fill: '#d32f2f', text: '#ffffff' },
    { fill: '#f9b825', text: '#1a1a1a' },
    { fill: '#23803d', text: '#ffffff' },
    { fill: '#1565c0', text: '#ffffff' },
  ];
  const EMPTY_FILL = ['#c8c8cc', '#b4b4ba'];

  let container: HTMLDivElement;
  let canvas: HTMLCanvasElement;

  // Reel state (plain variables, see the lesson above).
  let position = 0;
  let mapping: ReelMapping = IDLE_MAPPING;
  let spinning = false;
  let highlight = false;

  // Geometry, recomputed on resize.
  let geo = { w: 0, h: 0, dpr: 1, cx: 0, cy: 0, r: 0, slotAngle: 0.1, font: 20, visibleHalf: 10, textMinR: 0 };
  const POINTER_SPACE = 40; // px reserved on the right for the pointer

  function layout() {
    const w = container.clientWidth;
    const h = container.clientHeight;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);

    const rimX = w - POINTER_SPACE;
    // Big enough that the hub is always off-screen to the left.
    const r = Math.max(h * 0.8, rimX * 1.08);
    // Slice height at the rim scales with the screen (bigger on projectors).
    const slotArc = Math.min(Math.max(h / 12, 36), 84);
    const slotAngle = slotArc / r;
    const font = Math.round(slotArc * 0.42);
    const visibleHalf = Math.ceil(Math.asin(Math.min(1, h / 2 / r)) / slotAngle) + 2;
    // Text closer to the hub than this would overlap neighbouring slices.
    const textMinR = Math.max(r - rimX + 12, (font * 1.15) / slotAngle);

    geo = { w, h, dpr, cx: rimX - r, cy: h / 2, r, slotAngle, font, visibleHalf, textMinR };
    labelCache.clear();
    draw();
  }

  // Truncating text needs measureText, which is slow-ish; cache results.
  const labelCache = new Map<string, string>();
  function fitLabel(ctx: CanvasRenderingContext2D, name: string, maxWidth: number): string {
    const cached = labelCache.get(name);
    if (cached !== undefined) return cached;
    let label = name;
    if (ctx.measureText(label).width > maxWidth) {
      let lo = 0;
      let hi = name.length;
      while (lo < hi) {
        const mid = Math.ceil((lo + hi) / 2);
        if (ctx.measureText(name.slice(0, mid) + '…').width <= maxWidth) lo = mid;
        else hi = mid - 1;
      }
      label = name.slice(0, lo).trimEnd() + '…';
    }
    if (labelCache.size > 2000) labelCache.clear();
    labelCache.set(name, label);
    return label;
  }

  function draw() {
    const ctx = canvas?.getContext('2d');
    if (!ctx || geo.w === 0) return;
    const { dpr, cx, cy, r, slotAngle, font, visibleHalf, textMinR } = geo;
    const count = entries.length;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, geo.w, geo.h);
    ctx.font = `600 ${font}px system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';

    const center = Math.round(position);
    const pad = 14;
    const maxTextWidth = r - pad - textMinR;

    for (let slot = center - visibleHalf; slot <= center + visibleHalf; slot++) {
      // Screen angle: 0 points right at the pointer. Higher slots sit above;
      // as `position` grows, slices move down (the wheel turns clockwise).
      const angle = -(slot - position) * slotAngle;
      const colorIndex = ((slot % PALETTE.length) + PALETTE.length) % PALETTE.length;
      const isWinner = highlight && slot === center;

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, angle - slotAngle / 2, angle + slotAngle / 2);
      ctx.closePath();
      ctx.fillStyle = count === 0 ? EMPTY_FILL[colorIndex % 2] : PALETTE[colorIndex].fill;
      ctx.fill();

      if (count > 0) {
        const name = entries[nameIndexAt(slot, count, mapping)]?.name ?? '';
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(angle);
        ctx.fillStyle = PALETTE[colorIndex].text;
        ctx.fillText(fitLabel(ctx, name, maxTextWidth), r - pad, 1);
        ctx.restore();
      }

      if (highlight && !isWinner) {
        // Dim the other slices so the winner stands out.
        ctx.fillStyle = 'rgb(0 0 0 / 0.45)';
        ctx.fill();
      }
    }

    if (highlight) {
      // Outline the winning slice.
      const angle = -(center - position) * slotAngle;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, angle - slotAngle / 2, angle + slotAngle / 2);
      ctx.closePath();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
    }

    // Rim.
    ctx.beginPath();
    ctx.arc(cx, cy, r, -Math.PI / 2, Math.PI / 2);
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgb(0 0 0 / 0.25)';
    ctx.stroke();
  }

  /**
   * Spin so the reel stops on entries[winnerIndex]. Resolves when it stops.
   * The winner has already been decided; this is only the show.
   */
  export function spinTo(winnerIndex: number): Promise<void> {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const visibleHalf = geo.visibleHalf + 2;
    // Cosmetic randomness only (how far it spins, where in the slice it stops).
    const minimum = 2 * visibleHalf + 6; // must be long enough to hide the reel switch-over
    const distance = reduced
      ? minimum
      : Math.max(minimum, SPIN_MIN_SLOTS + Math.floor(Math.random() * (SPIN_EXTRA_SLOTS + 1)));
    const plan = planSpin({
      position,
      mapping,
      count: entries.length,
      winnerIndex,
      distance,
      visibleHalf,
      landingOffset: (Math.random() * 2 - 1) * LANDING_OFFSET_MAX,
    });

    mapping = plan.spinMapping;
    highlight = false;
    spinning = true;
    const duration = reduced ? REDUCED_MOTION_SPIN_DURATION_MS : SPIN_DURATION_MS;
    const start = performance.now();

    return new Promise((resolve) => {
      function frame(now: number) {
        const t = (now - start) / duration;
        position = plan.from + (plan.to - plan.from) * easeOutQuart(t);
        draw();
        if (t < 1) {
          requestAnimationFrame(frame);
        } else {
          position = plan.to;
          mapping = plan.restMapping;
          spinning = false;
          highlight = true;
          draw();
          resolve();
        }
      }
      requestAnimationFrame(frame);
    });
  }

  /** Show a given entry under the pointer without spinning (e.g. after a refresh). */
  export function showAt(index: number, withHighlight: boolean) {
    position = index;
    mapping = IDLE_MAPPING;
    highlight = withHighlight;
    draw();
  }

  export function clearHighlight() {
    highlight = false;
    draw();
  }

  // Redraw on resize (rotating a phone, resizing a window, fullscreen).
  $effect(() => {
    const observer = new ResizeObserver(layout);
    observer.observe(container);
    return () => observer.disconnect();
  });

  // Redraw when the list changes (unless mid-spin, where frames redraw anyway).
  $effect(() => {
    void entries; // reading it makes this effect depend on it
    labelCache.clear();
    if (!spinning) draw();
  });
</script>

<div class="wheel" bind:this={container} role="img" aria-label={label}>
  <canvas bind:this={canvas} aria-hidden="true"></canvas>
  <div class="pointer" aria-hidden="true"><div class="arrow"></div></div>
</div>

<style>
  .wheel {
    position: relative;
    width: 100%;
    height: 100%;
    overflow: hidden;
  }
  canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  /* The shadow is on the wrapper because clip-path would cut it off. */
  .pointer {
    position: absolute;
    right: 4px;
    top: 50%;
    translate: 0 -50%;
    filter: drop-shadow(0 2px 3px rgb(0 0 0 / 0.4));
  }
  .arrow {
    width: 46px;
    height: 40px;
    background: var(--text);
    clip-path: polygon(0 50%, 100% 0, 78% 50%, 100% 100%);
  }
</style>
