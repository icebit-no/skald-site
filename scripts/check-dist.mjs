// Checks the built site in dist/ for what the content security policy, the two languages, the links and Cloudflare
// Pages need, and fails the build on every problem it finds, in fragments as well as in pages.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import process from 'node:process';
import config from '../astro.config.mjs';

const dist = new URL('../dist/', import.meta.url).pathname;
const site = config.site;

const files = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : [path];
  });

const all = files(dist);
const pages = all.filter((f) => f.endsWith('.html')).map((f) => '/' + relative(dist, f).split(sep).join('/'));
const html = new Map(pages.map((page) => [page, readFileSync(join(dist, page), 'utf8')]));
const problems = [];
const problem = (where, text) => problems.push(`${where}: ${text}`);

/** A page's text as a reader sees it: no scripts, no tags, entities read, white space run together. */
function visibleText(page) {
  const entities = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", '#x27': "'" };
  return page
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&(amp|lt|gt|quot|#39|#x27);/g, (_, name) => entities[name])
    .replace(/\s+/g, ' ');
}

/** The address a page file is served at: /index.html is /, /nb.html is /nb. */
const address = (page) => (page === '/index.html' ? '/' : page.replace(/\.html$/, ''));
const pageAt = new Map(pages.map((page) => [address(page), page]));
const ids = new Map(pages.map((page) => [page, new Set([...html.get(page).matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))]));

/** Why an internal link leads nowhere, or null when it leads to a built page, a fragment on one, or a file. */
function deadLink(from, url) {
  const [beforeHash, fragment] = url.split('#');
  const path = decodeURI(beforeHash.split('?')[0]);
  const target = path === '' ? from : pageAt.get(path);
  if (!target) {
    const file = join(dist, path);
    return path !== '/' && existsSync(file) && statSync(file).isFile() ? null : 'which is not built';
  }

  if (fragment && !ids.get(target).has(decodeURIComponent(fragment))) return `but ${address(target)} has no id="${fragment}"`;
  return null;
}

for (const page of pages) {
  const text = html.get(page);
  // A JSON-LD block is the one inline script allowed: it is data for search engines, which browsers never run, so the
  // content security policy does not apply to it. Only that exact tag passes, and its content must be JSON.
  for (const tag of text.match(/<script\b[^>]*>/g) ?? []) {
    if (!/\ssrc=/.test(tag) && tag !== '<script type="application/ld+json">') problem(page, `inline script ${tag}`);
  }
  for (const [, json] of text.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    let data;
    try {
      data = JSON.parse(json);
    } catch (error) {
      problem(page, `JSON-LD that is not JSON: ${error.message}`);
      continue;
    }
    // Search engines take FAQPage data only when the page shows each question and answer as it stands there.
    const visible = visibleText(text);
    for (const faq of (data['@graph'] ?? [data]).filter((node) => node['@type'] === 'FAQPage')) {
      for (const { name, acceptedAnswer } of faq.mainEntity ?? []) {
        for (const said of [name, acceptedAnswer?.text]) {
          if (!said || !visible.includes(said)) problem(page, `FAQPage says «${said}», which the page does not show`);
        }
      }
    }
  }
  if (/<style\b/.test(text)) problem(page, 'inline <style>');
  if (/<[a-z][^>]*\sstyle=/i.test(text)) problem(page, 'style attribute');
  if (!/<html lang="(nn|nb)"/.test(text)) problem(page, 'no lang="nn" or lang="nb" on <html>');

  for (const [, attr, url] of text.matchAll(/\s(href|src)="([^"]*)"/g)) {
    if (/^(https?:)?\/\//.test(url)) {
      // Only links may point elsewhere; nothing is loaded from elsewhere.
      const escaped = url.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const isLoad = attr === 'src' || new RegExp(`<link[^>]*rel="(stylesheet|preload|icon|apple-touch-icon|modulepreload)"[^>]*href="${escaped}"`).test(text);
      if (isLoad) problem(page, `loads ${url} from another host`);
      continue;
    }
    if (url.startsWith('/') || url.startsWith('#')) {
      const why = deadLink(page, url);
      if (why) problem(page, `links to ${url}, ${why}`);
    }
  }

  // Each page names its own address on the site as canonical, and its two languages and the default (nynorsk) as
  // alternates; the 404 page names none of them and asks not to be indexed. An ordinary page may still ask not to be
  // indexed (an open but unlisted page, such as /stats): it then keeps its canonical and alternates, but is left out
  // of the sitemap below, so a page is in the sitemap exactly when it does not ask to stay out of search.
  const canonicals = [...text.matchAll(/<link rel="canonical" href="([^"]*)"/g)].map((m) => m[1]);
  const alternates = new Map([...text.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]*)"/g)].map((m) => [m[1], m[2]]));
  if (page === '/404.html') {
    if (canonicals.length > 0 || alternates.size > 0) problem(page, 'names a canonical or alternate address, which it does not have');
    if (!text.includes('<meta name="robots" content="noindex">')) problem(page, 'does not ask search engines not to index it');
  } else {
    const isNb = page === '/nb.html' || page.startsWith('/nb/');
    const other = isNb ? (page === '/nb.html' ? '/index.html' : page.slice(3)) : page === '/index.html' ? '/nb.html' : `/nb${page}`;
    if (!html.has(other)) problem(page, `has no page in the other language (${other})`);
    const [nn, nb] = isNb ? [other, page] : [page, other];
    const expected = { nn: new URL(address(nn), site).href, nb: new URL(address(nb), site).href };
    if (canonicals.length !== 1 || canonicals[0] !== new URL(address(page), site).href) {
      problem(page, `has canonical ${canonicals.join(', ') || 'none'}, not ${new URL(address(page), site).href}`);
    }
    for (const [hreflang, href] of [['nn', expected.nn], ['nb', expected.nb], ['x-default', expected.nn]]) {
      if (alternates.get(hreflang) !== href) problem(page, `has <link rel="alternate" hreflang="${hreflang}"> ${alternates.get(hreflang) ?? 'missing'}, not ${href}`);
    }
  }
}

// sitemap.xml lists every page by its canonical address, the 404 page and any page that asks not to be indexed left
// out, and robots.txt names it.
const sitemapFile = join(dist, 'sitemap.xml');
const noindex = (page) => html.get(page).includes('<meta name="robots" content="noindex">');
if (!existsSync(sitemapFile)) {
  problem('sitemap.xml', 'is missing');
} else {
  const listed = [...readFileSync(sitemapFile, 'utf8').matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1]).sort();
  const indexed = pages.filter((page) => page !== '/404.html' && !noindex(page)).map((page) => new URL(address(page), site).href).sort();
  if (listed.join(' ') !== indexed.join(' ')) problem('sitemap.xml', `lists ${listed.join(', ')}, not ${indexed.join(', ')}`);
}
const robotsFile = join(dist, 'robots.txt');
const sitemapLine = `Sitemap: ${new URL('/sitemap.xml', site).href}`;
if (!existsSync(robotsFile) || !readFileSync(robotsFile, 'utf8').split('\n').includes(sitemapLine)) {
  problem('robots.txt', `does not say ${sitemapLine}`);
}

for (const css of all.filter((f) => f.endsWith('.css'))) {
  for (const [, url] of readFileSync(css, 'utf8').matchAll(/url\(\s*["']?([^"')]+)/g)) {
    if (/^(https?:)?\/\//.test(url)) problem(relative(dist, css), `loads ${url} from another host`);
  }
}

// The policy refuses style attributes that a script writes into markup, too: scripts set styles through the DOM.
for (const js of all.filter((f) => f.endsWith('.js'))) {
  if (/\sstyle=\\?["'`]/.test(readFileSync(js, 'utf8'))) problem(relative(dist, js), 'writes a style attribute into markup');
}

// How Cloudflare Pages serves dist/ (https://developers.cloudflare.com/pages/configuration/serving-pages/): a page at
// name.html is served at /name, with /name/ and /name.html sent there, while name/index.html would be served at
// /name/ with /name sent there. Without a top-level 404.html Pages answers every unknown address with index.html and
// a 200. A _worker.js or functions/ would take the requests over, and _headers does not apply to their responses.
for (const page of pages) {
  if (page !== '/index.html' && page.endsWith('/index.html')) problem(page, 'would be served at a trailing slash; build pages as name.html');
}
if (!html.has('/404.html')) problem('/404.html', 'is missing, so Pages would answer every unknown address with the front page and a 200');
for (const name of ['_worker.js', 'functions']) {
  if (existsSync(join(dist, name))) problem(name, 'would take the requests over from the static files, and _headers would not apply');
}

// public/_headers, the headers Pages sends: the content security policy and the other headers with every response,
// and the two cache rules. Pages ignores a rule it cannot read, so the file is read here the way Pages reads it
// (https://developers.cloudflare.com/pages/configuration/headers/).
const headersFile = join(dist, '_headers');
/** @type {{ url: string, set: Map<string, string>, unset: Set<string> }[]} */
const rules = [];
if (!existsSync(headersFile)) {
  problem('_headers', 'is missing, so Pages would send no content security policy');
} else {
  for (const [index, line] of readFileSync(headersFile, 'utf8').split('\n').entries()) {
    const where = `_headers:${index + 1}`;
    if (line.length > 2000) problem(where, 'is longer than the 2,000 characters Pages reads');
    if (line.trim() === '' || line.trim().startsWith('#')) continue;
    if (!/^\s/.test(line)) {
      rules.push({ url: line.trim(), set: new Map(), unset: new Set() });
      continue;
    }
    const rule = rules.at(-1);
    const unset = line.trim().match(/^!\s+([\w-]+)$/);
    const set = line.trim().match(/^([\w-]+):\s*(.+)$/);
    if (!rule) problem(where, 'is a header before any address');
    else if (unset) rule.unset.add(unset[1].toLowerCase());
    else if (set && rule.set.has(set[1].toLowerCase())) problem(where, `sets ${set[1]} twice in one rule`);
    else if (set) rule.set.set(set[1].toLowerCase(), set[2].trim());
    else problem(where, `is neither "Name: value" nor "! Name": ${line.trim()}`);
  }
  if (rules.length > 100) problem('_headers', `has ${rules.length} rules; Pages reads at most 100`);

  const everyResponse = rules.find((rule) => rule.url === '/*');
  const astro = rules.find((rule) => rule.url === '/_astro/*');
  if (rules[0] !== everyResponse) problem('_headers', 'does not start with the rule for /*, which every other rule builds on');
  if (everyResponse) {
    const policy = everyResponse.set.get('content-security-policy') ?? '';
    const sources = policy.split(';').flatMap((directive) => directive.trim().split(/\s+/).slice(1));
    if (!policy.startsWith("default-src 'none'")) problem('_headers', "/* has no content security policy starting with default-src 'none'");
    for (const source of sources.filter((s) => s !== "'self'" && s !== "'none'")) {
      problem('_headers', `the content security policy allows ${source}; the site allows only 'self'`);
    }
    for (const directive of ['script-src', 'style-src', 'img-src', 'font-src', 'base-uri', 'form-action', 'frame-ancestors']) {
      if (!new RegExp(`(^|;)\\s*${directive}\\s`).test(policy)) problem('_headers', `the content security policy has no ${directive}`);
    }
    const expected = {
      'strict-transport-security': 'max-age=31536000',
      'x-content-type-options': 'nosniff',
      'x-frame-options': 'DENY',
      'referrer-policy': 'no-referrer',
      'cross-origin-opener-policy': 'same-origin',
      'cross-origin-resource-policy': 'same-origin',
      'cache-control': 'no-cache, no-transform',
    };
    for (const [name, value] of Object.entries(expected)) {
      if (everyResponse.set.get(name) !== value) problem('_headers', `/* does not set ${name}: ${value}`);
    }
    if (!everyResponse.set.has('permissions-policy')) problem('_headers', '/* sets no permissions-policy');
    if (!everyResponse.unset.has('access-control-allow-origin')) problem('_headers', "/* does not take off Pages' Access-Control-Allow-Origin: *");
    // A header that /* sets and a later rule sets again is joined to it with a comma, unless the later rule takes it
    // off first.
    for (const rule of rules.slice(1)) {
      for (const name of rule.set.keys()) {
        if (everyResponse.set.has(name) && !rule.unset.has(name)) problem('_headers', `${rule.url} sets ${name} without taking off the one /* sets`);
      }
    }
  }
  if (astro?.set.get('cache-control') !== 'public, max-age=31536000, immutable') {
    problem('_headers', '/_astro/* does not set Cache-Control: public, max-age=31536000, immutable');
  }
}

if (problems.length > 0) {
  console.error(`check-dist: ${problems.length} problem(s)\n${problems.map((p) => `  ${p}`).join('\n')}`);
  process.exit(1);
}

console.log(`check-dist: ${pages.length} pages, both languages, each with its canonical and alternate addresses, all in sitemap.xml; no inline script or style but JSON-LD, whose questions the page shows; nothing from other hosts, every internal link and fragment leads somewhere; _headers has the content security policy and the cache rules in ${rules.length} rules.`);
