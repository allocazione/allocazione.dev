function hueChannel(low: number, high: number, hue: number) {
  const wrappedHue = (hue + 1) % 1;

  if (wrappedHue < 1 / 6) return low + (high - low) * 6 * wrappedHue;
  if (wrappedHue < 1 / 2) return high;
  if (wrappedHue < 2 / 3) return low + (high - low) * (2 / 3 - wrappedHue) * 6;
  return low;
}

function brightenAccent(red: number, green: number, blue: number) {
  const channels = [red, green, blue].map((channel) => channel / 255);
  const [redRatio, greenRatio, blueRatio] = channels;
  const lightest = Math.max(...channels);
  const darkest = Math.min(...channels);
  const lightness = (lightest + darkest) / 2;
  const minimumLightness = 0.6;

  if (lightness >= minimumLightness) return [red, green, blue];
  if (lightest === darkest) return [153, 153, 153];

  const chroma = lightest - darkest;
  const saturation = chroma / (1 - Math.abs(2 * lightness - 1));

  let hue;
  if (lightest === redRatio) {
    hue = (greenRatio - blueRatio) / chroma;
  } else if (lightest === greenRatio) {
    hue = (blueRatio - redRatio) / chroma + 2;
  } else {
    hue = (redRatio - greenRatio) / chroma + 4;
  }

  const high = minimumLightness + (1 - minimumLightness) * saturation;
  const low = 2 * minimumLightness - high;

  return [1 / 3, 0, -1 / 3].map((offset) =>
    Math.round(255 * hueChannel(low, high, hue / 6 + offset)),
  );
}

export function applyAlbumAccent(artwork: HTMLImageElement) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const context = canvas.getContext("2d");

  if (!context) return;

  context.drawImage(artwork, 0, 0, 1, 1);
  const [red, green, blue] = context.getImageData(0, 0, 1, 1).data;

  const channels = brightenAccent(red, green, blue);
  const color = `#${channels.map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;

  document.cookie = `accent_color=${encodeURIComponent(color)}; max-age=31536000; path=/; samesite=lax`;
  const rootStyle = document.documentElement.style;
  rootStyle.setProperty("--accent", color);
  rootStyle.setProperty("--accent-rgb", channels.join(", "));
}
