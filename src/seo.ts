// What the site tells search engines beside its pages: the sitemap, with each page's two languages, and the
// structured data that names Skald as an application. Kept free of Astro so the tests can run it.
import { defaultLang, languages, pageUrl, type Lang } from './i18n/languages.ts';
import type { CurrentRelease } from './downloads.ts';

/** The pages the site has, by their address without a language. The 404 page is not one of them. */
export const sitePaths = ['/'];

/** A page's address in a language, on the site. */
export function absoluteUrl(site: URL | string, lang: Lang, path: string): string {
  return new URL(pageUrl(lang, path), site).href;
}

/**
 * sitemap.xml: every page in each language, each naming its other language and the default
 * (https://developers.google.com/search/docs/specialty/international/localized-versions#sitemap). No lastmod: the
 * site is built whether or not a page changed, and a date that changes with every build says nothing.
 */
export function sitemap(site: URL | string): string {
  const urls = sitePaths.flatMap((path) => {
    const alternates = [
      ...languages.map((lang) => [lang, absoluteUrl(site, lang, path)]),
      ['x-default', absoluteUrl(site, defaultLang, path)],
    ]
      .map(([hreflang, href]) => `    <xhtml:link rel="alternate" hreflang="${hreflang}" href="${href}"/>`)
      .join('\n');
    return languages.map((lang) => `  <url>\n    <loc>${absoluteUrl(site, lang, path)}</loc>\n${alternates}\n  </url>`);
  });
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n');
}

export const skaldRepository = 'https://github.com/icebit-no/skald';

export interface Question {
  question: string;
  answer: string;
}

/**
 * Skald as a schema.org SoftwareApplication (https://schema.org/SoftwareApplication), the site as a WebSite named
 * Skald, and the page's questions and answers as a FAQPage. The version and the download are named only once a
 * release is out that is not a pre-release.
 */
export function structuredData(options: {
  site: URL | string;
  lang: Lang;
  description: string;
  image: string;
  release: CurrentRelease | undefined;
  faq?: Question[];
}): object {
  const { site, lang, description, image, release, faq = [] } = options;
  const url = absoluteUrl(site, lang, '/');
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        name: 'Skald',
        url: absoluteUrl(site, defaultLang, '/'),
      },
      {
        '@type': 'SoftwareApplication',
        name: 'Skald',
        description,
        url,
        inLanguage: lang,
        image,
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'macOS, Windows, Linux',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'NOK' },
        isAccessibleForFree: true,
        license: `${skaldRepository}/blob/main/LICENSE`,
        sameAs: skaldRepository,
        ...(release ? { softwareVersion: release.version, downloadUrl: release.url } : {}),
      },
      ...(faq.length > 0
        ? [
            {
              '@type': 'FAQPage',
              url,
              inLanguage: lang,
              mainEntity: faq.map(({ question, answer }) => ({
                '@type': 'Question',
                name: question,
                acceptedAnswer: { '@type': 'Answer', text: answer },
              })),
            },
          ]
        : []),
    ],
  };
}

/**
 * The JSON for a <script type="application/ld+json"> block. A < is written as <, so no text in it, a release's
 * among them, can close the block.
 */
export function jsonLd(data: object): string {
  return JSON.stringify(data).replaceAll('<', '\\u003c');
}
