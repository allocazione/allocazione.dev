<script lang="ts">
  import type { Snippet } from "svelte";

  let { href, children }: { href: string; children: Snippet } = $props();
</script>

<a
  {href}
  class="inline-flex items-center justify-center px-6 py-3 border border-white/10 text-xs sm:text-sm text-gray-300 hover:text-white rounded bg-white/1 hover:bg-white/5 hover:border-white/20 transition-[color,background-color,border-color,box-shadow] duration-300 tracking-widest lowercase shadow-[0_0_15px_rgba(255,255,255,0)] hover:shadow-[0_0_15px_rgba(255,255,255,0.03)] group"
>
  {@render children()}
</a>
