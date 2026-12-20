<script lang="ts">
  import { t } from "svelte-i18n";

  import { siteConfig } from "#lib/config.ts";
  import ProjectCard from "#lib/features/projects/ProjectCard.svelte";
  import { tooltip } from "#lib/features/projects/tooltip.ts";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();

  const projects = $derived(data.projects);
  const stats = $derived(data.stats);
</script>

<div class="w-full pt-12 pb-24">
  <div class="mb-16 animate-fade-in">
    <h1 class="font-space-mono text-accent text-2xl lowercase tracking-widest mb-4">
      {$t("projects.header")}
    </h1>
    <p class="text-gray-400 font-light text-sm max-w-xl leading-loose lowercase">
      {$t("projects.description")}
    </p>
  </div>

  {#if stats && stats.topLanguages.length > 0}
    <div class="mb-16 relative z-10 w-full animate-fade-in">
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-sm font-space-mono text-gray-300 lowercase tracking-widest">
          {$t("projects.language_breakdown")}
        </h2>
        <div class="flex items-center gap-2 opacity-60">
          <span class="w-1.5 h-1.5 rounded-full bg-accent animate-pulse"></span>
          <span class="text-[10px] text-gray-500 font-space-mono tracking-widest lowercase">
            {$t("projects.analyzed_repos", {
              values: { count: stats.totalRepos },
            })}
          </span>
        </div>
      </div>

      <div class="relative z-60 w-full h-1.5 rounded-full overflow-hidden flex mb-6 bg-[#252525]">
        {#each stats.topLanguages as language, index (language.name)}
          <div
            style:width={language.percent + "%"}
            style:background-color={language.color}
            style:animation-delay={index * 100 + "ms"}
            class="h-full hover:brightness-125 transition-[filter] duration-300 cursor-default animate-stretch whitespace-nowrap"
            use:tooltip={`${language.name} - ${language.displayPercent}%`}
          ></div>
        {/each}
      </div>

      <div class="flex flex-wrap gap-x-6 gap-y-2">
        {#each stats.topLanguages as language (language.name)}
          <div class="flex items-center gap-2 group cursor-default">
            <span
              class="w-2 h-2 rounded-full shadow-[0_0_8px_rgba(0,0,0,0.5)] group-hover:scale-110 transition-transform duration-300"
              style:background-color={language.color}
            ></span>
            <span
              class="text-xs text-gray-500 font-space-mono group-hover:text-gray-300 transition-colors duration-300"
            >
              {language.name}
              <span class="text-gray-600 ml-1">({language.count})</span><span class="sr-only">
                , {language.displayPercent}%
              </span>
            </span>
          </div>
        {/each}
      </div>
    </div>
  {/if}

  <div
    class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 animate-page-in relative z-10"
  >
    {#if projects.length === 0}
      <div
        class="md:col-span-3 bg-[#0f0f0f]/80 backdrop-blur-xl border border-[#252525] rounded-4xl p-12 text-center shadow-2xl"
      >
        <p class="text-gray-500 font-space-mono text-sm tracking-widest lowercase">
          {$t("projects.github_error")}
        </p>
      </div>
    {:else}
      {#each projects as project (project.link)}
        <div
          class="bg-[#0f0f0f]/80 backdrop-blur-xl border border-[#252525] rounded-4xl overflow-hidden shadow-2xl h-full flex flex-col group relative transition-shadow duration-500 hover:shadow-[0_0_15px_rgba(var(--accent-rgb),0.03)]"
        >
          <ProjectCard
            title={project.title}
            description={project.link === siteConfig.repository
              ? $t("projects.own_website")
              : project.description}
            link={project.link}
            tags={project.tags}
            updatedAt={project.pushedAt}
          />
        </div>
      {/each}
    {/if}
  </div>
</div>

<style>
  @keyframes slideInFade {
    from {
      opacity: 0;
      transform: translateX(-15px);
    }

    to {
      opacity: 1;
      transform: translateX(0);
    }
  }

  .animate-stretch {
    animation: slideInFade 0.6s cubic-bezier(0.2, 0.8, 0.2, 1) backwards;
  }
</style>
