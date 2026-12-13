import { siteConfig } from "#lib/config.ts";

type GitHubRepository = {
  name: string;
  owner: { login: string };
  description: string | null;
  html_url: string;
  language: string | null;
  pushed_at: string | null;
  fork: boolean;
};

const LANGUAGE_COLORS: Partial<Record<string, string>> = {
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  Python: "#3572A5",
  Svelte: "#ff3e00",
  HTML: "#e34c26",
  CSS: "#563d7c",
  Rust: "#dea584",
  Go: "#00add8",
  Java: "#b07219",
  "C++": "#f34b7d",
  C: "#555555",
  "C#": "#178600",
  PHP: "#4f5d95",
  Ruby: "#701516",
  Shell: "#89e051",
  Vue: "#41b883",
  Lua: "#000080",
  Sass: "#a53b70",
  Markdown: "#083fa1",
};

export async function loadProjects({ fetch }: { fetch: typeof globalThis.fetch }) {
  try {
    const response = await fetch(
      `https://api.github.com/users/${encodeURIComponent(siteConfig.github)}/repos?sort=updated&per_page=30`,
      { signal: AbortSignal.timeout(8_000) },
    );

    if (!response.ok) throw new Error(`GitHub returned HTTP ${response.status}`);

    const githubRepositories: GitHubRepository[] = await response.json();
    const repositories = githubRepositories.filter((repository) => !repository.fork).slice(0, 12);
    const languageCounts = new Map<string, number>();

    const projects = repositories.map((repository) => {
      const title = repository.name.toLowerCase();
      const isProfile = title === repository.owner.login.toLowerCase();

      const language = repository.language ?? (isProfile ? "Markdown" : null);
      const tags = language ? [language.toLowerCase()] : [];

      if (isProfile && !tags.includes("markdown")) tags.push("markdown");
      if (language) languageCounts.set(language, (languageCounts.get(language) ?? 0) + 1);

      return {
        title,
        description: repository.description?.toLowerCase() || "no description provided.",
        link: repository.html_url,
        pushedAt: repository.pushed_at,
        tags,
      };
    });

    const batchfileCount = languageCounts.get("Batchfile");

    if (batchfileCount) {
      languageCounts.set("Shell", (languageCounts.get("Shell") ?? 0) + batchfileCount);
    }

    for (const language of ["Makefile", "Dockerfile", "AutoHotkey", "Batchfile"]) {
      languageCounts.delete(language);
    }

    const languageTotal = [...languageCounts.values()].reduce((total, count) => total + count, 0);

    const topLanguages = [...languageCounts]
      .sort(([, firstCount], [, secondCount]) => secondCount - firstCount)
      .map(([language, count]) => {
        const percent = (count / languageTotal) * 100;
        return {
          name: language.toLowerCase(),
          color: LANGUAGE_COLORS[language] ?? "#8b8b8b",
          count,
          percent,
          displayPercent: Math.round(percent),
        };
      });

    return { projects, stats: { totalRepos: projects.length, topLanguages } };
  } catch (error) {
    console.error("Could not load GitHub projects:", error);
    return { projects: [], stats: null };
  }
}
