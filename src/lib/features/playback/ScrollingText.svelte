<script lang="ts">
  import type { Snippet } from "svelte";

  let {
    text = "",
    className = "",
    href,
    children,
  }: {
    text?: string;
    className?: string;
    href?: string;
    children?: Snippet;
  } = $props();

  let viewport = $state<HTMLDivElement>();
  let label = $state<HTMLSpanElement>();
  let separator = $state<HTMLSpanElement>();

  let overflowing = $state(false);
  let loopDistance = $state(0);

  $effect(() => {
    const viewportElement = viewport;
    const labelElement = label;
    const separatorElement = separator;

    if (!viewportElement || !labelElement) return;

    const measureOverflow = () => {
      const labelWidth = labelElement.getBoundingClientRect().width;

      overflowing = labelWidth > viewportElement.clientWidth;
      loopDistance = labelWidth + (separatorElement?.getBoundingClientRect().width ?? 0);
    };

    const observer = new ResizeObserver(measureOverflow);
    observer.observe(viewportElement);
    observer.observe(labelElement);
    if (separatorElement) observer.observe(separatorElement);
    measureOverflow();

    return () => observer.disconnect();
  });
</script>

{#snippet scrollingLabel()}
  {#if children}
    {@render children()}
  {:else if href}
    <a
      {href}
      target="_blank"
      rel="noopener noreferrer"
      class="relative inline-block hover:before:scale-x-100 before:content-[''] before:absolute before:w-full before:h-px before:bottom-0 before:left-0 before:bg-accent before:scale-x-0 before:origin-bottom-right hover:before:origin-bottom-left before:transition-transform before:duration-300 md:inline"
    >
      {text}
    </a>
  {:else}
    <span>{text}</span>
  {/if}
{/snippet}

<div
  bind:this={viewport}
  class="relative w-full overflow-hidden {className}"
  class:scrolling={overflowing}
  style:--loop-distance={loopDistance + "px"}
  style:--loop-duration={loopDistance / 30 + "s"}
>
  <div class="scroll-track inline-block whitespace-nowrap">
    <span bind:this={label} class="inline-block">
      {@render scrollingLabel()}
    </span>{#if overflowing}<span
        class="inline-block px-2 text-center"
        bind:this={separator}
        aria-hidden="true"
      >
        ・
      </span><span class="scroll-copy" inert aria-hidden="true">
        {@render scrollingLabel()}
      </span>{/if}
  </div>
</div>

<style>
  .scrolling {
    --mask-edge: calc(8px + 4%);
    mask-image: linear-gradient(
      to right,
      transparent,
      black var(--mask-edge),
      black calc(100% - var(--mask-edge)),
      transparent
    );
  }

  .scrolling .scroll-track {
    animation: scroll-text var(--loop-duration) linear infinite;
  }

  .scrolling:focus-within {
    mask-image: none;
  }

  .scroll-track:focus-within {
    animation: none;
    white-space: normal;
    overflow-wrap: anywhere;
  }

  .scroll-track:focus-within > [aria-hidden="true"] {
    display: none;
  }

  @keyframes scroll-text {
    to {
      transform: translateX(calc(-1 * var(--loop-distance)));
    }
  }
</style>
