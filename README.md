# allocazione.dev

Built with Svelte 5, SvelteKit 3, and Tailwind CSS 4

## Quick run

Use the Bun version in `package.json`. Install from the lockfile, then start the dev server.

```sh
bun install --frozen-lockfile
bun run dev
```

Run `bun run check` to check TypeScript and Svelte. Run `bun run format` to apply Prettier or `bun run format:check` to check formatting.

## Customize a fork

- Edit [site config](src/lib/config.ts) for the name, avatar, links, GitHub account, stats.fm username, and metadata. Set `statsFmUser` to an empty string to disable playback requests.
- Update [translations](src/lib/locales/data) for page copy and search metadata. English is prerendered. Other languages load when selected and are remembered in a cookie. In bio translations, wrap emphasized phrases in `[[double brackets]]`.
- The route list in [site config](src/lib/config.ts) feeds navigation and the sitemap. Replace the [avatar and favicon](static/favicon.png) and the [1200 × 630 sharing image](static/social/portfolio.jpg) with your own.
- Find pages in [src/routes](src/routes), feature code in [src/lib/features](src/lib/features), shared UI in [src/lib/components](src/lib/components), and global styles in [src/styles/global.css](src/styles/global.css).
- Update the deploy workflow or publish `build/` to your own static host. Serve directory indexes for trailing-slash routes and configure `404.html` as the error document. The production host controls HTTP headers for files in `build/`.
- The [Apache redirect rules](static/.htaccess) send HTTP and www requests to the HTTPS apex. Update the domain there if you deploy a fork on Apache.

## Data and animation

GitHub projects refresh when the site builds. [The projects loader](src/lib/features/projects/github-projects.server.ts) uses GitHub's public API to supply the prerendered archive. If GitHub is unavailable at build time, the page displays its error state until the next successful build.

The [stats.fm widget](src/lib/features/playback/StatsFM.svelte) polls from the browser while the page is visible. It checks the current stream first, shows recent history as a fallback, and updates immediately when the tab becomes visible again. Playback freshness also depends on when stats.fm receives it from the music service.

[Anime.js](https://animejs.com/) animates the navigation and language highlights. The clock uses Bologna time, including daylight saving time.

The background uses [Stardust by Atle Mo](https://www.toptal.com/designers/subtlepatterns/stardust/) with [Mike Hearn's transparency adaptation](https://www.transparenttextures.com/stardust.html), shared under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).

## Screenshots

<details>
<summary>Home Page</summary>
<img src="screenshots/home.png" alt="Home Page" width="100%">
</details>

<details>
<summary>Projects Archive</summary>
<img src="screenshots/projects.png" alt="Projects Page" width="100%">
</details>

<details>
<summary>Contact Hub</summary>
<img src="screenshots/contact.png" alt="Contact Page" width="100%">
</details>

<details>
<summary>Uses Template</summary>
<img src="screenshots/uses.png" alt="Uses Page" width="100%">
</details>

---

// a simple silhouette of breakbeats bent <3
