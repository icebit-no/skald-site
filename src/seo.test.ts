// The sitemap and the structured data, on the release fixtures (src/fixtures/).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { currentRelease } from './downloads.ts';
import { toReleases, type GitHubRelease, type Release } from './releases.ts';
import { jsonLd, sitemap, structuredData } from './seo.ts';

const site = 'https://skald.icebit.app';
const fixture = (name: string): Release[] =>
  toReleases(JSON.parse(readFileSync(new URL(`./fixtures/${name}.json`, import.meta.url), 'utf8')) as GitHubRelease[]);

test('the sitemap lists the page in each language, each naming both and nynorsk as the default', () => {
  const xml = sitemap(site);
  assert.deepEqual([...xml.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1]), [`${site}/`, `${site}/nb`]);
  for (const url of xml.split('<url>').slice(1)) {
    assert.match(url, /hreflang="nn" href="https:\/\/skald\.icebit\.app\/"/);
    assert.match(url, /hreflang="nb" href="https:\/\/skald\.icebit\.app\/nb"/);
    assert.match(url, /hreflang="x-default" href="https:\/\/skald\.icebit\.app\/"/);
  }
});

const application = (data: object) =>
  (data as { '@graph': Record<string, unknown>[] })['@graph'].find((node) => node['@type'] === 'SoftwareApplication')!;

test('Skald is a free application for macOS, Windows and Linux under the MIT licence', () => {
  const image = `${site}/icon-512.png`;
  const app = application(structuredData({ site, lang: 'nb', description: 'Norsk diktering', image, release: undefined }));
  assert.equal(app.name, 'Skald');
  assert.equal(app.url, `${site}/nb`);
  assert.equal(app.inLanguage, 'nb');
  assert.equal(app.operatingSystem, 'macOS, Windows, Linux');
  assert.deepEqual(app.offers, { '@type': 'Offer', price: '0', priceCurrency: 'NOK' });
  assert.equal(app.license, 'https://github.com/icebit-no/skald/blob/main/LICENSE');
});

test('the version and the download are named only once a release is out that is not a pre-release', () => {
  const data = (name: string) =>
    application(
      structuredData({ site, lang: 'nn', description: '', image: '', release: currentRelease(fixture(name)) }),
    );
  const waiting = data('releases-prerelease');
  assert.ok(!('downloadUrl' in waiting) && !('softwareVersion' in waiting));
  const out = data('releases-stable');
  assert.equal(out.softwareVersion, '0.1.0');
  assert.equal(out.downloadUrl, 'https://github.com/icebit-no/skald/releases/tag/v0.1.0');
});

test('the picture a link is shown with is a PNG of 1200 × 630 px in each language, under 200 kB', () => {
  for (const lang of ['nn', 'nb']) {
    const png = readFileSync(new URL(`./media/share-${lang}.png`, import.meta.url));
    assert.equal(png.subarray(1, 4).toString(), 'PNG', lang);
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630], lang);
    assert.ok(png.length < 200_000, `${lang}: ${Math.round(png.length / 1000)} kB`);
  }
});

test('the questions and answers go to search engines as a FAQPage, and none goes without them', () => {
  const faq = [{ question: 'Kostar Skald noko?', answer: 'Nei.' }];
  const graph = (questions?: typeof faq) =>
    (structuredData({ site, lang: 'nn', description: '', image: '', release: undefined, faq: questions }) as {
      '@graph': Record<string, unknown>[];
    })['@graph'];
  const page = graph(faq).find((node) => node['@type'] === 'FAQPage');
  assert.deepEqual(page?.mainEntity, [
    { '@type': 'Question', name: 'Kostar Skald noko?', acceptedAnswer: { '@type': 'Answer', text: 'Nei.' } },
  ]);
  assert.equal(page?.inLanguage, 'nn');
  assert.ok(!graph().some((node) => node['@type'] === 'FAQPage'));
});

test('no text in the JSON-LD can close its script block', () => {
  const json = jsonLd({ name: '</script><script>alert(1)</script>' });
  assert.ok(!json.includes('<'));
  assert.deepEqual(JSON.parse(json), { name: '</script><script>alert(1)</script>' });
});
