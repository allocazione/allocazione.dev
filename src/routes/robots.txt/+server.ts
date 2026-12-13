import { siteUrl } from "#lib/config.ts";

export const prerender = true;

export function GET() {
  return new Response(`User-agent: *\nDisallow:\n\nSitemap: ${siteUrl("/sitemap.xml")}\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
