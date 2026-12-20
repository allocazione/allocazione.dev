<script lang="ts">
  import { onMount } from "svelte";
  import { fade } from "svelte/transition";

  import { siteConfig } from "#lib/config.ts";
  import { applyAlbumAccent } from "./album-accent.ts";
  import ScrollingText from "./ScrollingText.svelte";
  import {
    fetchPlayback,
    fetchSpotifyLink,
    spotifyUrl,
    StatsFmError,
    type Track,
  } from "./statsfm.ts";

  const CACHE_KEY = `statsfm-last-track:${siteConfig.statsFmUser}`;
  const CACHE_TTL_MS = 120_000;
  const POLL_INTERVAL_MS = 15_000;

  let track = $state.raw<Track | null>(null);
  let isPlaying = $state(false);
  let loading = $state(true);

  let albumLink = $state<string>();
  let artistLinks = $state<(string | undefined)[]>([]);

  const artists = $derived(Array.isArray(track?.artists) ? track.artists : []);
  const album = $derived(track?.albums?.[0]);
  const artworkUrl = $derived(album?.image);
  const statusColor = $derived(isPlaying ? "text-accent" : "text-gray-500");

  onMount(() => {
    if (!siteConfig.statsFmUser) {
      loading = false;
      return;
    }

    try {
      const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) ?? "null") as {
        track: Track;
        checkedAt: number;
      } | null;
      if (cached?.track?.name && Date.now() - cached.checkedAt < CACHE_TTL_MS) {
        track = cached.track;
        loading = false;
      }
    } catch {}

    const lifetime = new AbortController();
    let pending = false;
    let pollTimer: ReturnType<typeof setTimeout> | undefined;
    let nextAllowedRequest = 0;

    let lastTrackJson = JSON.stringify(track);

    async function refreshPlayback() {
      if (document.hidden || lifetime.signal.aborted || pending) return;

      clearTimeout(pollTimer);
      if (Date.now() < nextAllowedRequest) {
        pollTimer = setTimeout(refreshPlayback, nextAllowedRequest - Date.now());
        return;
      }

      pending = true;

      try {
        const playback = await fetchPlayback(siteConfig.statsFmUser, lifetime.signal);

        if (lifetime.signal.aborted) return;

        const nextTrack = playback?.track ?? null;
        const nextTrackJson = JSON.stringify(nextTrack);
        if (nextTrackJson !== lastTrackJson) {
          track = nextTrack;
          lastTrackJson = nextTrackJson;
        }

        isPlaying = playback?.isPlaying ?? false;

        try {
          if (nextTrack) {
            sessionStorage.setItem(
              CACHE_KEY,
              JSON.stringify({
                checkedAt: Date.now(),
                track: nextTrack,
              }),
            );
          } else {
            sessionStorage.removeItem(CACHE_KEY);
          }
        } catch {}
      } catch (error) {
        if (lifetime.signal.aborted) return;
        isPlaying = false;
        if (error instanceof StatsFmError && error.retryDelay) {
          nextAllowedRequest = Date.now() + error.retryDelay;
        }
      } finally {
        pending = false;
        if (!lifetime.signal.aborted) {
          loading = false;
          if (!document.hidden) {
            pollTimer = setTimeout(
              refreshPlayback,
              Math.max(POLL_INTERVAL_MS, nextAllowedRequest - Date.now()),
            );
          }
        }
      }
    }

    function handleVisibilityChange() {
      if (document.hidden) clearTimeout(pollTimer);
      else refreshPlayback();
    }

    function handlePageShow(event: PageTransitionEvent) {
      if (event.persisted) refreshPlayback();
    }

    refreshPlayback();
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("pageshow", handlePageShow);

    return () => {
      lifetime.abort();
      clearTimeout(pollTimer);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("pageshow", handlePageShow);
    };
  });

  $effect(() => {
    const currentAlbum = album;
    const currentArtists = artists;
    const lookup = new AbortController();

    albumLink = undefined;
    artistLinks = [];

    fetchSpotifyLink("album", currentAlbum, lookup.signal)
      .then((url) => {
        if (!lookup.signal.aborted) albumLink = url;
      })
      .catch(() => {});

    for (const [index, artist] of currentArtists.entries()) {
      fetchSpotifyLink("artist", artist, lookup.signal)
        .then((url) => {
          if (!lookup.signal.aborted && url) artistLinks[index] = url;
        })
        .catch(() => {});
    }

    return () => lookup.abort();
  });

  $effect(() => {
    if (!artworkUrl) return;

    const artwork = new Image();
    artwork.crossOrigin = "anonymous";
    artwork.src = artworkUrl;

    let active = true;

    artwork
      .decode()
      .then(() => {
        if (active) applyAlbumAccent(artwork);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  });
</script>

<div
  class={[
    "relative z-10 flex h-full w-full flex-col justify-center",
    siteConfig.statsFmUser && "min-h-24 md:min-h-32",
  ]}
>
  {#if loading}
    <div class="animate-pulse flex gap-4 w-full" in:fade={{ duration: 300 }}>
      <div class="w-16 h-16 bg-white/5 rounded-xl shrink-0"></div>
      <div class="flex flex-col gap-2 w-full justify-center">
        <div class="h-3 bg-white/5 rounded-full w-3/4"></div>
        <div class="h-2 bg-white/5 rounded-full w-1/2"></div>
      </div>
    </div>
  {:else if !track}
    <div
      class="flex items-center h-16 text-gray-500 text-xs tracking-wider"
      in:fade={{ duration: 300 }}
    >
      // offline...
    </div>
  {:else}
    <div class="flex gap-8 items-center w-full grow" in:fade={{ duration: 300 }}>
      <a
        href={albumLink || undefined}
        target="_blank"
        rel="noopener noreferrer"
        class="shrink-0 relative group/art"
        class:pointer-events-none={!albumLink}
        aria-label="View album on Spotify"
      >
        <div class="relative flex items-center justify-center shrink-0">
          <div class="absolute inset-0 z-0 pointer-events-none opacity-60">
            <img
              src={artworkUrl}
              alt=""
              class="w-full h-full object-cover rounded-2xl scale-110"
              style="filter: url(#ambilight);"
            />
          </div>

          <img
            src={artworkUrl}
            alt={track.name}
            class="relative z-10 w-24 h-24 md:w-32 md:h-32 rounded-2xl object-cover border border-white/10 shadow-2xl group-hover/art:scale-105 transition-transform duration-500"
          />
        </div>
      </a>

      <div class="flex flex-col min-w-0 overflow-hidden w-full gap-1">
        <div class="flex items-center gap-2 mb-2">
          <span
            class="text-[10px] tracking-[0.2em] font-medium uppercase {statusColor}"
            class:opacity-80={isPlaying}
          >
            {isPlaying ? "now playing on" : "Last Played on"}
          </span>
          <svg
            aria-hidden="true"
            class="h-2.5 w-auto {statusColor}"
            style="display:inline-block;vertical-align:middle;"
            viewBox="0 0 509 509"
            fill="currentColor"
          >
            <path
              d="M77.7698 151.964H31.8607C14.3745 151.964 0.199219 166.169 0.199219 183.691V477.17C0.199219 494.691 14.3745 508.896 31.8607 508.896H77.7698C95.256 508.896 109.431 494.691 109.431 477.17V183.691C109.431 166.169 95.256 151.964 77.7698 151.964Z"
            ></path><path
              d="M277.239 0.72998H231.33C213.843 0.72998 199.668 14.9348 199.668 32.4574V477.17C199.668 494.691 213.843 508.896 231.33 508.896H277.239C294.726 508.896 308.9 494.691 308.9 477.17V32.4574C308.9 14.9348 294.726 0.72998 277.239 0.72998Z"
            ></path><path
              d="M476.702 291.035H430.794C413.306 291.035 399.133 305.24 399.133 322.761V477.168C399.133 494.691 413.306 508.896 430.794 508.896H476.702C494.19 508.896 508.363 494.691 508.363 477.168V322.761C508.363 305.24 494.19 291.035 476.702 291.035Z"
            ></path>
          </svg>
        </div>

        <ScrollingText
          text={track.name}
          href={spotifyUrl("track", track.externalIds?.spotify?.[0])}
          className="text-xl md:text-2xl font-bold text-white tracking-tight"
        />
        <ScrollingText
          text={artists.map((artist) => artist.name).join(", ")}
          className="text-sm md:text-base text-gray-400 font-light lowercase w-full"
        >
          {#each artists as artist, index}
            {#if artistLinks[index]}
              <a
                href={artistLinks[index]}
                target="_blank"
                rel="noopener noreferrer"
                class="relative inline hover:text-white transition-colors artist-link"
              >
                {artist.name}
              </a>
            {:else}
              <span>{artist.name}</span>
            {/if}{#if index < artists.length - 1}<span class="text-gray-600">,&nbsp;</span>{/if}
          {/each}
        </ScrollingText>
      </div>
    </div>
  {/if}
</div>

<style>
  @media (hover: hover) {
    .artist-link {
      transition: color 200ms;
    }
    .artist-link:hover {
      color: #e5e7eb;
    }
    .artist-link::before {
      content: "";
      position: absolute;
      width: 100%;
      height: 1px;
      bottom: 0;
      left: 0;
      background-color: var(--color-accent);
      transform: scaleX(0);
      transform-origin: bottom right;
      transition: transform 300ms;
    }
    .artist-link:hover::before {
      transform: scaleX(1);
      transform-origin: bottom left;
    }
  }
</style>
