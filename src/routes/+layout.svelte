<script lang="ts">
  import { onMount } from "svelte";
  import { onNavigate } from "$app/navigation";

  import "../styles/global.css";

  import { restoreLocale } from "#lib/locales/i18n.ts";
  import Nav from "#lib/components/navigation/Nav.svelte";
  import PageMetadata from "#lib/components/metadata/PageMetadata.svelte";
  import type { LayoutProps } from "./$types";

  let { children }: LayoutProps = $props();

  onMount(() => {
    restoreLocale();
  });

  onNavigate((navigation) => {
    if (!document.startViewTransition || matchMedia("(width < 768px)").matches) return;

    return new Promise((resolve) => {
      const transition = document.startViewTransition(async () => {
        resolve();
        await navigation.complete;
      });
      transition.updateCallbackDone.catch(resolve);
    });
  });
</script>

<PageMetadata />

<a
  href="#main-content"
  class="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-100 focus:bg-accent focus:text-white focus:px-4 focus:py-2 focus:rounded-lg focus:font-medium"
>
  Skip to main content
</a>

<div class="overlay" aria-hidden="true"></div>

<svg width="0" height="0" class="absolute pointer-events-none" aria-hidden="true">
  <filter id="ambilight" width="200%" height="200%" x="-50%" y="-50%">
    <feGaussianBlur in="SourceGraphic" stdDeviation="30" result="blur"></feGaussianBlur>
    <feColorMatrix in="blur" type="saturate" values="2" result="saturated"></feColorMatrix>
    <feComponentTransfer in="saturated">
      <feFuncA type="linear" slope="0.6"></feFuncA>
    </feComponentTransfer>
  </filter>
</svg>

<div class="min-h-screen flex flex-col items-center justify-between font-inter relative w-full">
  <div
    class="fixed top-0 inset-x-0 h-125 bg-linear-to-b from-white/2 to-transparent pointer-events-none z-0"
  ></div>

  <div class="relative z-60 w-full max-w-6xl mx-auto px-6 lg:px-8 flex flex-col min-h-screen">
    <Nav />

    <main
      id="main-content"
      tabindex="-1"
      class="grow flex flex-col justify-center py-20 relative w-full"
    >
      {@render children()}
    </main>
  </div>
</div>

<style>
  :global(h1),
  :global(h2),
  :global(h3) {
    font-family: "Space Mono", monospace;
  }
</style>
