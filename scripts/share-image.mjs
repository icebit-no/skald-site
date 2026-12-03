// Makes the picture a link to the site is shown with, src/media/share-nn.png and share-nb.png: the hero of the built
// site in dist/ at 1200 × 630 px, standing still as for reduced motion, without the language switch and the
// download buttons. Run it after `npm run build` whenever the hero changes:
//
//   node scripts/share-image.mjs
//
// Needs Google Chrome (or CHROME=/path/to/chrome) and, to bring each picture down to 256 colours, ImageMagick's
// `magick`; the lino print has few colours, so the picture looks the same at a third of the size.
import { spawn, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';
import process from 'node:process';
import { setTimeout as sleep } from 'node:timers/promises';

const root = new URL('../', import.meta.url).pathname;
const dist = join(root, 'dist');
const chromePath = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const [width, height] = [1200, 630];
const hide = '.hero .lang, .hero .cta { display: none !important; }';
const types = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
};

// dist/ as Pages serves it, for the two pages and their assets.
const server = createServer((request, response) => {
  const path = new URL(request.url, 'http://localhost').pathname;
  const file = path === '/' ? '/index.html' : extname(path) ? path : `${path}.html`;
  try {
    const body = readFileSync(join(dist, file));
    response.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' }).end(body);
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;

const profile = mkdtempSync(join(tmpdir(), 'skald-share-'));
const chromeArgs = ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--hide-scrollbars'];
const chrome = spawn(chromePath, [...chromeArgs, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const endpoint = await new Promise((resolve, reject) => {
  let output = '';
  chrome.stderr.on('data', (chunk) => {
    output += chunk;
    const match = output.match(/DevTools listening on (ws:\S+)/);
    if (match) resolve(match[1]);
  });
  chrome.once('exit', () => reject(new Error(`Chrome exited before it listened: ${output}`)));
});

// Chrome's DevTools protocol over its WebSocket: one browser session, one page target.
const socket = new WebSocket(endpoint);
await new Promise((resolve) => socket.addEventListener('open', resolve, { once: true }));
let lastId = 0;
const waiting = new Map();
socket.addEventListener('message', (event) => {
  const message = JSON.parse(event.data);
  if (waiting.has(message.id)) {
    const { resolve, reject } = waiting.get(message.id);
    waiting.delete(message.id);
    if (message.error) reject(new Error(message.error.message));
    else resolve(message.result);
  }
});
const send = (method, params = {}, sessionId) =>
  new Promise((resolve, reject) => {
    const id = ++lastId;
    waiting.set(id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params, sessionId }));
  });

const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
const page = (method, params) => send(method, params, sessionId);
await page('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
await page('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });

try {
  for (const [lang, path] of [['nn', '/'], ['nb', '/nb']]) {
    await page('Page.navigate', { url: `${base}${path}` });
    await sleep(1500);
    // The hero draws its print for the size it is given, so it is told to draw again once the buttons are gone.
    await page('Runtime.evaluate', {
      expression: `(async () => {
        await document.fonts.ready;
        const style = document.createElement('style');
        style.textContent = ${JSON.stringify(hide)};
        document.head.append(style);
        window.dispatchEvent(new Event('resize'));
      })()`,
      awaitPromise: true,
    });
    await sleep(1000);
    const clip = { x: 0, y: 0, width, height, scale: 1 };
    const { data } = await page('Page.captureScreenshot', { format: 'png', clip });
    const out = join(root, `src/media/share-${lang}.png`);
    writeFileSync(out, Buffer.from(data, 'base64'));
    const reduced = spawnSync('magick', [out, '-strip', '-colors', '256', `PNG8:${out}`], { stdio: 'inherit' });
    console.log(`share-image: ${out}${reduced.status === 0 ? ', in 256 colours' : ', in full colour (no magick)'}`);
  }
} finally {
  socket.close();
  server.close();
  const exited = new Promise((resolve) => (chrome.exitCode !== null ? resolve() : chrome.once('exit', resolve)));
  chrome.kill();
  await exited;
  rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
}
