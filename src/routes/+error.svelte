<script lang="ts">
  import { page } from "$app/state";
</script>

<svelte:head>
  <title>@seleneftw / {page.status === 404 ? "not found" : "error"}</title>
  <meta name="robots" content="noindex" />
</svelte:head>

<div lang="en" class="w-full min-h-[70vh] flex items-center justify-center">
  <div class="text-center">
    <p
      role="heading"
      aria-level="1"
      class="font-space-mono text-accent text-6xl font-light mb-4 tracking-widest"
    >
      {page.status}
    </p>
    <p class="text-gray-500 text-sm lowercase tracking-widest mb-8">
      {page.status === 404 ? "// page not found" : "// something went wrong"}
    </p>
    <a
      href="/"
      class="text-xs text-gray-400 hover:text-accent transition-colors duration-300 tracking-widest lowercase border border-white/10 px-5 py-2.5 rounded hover:border-white/20"
    >
      go home
    </a>
  </div>
</div>
