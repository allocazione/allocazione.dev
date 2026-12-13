import { sitePages, siteUrl } from "#lib/config.ts";

export const prerender = true;

export function GET() {
  const entries = sitePages
    .map(({ href }) => `  <url><loc>${siteUrl(href).replaceAll("&", "&amp;")}</loc></url>`)
    .join("\n");

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`,
    { headers: { "Content-Type": "application/xml; charset=utf-8" } },
  );
}
