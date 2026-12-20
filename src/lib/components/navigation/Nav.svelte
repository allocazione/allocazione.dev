<script lang="ts">
  import { asset } from "$app/paths";
  import { page } from "$app/state";
  import { onMount } from "svelte";
  import { fly } from "svelte/transition";
  import { locale, t } from "svelte-i18n";

  import { sitePages } from "#lib/config.ts";
  import { selectLocale } from "#lib/locales/i18n.ts";
  import { slideHighlight, type HighlightPosition } from "./slide-highlight.ts";

  const languageOptions = [
    { code: "en", label: "English", flag: asset("flags/en.svg") },
    { code: "it", label: "Italiano", flag: asset("flags/it.svg") },
    { code: "de", label: "Deutsch", flag: asset("flags/de.svg") },
    { code: "es", label: "Español", flag: asset("flags/es.svg") },
  ] as const;

  let navigation = $state<HTMLElement>();
  let languageButton = $state<HTMLButtonElement>();
  let languagePicker = $state<HTMLDivElement>();

  let languagePickerOpen = $state(false);
  let isCompact = $state(false);

  let navigationHighlight = $state.raw<HighlightPosition>({ opacity: 0 });
  let languageHighlight = $state.raw<HighlightPosition>({ opacity: 0 });

  const activeLink = $derived(
    sitePages.find(
      ({ href }) =>
        page.url.pathname === href ||
        (href !== "/" && (page.url.pathname + "/" === href || page.url.pathname.startsWith(href))),
    ),
  );

  function highlightNavigation(link: Element | null | undefined) {
    if (!link || !navigation) {
      navigationHighlight = { opacity: 0 };
      return;
    }

    const navigationBounds = navigation.getBoundingClientRect();
    const linkBounds = link.getBoundingClientRect();
    const offset = linkBounds.left - navigationBounds.left;

    navigationHighlight = {
      transform: `translateX(${offset}px)`,
      width: `${linkBounds.width}px`,
      opacity: 1,
    };
  }

  function highlightActiveNavigation() {
    highlightNavigation(
      languagePickerOpen ? languageButton : navigation?.querySelector('a[aria-current="page"]'),
    );
  }

  function highlightLanguage(option: Element | null | undefined) {
    if (!option || !languagePicker) {
      languageHighlight = { opacity: 0 };
      return;
    }

    const pickerBounds = languagePicker.getBoundingClientRect();
    const optionBounds = option.getBoundingClientRect();
    const left = Math.round(optionBounds.left - pickerBounds.left - languagePicker.clientLeft);
    const top = Math.round(optionBounds.top - pickerBounds.top - languagePicker.clientTop);
    const width = Math.round(optionBounds.width);
    const height = Math.round(optionBounds.height);

    languageHighlight = {
      transform: `translate(${left}px, ${top}px)`,
      width: `${width}px`,
      height: `${height}px`,
      opacity: 1,
    };
  }

  function highlightSelectedLanguage() {
    highlightLanguage(languagePicker?.querySelector('button[aria-pressed="true"]'));
  }

  function dismissPicker() {
    languagePickerOpen = false;
    languageButton?.focus();
  }

  function handleOutsideClick(event: MouseEvent) {
    if (languagePickerOpen && event.target instanceof Node && !navigation?.contains(event.target)) {
      languagePickerOpen = false;
    }
  }

  function handleEscape(event: KeyboardEvent) {
    if (event.key === "Escape" && languagePickerOpen) dismissPicker();
  }

  // Track route and locale changes.
  $effect(() => {
    activeLink;
    $locale;
    highlightActiveNavigation();
    highlightSelectedLanguage();
  });

  onMount(() => {
    const compactLayout = matchMedia("(width < 640px)");
    const updateCompactLayout = () => {
      isCompact = compactLayout.matches;
    };
    updateCompactLayout();

    const resizeObserver = new ResizeObserver(highlightActiveNavigation);
    if (navigation) resizeObserver.observe(navigation);
    compactLayout.addEventListener("change", updateCompactLayout);

    return () => {
      resizeObserver.disconnect();
      compactLayout.removeEventListener("change", updateCompactLayout);
    };
  });
</script>

<svelte:window onclick={handleOutsideClick} onkeydown={handleEscape} />

<div
  class="fixed top-[calc(1.5rem+env(safe-area-inset-top,0px))] left-0 right-0 z-40 flex justify-center w-full pointer-events-none px-4"
>
  <nav
    bind:this={navigation}
    onmouseleave={highlightActiveNavigation}
    class="pointer-events-auto relative flex items-center p-1 sm:p-1.5 rounded-full bg-[#1a1a1a]/70 backdrop-blur-2xl border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.5)] max-w-full"
    aria-label={$t("nav.main_navigation")}
  >
    <div
      class="highlight absolute top-1.5 bottom-1.5 left-0 bg-white/10 rounded-full z-0 border border-white/5"
      use:slideHighlight={navigationHighlight}
    ></div>

    <ul
      class="flex relative z-10 w-full justify-between sm:justify-start whitespace-nowrap items-center"
    >
      {#each sitePages as link (link.href)}
        <li>
          <a
            href={link.href}
            data-sveltekit-preload-data={isCompact ? "false" : undefined}
            onclick={(event) => highlightNavigation(event.currentTarget)}
            onmouseenter={(event) => {
              if (isCompact) return;
              highlightNavigation(event.currentTarget);
            }}
            class="block px-2 min-[360px]:px-3 sm:px-5 py-2 text-[11px] sm:text-sm transition-colors duration-300 lowercase tracking-wide rounded-full focus-ring touch-manipulation
                                {activeLink === link ? 'text-white font-medium' : 'text-gray-400'}"
            aria-current={activeLink === link ? "page" : undefined}
          >
            {$t(`nav.${link.key}`)}
          </a>
        </li>
      {/each}

      <li class="relative flex items-center">
        <button
          bind:this={languageButton}
          onclick={() => {
            languagePickerOpen = !languagePickerOpen;
          }}
          onmouseenter={(event) => {
            if (isCompact) return;
            highlightNavigation(event.currentTarget);
          }}
          class="px-2 min-[360px]:px-3 sm:px-5 py-2 text-gray-400 hover:text-white transition-colors duration-300 rounded-full focus-ring flex items-center justify-center group pointer-events-auto"
          aria-label={$t("nav.change_language")}
          aria-expanded={languagePickerOpen}
          aria-controls={languagePickerOpen ? "language-picker" : undefined}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            class="transition-transform duration-300 sm:w-5 sm:h-5 w-4 h-4 {languagePickerOpen
              ? 'outline-none'
              : ''}"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="2" y1="12" x2="22" y2="12" />
            <path
              d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"
            />
          </svg>
        </button>

        {#if languagePickerOpen}
          <div
            bind:this={languagePicker}
            id="language-picker"
            role="group"
            aria-label={$t("nav.languages")}
            onmouseleave={highlightSelectedLanguage}
            transition:fly={isCompact ? { duration: 0 } : { y: 8, duration: 400, opacity: 0 }}
            class="absolute top-full left-1/2 -translate-x-1/2 mt-3 p-1 sm:p-1.5 rounded-full bg-[#1a1a1a]/70 backdrop-blur-2xl border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.5)] z-50 flex flex-col gap-1 items-center pointer-events-auto"
          >
            <div
              class="highlight absolute top-0 left-0 bg-white/10 rounded-full z-0 border border-white/5"
              use:slideHighlight={languageHighlight}
            ></div>

            {#each languageOptions as language (language.code)}
              <button
                aria-pressed={$locale === language.code}
                onclick={() => {
                  selectLocale(language.code);
                  dismissPicker();
                }}
                onmouseenter={(event) => {
                  if (isCompact) return;
                  highlightLanguage(event.currentTarget);
                }}
                class="relative z-10 w-9 h-9 sm:w-11 sm:h-11 flex items-center justify-center rounded-full transition-colors duration-300 group/item
                         {$locale === language.code
                  ? 'text-white'
                  : 'text-gray-400 hover:text-white'}"
                aria-label={language.label}
                lang={language.code}
              >
                <img
                  src={language.flag}
                  alt=""
                  fetchpriority="low"
                  class="w-5 h-3.5 sm:w-6 sm:h-4 object-cover transition-transform duration-300 group-hover/item:scale-110 rounded-xs shadow-sm"
                />
              </button>
            {/each}
          </div>
        {/if}
      </li>
    </ul>
  </nav>
</div>

<style>
  .highlight {
    opacity: 0;
  }

  @media (min-width: 640px) {
    .highlight {
      transition:
        transform 300ms,
        width 300ms,
        height 300ms,
        opacity 300ms;
      transition-timing-function: cubic-bezier(0, 0, 0.2, 1);
    }
  }

  @media (hover: hover) {
    a:not(.text-white):hover,
    button:hover {
      color: #e5e7eb;
    }
  }
</style>
