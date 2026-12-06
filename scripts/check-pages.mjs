// Serves the built site in dist/ with Wrangler's `pages dev`, which routes and applies _headers as Cloudflare Pages
// does, and asks it for each kind of address: the two pages, a page with a trailing slash, an unknown address, a
// built asset and a clip, an icon, robots.txt, the sitemap and the install script. Fails on every answer that is not as described in
// README.md, Deploy. Needs Wrangler from deploy/ (npm ci --prefix deploy) and a build in dist/.
import { spawn } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import process from 'node:process';
import { setTimeout as sleep } from 'node:timers/promises';

const root = new URL('../', import.meta.url).pathname;
const wrangler = `${root}deploy/node_modules/.bin/wrangler`;
const port = Number(process.env.PORT ?? 8788);
const base = `http://127.0.0.1:${port}`;

if (!existsSync(wrangler)) {
  console.error('check-pages: Wrangler is not installed; run npm ci --prefix deploy first.');
  process.exit(1);
}

const assets = readdirSync(`${root}dist/_astro`);
const stylesheet = assets.find((name) => name.endsWith('.css'));
const clip = assets.find((name) => name.endsWith('.avif'));
const notFoundPage = readFileSync(`${root}dist/404.html`, 'utf8');

const server = spawn(wrangler, ['pages', 'dev', 'dist', '--ip', '127.0.0.1', '--port', String(port), '--show-interactive-dev-session=false', '--log-level', 'warn'], {
  cwd: root,
  env: { ...process.env, WRANGLER_SEND_METRICS: 'false' },
  stdio: ['ignore', 'inherit', 'inherit'],
});
const exited = new Promise((resolve) => server.once('exit', resolve));

const problems = [];
const problem = (where, text) => problems.push(`${where}: ${text}`);

/** The answer to a GET, without following a redirect. */
const get = (path) => fetch(`${base}${path}`, { redirect: 'manual' });

/** Checks the headers every answer carries, and its Cache-Control. */
function checkHeaders(path, response, cacheControl) {
  const has = (name, value) => {
    const actual = response.headers.get(name);
    if (value instanceof RegExp ? !value.test(actual ?? '') : actual !== value) problem(path, `${name} is ${actual ?? 'missing'}`);
  };
  has('content-security-policy', /^default-src 'none'; /);
  has('strict-transport-security', 'max-age=31536000');
  has('x-content-type-options', 'nosniff');
  has('x-frame-options', 'DENY');
  has('referrer-policy', 'no-referrer');
  has('permissions-policy', /^camera=\(\)/);
  has('cross-origin-opener-policy', 'same-origin');
  has('cross-origin-resource-policy', 'same-origin');
  has('cache-control', cacheControl);
  if (response.headers.has('access-control-allow-origin')) problem(path, 'has Access-Control-Allow-Origin');
}

async function check() {
  for (const [path, lang] of [['/', 'nn'], ['/nb', 'nb']]) {
    const response = await get(path);
    if (response.status !== 200) problem(path, `answered ${response.status}, not 200`);
    if (!(await response.text()).includes(`<html lang="${lang}"`)) problem(path, `is not the page in ${lang}`);
    checkHeaders(path, response, 'no-cache, no-transform');
  }

  // Addresses have no trailing slash: one with a slash, or with .html, is sent once to the address without it.
  for (const [path, target] of [['/nb/', '/nb'], ['/nb.html', '/nb'], ['/index.html', '/']]) {
    const response = await get(path);
    const location = response.headers.get('location');
    if (![301, 308].includes(response.status) || location !== target) problem(path, `answered ${response.status} to ${location}, not a redirect to ${target}`);
  }

  // Pages answers a 404 with Cache-Control: no-store of its own, whatever _headers says.
  const missing = await get('/finst-ikkje');
  if (missing.status !== 404) problem('/finst-ikkje', `answered ${missing.status}, not 404`);
  if ((await missing.text()) !== notFoundPage) problem('/finst-ikkje', 'is not the 404 page');
  checkHeaders('/finst-ikkje', missing, 'no-store');

  for (const [path, type] of [[`/_astro/${stylesheet}`, 'text/css'], [`/_astro/${clip}`, 'image/avif']]) {
    const response = await get(path);
    if (response.status !== 200) problem(path, `answered ${response.status}, not 200`);
    if (!response.headers.get('content-type')?.startsWith(type)) problem(path, `is ${response.headers.get('content-type')}, not ${type}`);
    checkHeaders(path, response, 'public, max-age=31536000, immutable');
    await response.arrayBuffer();
  }

  for (const [path, type] of [['/icon-32.png', 'image/png'], ['/robots.txt', 'text/plain'], ['/sitemap.xml', 'application/xml'], ['/install.sh', 'text/plain; charset=utf-8']]) {
    const response = await get(path);
    if (response.status !== 200) problem(path, `answered ${response.status}, not 200`);
    if (!response.headers.get('content-type')?.startsWith(type)) problem(path, `is ${response.headers.get('content-type')}, not ${type}`);
    checkHeaders(path, response, 'no-cache, no-transform');
    await response.arrayBuffer();
  }
}

try {
  const deadline = Date.now() + 60_000;
  for (;;) {
    const ready = await get('/').then((response) => response.arrayBuffer().then(() => true), () => false);
    if (ready) break;
    if (Date.now() > deadline || server.exitCode !== null) throw new Error('wrangler pages dev did not answer within a minute');
    await sleep(500);
  }
  await check();
} catch (error) {
  problem('check-pages', error instanceof Error ? error.message : String(error));
} finally {
  server.kill('SIGTERM');
  await Promise.race([exited, sleep(5_000)]);
}

if (problems.length > 0) {
  console.error(`check-pages: ${problems.length} problem(s)\n${problems.map((p) => `  ${p}`).join('\n')}`);
  process.exit(1);
}

console.log('check-pages: / and /nb answer 200, a trailing slash or .html is sent to the address without it, an unknown address gets the 404 page, robots.txt, sitemap.xml and install.sh are served with their types, and every answer carries the content security policy and its Cache-Control.');
