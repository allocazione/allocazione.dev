<script lang="ts">
  import { asset } from "$app/paths";
  import { t } from "svelte-i18n";

  import { siteConfig } from "#lib/config.ts";
  import Clock from "#lib/features/clock/Clock.svelte";
  import StatsFM from "#lib/features/playback/StatsFM.svelte";

  const { name, profession, avatar } = siteConfig;

  const greetingParts = $derived(
    $t("home.greeting", { values: { name: "{name}" } }).split("{name}"),
  );
</script>

{#snippet highlightedBio(paragraph: string)}
  {#each paragraph.split(/\[\[([\s\S]*?)\]\]/) as part, index}
    {#if index % 2}<span class="text-gray-200">{part}</span>{:else}{part}{/if}
  {/each}
{/snippet}

<div
  class="home-page grid grid-cols-1 md:grid-cols-[1.5fr_1fr_1fr_1fr] gap-4 md:gap-6 w-full animate-page-in relative z-10"
>
  <div
    class="md:col-span-1 md:row-span-2 self-center bg-[#0f0f0f]/80 backdrop-blur-xl border border-[#252525] rounded-4xl p-8 flex flex-col justify-center relative group overflow-hidden shadow-2xl transition-shadow duration-500 hover:shadow-[0_0_15px_rgba(var(--accent-rgb),0.03)]"
  >
    <div
      aria-hidden="true"
      class="absolute -top-24 -left-24 w-48 h-48 bg-accent/10 rounded-full blur-[80px] pointer-events-none opacity-50"
    ></div>

    <div class="relative z-10 pt-4">
      <img
        src={asset(avatar)}
        alt={name}
        width="128"
        height="128"
        fetchpriority="high"
        class="w-32 h-32 mb-8 rounded-2xl object-cover border border-[#252525] shadow-lg group-hover:border-accent/30 transition-colors duration-500"
      />
      <h1
        class="text-3xl mt-2 text-white/30 mb-0.5 lowercase leading-tight"
        style="letter-spacing: -0.02em;"
      >
        {#each greetingParts as part, index}{#if index > 0}<span
              class="font-bold text-accent"
              style="text-shadow: 0 0 20px rgba(var(--accent-rgb), 0.7), 0 0 40px rgba(var(--accent-rgb), 0.3);"
            >
              {name}
            </span>{/if}{part}{/each}
      </h1>
      <p class="text-[13px] text-gray-500/70 mb-4 lowercase font-light italic">
        {$t("home.short_for")}
      </p>
      <p class="text-[15px] text-gray-500 mb-2 lowercase tracking-[0.2em] font-light">
        {profession.toLowerCase()}
      </p>
    </div>
  </div>

  <div
    id="about"
    class="md:col-span-3 bg-[#0f0f0f]/80 backdrop-blur-xl border border-[#252525] rounded-4xl p-8 flex flex-col justify-center relative group overflow-hidden shadow-2xl transition-shadow duration-500 hover:shadow-[0_0_15px_rgba(var(--accent-rgb),0.03)]"
  >
    <div
      aria-hidden="true"
      class="absolute -bottom-24 -right-24 w-64 h-64 bg-white/2 rounded-full blur-[80px] pointer-events-none opacity-50"
    ></div>

    <div class="relative z-10 w-full flex flex-col items-end text-right">
      <div class="flex items-center gap-4 mb-6 justify-end">
        <h2 class="text-accent text-xs tracking-[0.2em] font-light lowercase">
          {$t("home.who_am_i")}
        </h2>
      </div>

      <div class="text-gray-400 text-sm leading-loose font-light space-y-4 max-w-xl">
        <p>{@render highlightedBio($t("home.about_p1"))}</p>
        <p class="pt-2">{@render highlightedBio($t("home.about_p2"))}</p>
      </div>
    </div>
  </div>

  <div
    id="music"
    class="md:col-span-2 bg-[#0f0f0f]/80 backdrop-blur-xl border border-[#252525] rounded-4xl p-8 mt-4 md:mt-0 flex flex-col justify-center relative group overflow-hidden shadow-2xl transition-shadow duration-500 hover:shadow-[0_0_15px_rgba(var(--accent-rgb),0.03)]"
  >
    <StatsFM />
  </div>

  <div
    id="clock"
    class="md:col-span-1 bg-[#0f0f0f]/80 backdrop-blur-xl border border-[#252525] rounded-4xl p-8 flex flex-col relative group overflow-hidden shadow-2xl transition-shadow duration-500 hover:shadow-[0_0_15px_rgba(var(--accent-rgb),0.03)]"
  >
    <Clock />
  </div>
</div>
