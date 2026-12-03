// The clips the picture of the three systems shows (src/clips.ts, src/media/).
import assert from 'node:assert/strict';
import { readdirSync, statSync } from 'node:fs';
import { test } from 'node:test';
import { clipFiles } from './clips.ts';

const dir = new URL('./media/', import.meta.url);
const files = Object.fromEntries(readdirSync(dir).map((name) => [name, name]));

test('System on macOS and on Windows has its clip in both languages, and the picture it was recorded over is there', () => {
  for (const [system, picture] of [['macos', 'macos-dusk.webp'], ['windows', 'windows-desk.webp']]) {
    for (const lang of ['nn', 'nb']) {
      const base = `system-${system}-${lang}`;
      assert.deepEqual(clipFiles(files, `system-${system}`, lang), { avif: `${base}.avif`, webp: `${base}.webp`, still: `${base}-still.webp` });
    }
    assert.ok(files[picture], picture);
  }
});

test('System on Omarchy has its clip in both languages', () => {
  for (const lang of ['nn', 'nb']) {
    const found = clipFiles(files, 'system-omarchy', lang);
    assert.deepEqual(found, { avif: `system-omarchy-${lang}.avif`, webp: `system-omarchy-${lang}.webp`, still: `system-omarchy-${lang}-still.webp` });
  }
});

test('a clip without its still is not there, and one clip can serve both languages', () => {
  assert.equal(clipFiles({ 'system-windows-nn.webp': 'a' }, 'system-windows', 'nn'), undefined, 'no still');
  const shared = { 'system-omarchy.webp': 'w', 'system-omarchy-still.webp': 's' };
  assert.deepEqual(clipFiles(shared, 'system-omarchy', 'nb'), { avif: undefined, webp: 'w', still: 's' });
});

test('every file in src/media is used by the page and is small', () => {
  const used = /^(system-(macos|windows|omarchy)-(nn|nb)(-still)?\.(avif|webp)|macos-dusk\.webp|windows-desk\.webp|share-(nn|nb)\.png)$/;
  for (const name of Object.keys(files)) {
    assert.match(name, used, `${name} is not a file the page shows`);
    const size = statSync(new URL(name, dir)).size;
    assert.ok(size < 600_000, `${name} is ${Math.round(size / 1000)} kB`);
  }
});
