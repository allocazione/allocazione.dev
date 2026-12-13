export const siteConfig = {
  name: "Sel",
  fullName: "Selene",
  profession: "Cybersecurity Intern, Malware Researcher and Linux Tinkerer",
  avatar: "favicon.png" as const,
  email: "me@allocazione.dev",

  siteName: "allocazione.dev",
  url: "https://allocazione.dev",
  lastUpdated: "2026-12-13",

  github: "allocazione",
  repository: "https://github.com/allocazione/allocazione.dev",
  statsFmUser: "iriel",

  socials: [
    { name: "GitHub", url: "https://github.com/allocazione" },
    { name: "Discord", url: "https://discord.com/users/659022591071223819" },
    { name: "Telegram", url: "https://t.me/seleneftw" },
    { name: "Steam", url: "https://steamcommunity.com/id/seloris" },
  ],
};

export const sitePages = [
  { key: "home", href: "/" },
  { key: "projects", href: "/projects/" },
  { key: "uses", href: "/uses/" },
  { key: "contact", href: "/contact/" },
];

export function siteUrl(path = "/") {
  const homepage = siteConfig.url.replace(/\/+$/, "") + "/";
  return new URL(path.replace(/^\//, ""), homepage).href;
}
