<script lang="ts">
  import { asset } from "$app/paths";
  import { page } from "$app/state";
  import { locale, t } from "svelte-i18n";

  import { siteConfig, sitePages, siteUrl } from "#lib/config.ts";

  const homepage = siteUrl();
  const siteId = `${homepage}#website`;
  const personId = `${homepage}#person`;

  const shareImage = siteUrl("/social/portfolio.jpg");
  const identity = {
    name: siteConfig.fullName.toLowerCase(),
    handle: siteConfig.github.toLowerCase(),
  };
  const shareImageAlt = $derived(
    $t("metadata.share_image_alt", { values: { name: identity.name, site: siteConfig.siteName } }),
  );

  const currentPage = $derived(
    sitePages.find(({ href }) => href === page.route.id || href === `${page.route.id}/`),
  );
  const canonicalUrl = $derived(currentPage && siteUrl(currentPage.href));

  const title = $derived(currentPage && $t(`${currentPage.key}.title`, { values: identity }));
  const description = $derived(
    currentPage && $t(`${currentPage.key}.meta_description`, { values: identity }),
  );
  const profileMarkup = $derived(
    JSON.stringify({
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "WebSite",
          "@id": siteId,
          name: siteConfig.siteName,
          alternateName: siteConfig.github,
          url: homepage,
          publisher: { "@id": personId },
        },
        {
          "@type": "ProfilePage",
          "@id": `${homepage}#profile`,
          url: homepage,
          name: title,
          description,
          inLanguage: $locale,
          isPartOf: { "@id": siteId },
          mainEntity: {
            "@type": "Person",
            "@id": personId,
            name: siteConfig.fullName,
            alternateName: [siteConfig.name, siteConfig.github],
            jobTitle: siteConfig.profession,
            url: homepage,
            image: siteUrl(siteConfig.avatar),
            sameAs: siteConfig.socials.map(({ url }) => url),
          },
        },
      ],
    }).replaceAll("<", "\\u003c"),
  );
</script>

<svelte:head>
  <link rel="icon" type="image/png" href={asset(siteConfig.avatar)} />
  {#if page.status === 200 && currentPage}
    <title>{title}</title>
    <meta name="description" content={description} />
    <link rel="canonical" href={canonicalUrl} />

    <meta property="og:type" content="website" />
    <meta property="og:site_name" content={siteConfig.siteName} />
    <meta property="og:url" content={canonicalUrl} />
    <meta property="og:title" content={title} />
    <meta property="og:description" content={description} />
    <meta property="og:image" content={shareImage} />
    <meta property="og:image:type" content="image/jpeg" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content={shareImageAlt} />

    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content={title} />
    <meta name="twitter:description" content={description} />
    <meta name="twitter:image" content={shareImage} />
    <meta name="twitter:image:alt" content={shareImageAlt} />

    {#if currentPage.key === "home"}
      {@html `<script type="application/ld+json">${profileMarkup}</script>`}
    {/if}
  {/if}
</svelte:head>
