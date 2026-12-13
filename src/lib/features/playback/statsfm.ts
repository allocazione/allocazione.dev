const API_BASE = "https://beta-api.stats.fm/api/v1";
const REQUEST_TIMEOUT_MS = 8_000;

interface SpotifyReference {
  id?: number | string;
  externalIds?: { spotify?: string[] };
}

export interface Track extends SpotifyReference {
  name: string;
  artists?: (SpotifyReference & { name: string })[];
  albums?: (SpotifyReference & { image?: string })[];
}

interface Stream {
  track?: Track;
  isPlaying?: boolean;
}

export class StatsFmError extends Error {
  constructor(
    status: number,
    readonly retryDelay?: number,
  ) {
    super(`Stats.fm returned HTTP ${status}`);
  }
}

async function fetchItem<Payload>(
  path: string,
  signal: AbortSignal,
  cache?: RequestCache,
): Promise<Payload> {
  const response = await fetch(`${API_BASE}/${path}`, {
    cache,
    signal: AbortSignal.any([signal, AbortSignal.timeout(REQUEST_TIMEOUT_MS)]),
  });

  if (!response.ok) {
    if (response.status !== 429) throw new StatsFmError(response.status);

    const retryAfter = response.headers.get("Retry-After") ?? "";
    const seconds = Number(retryAfter);
    const retryDelay = Number.isFinite(seconds)
      ? seconds * 1_000
      : Date.parse(retryAfter) - Date.now();

    throw new StatsFmError(response.status, Math.max(60_000, retryDelay || 0));
  }

  return response.json();
}

export async function fetchPlayback(username: string, signal: AbortSignal) {
  const streams = `users/${encodeURIComponent(username)}/streams`;
  const { item: currentStream } = await fetchItem<{ item?: Stream }>(
    `${streams}/current`,
    signal,
    "no-store",
  );

  if (currentStream?.track?.name) {
    return {
      track: currentStream.track,
      isPlaying: currentStream.isPlaying === true,
    };
  }

  const { items: recentStreams } = await fetchItem<{ items?: Stream[] }>(
    `${streams}/recent?limit=1`,
    signal,
    "no-store",
  );
  const lastTrack = recentStreams?.[0]?.track;

  return lastTrack?.name ? { track: lastTrack, isPlaying: false } : null;
}

export function spotifyUrl(type: "track" | "artist" | "album", spotifyId: unknown) {
  if (typeof spotifyId === "string" && /^[a-zA-Z0-9]+$/.test(spotifyId)) {
    return `https://open.spotify.com/${type}/${spotifyId}`;
  }
}

export async function fetchSpotifyLink(
  type: "artist" | "album",
  item: SpotifyReference | undefined,
  signal: AbortSignal,
) {
  const knownUrl = spotifyUrl(type, item?.externalIds?.spotify?.[0]);

  if (knownUrl || item?.id == null) return knownUrl;

  const { item: details } = await fetchItem<{ item?: SpotifyReference }>(
    `${type}s/${encodeURIComponent(item.id)}`,
    signal,
  );

  return spotifyUrl(type, details?.externalIds?.spotify?.[0]);
}
