// The clips «Slik verkar det» shows (src/showcase.ts, src/media/).
import assert from 'node:assert/strict';
import { readdirSync, statSync } from 'node:fs';
import { test } from 'node:test';
import { clipFiles, systemLooks, themeClips } from './showcase.ts';
import { t } from './i18n/ui.ts';

const dir = new URL('./media/', import.meta.url);
const files = Object.fromEntries(readdirSync(dir).map((name) => [name, name]));

test('the take, each theme and System on macOS have their clips in both languages', () => {
  for (const lang of ['nn', 'nb']) {
    for (const clip of ['take', ...themeClips, 'system-macos']) {
      const found = clipFiles(files, clip, lang);
      assert.deepEqual(found, { avif: `${clip}-${lang}.avif`, webp: `${clip}-${lang}.webp`, still: `${clip}-${lang}-still.webp` });
    }
    assert.ok(files[`settings-${lang}.webp`], `settings-${lang}.webp`);
  }
  assert.equal(t('nn').themes.length, themeClips.length);
});

test("a look whose clip is not there is not shown, and one clip can serve both languages", () => {
  assert.equal(clipFiles({ 'system-windows-nn.webp': 'a' }, 'system-windows', 'nn'), undefined, 'no still');
  const shared = { 'system-omarchy.webp': 'w', 'system-omarchy-still.webp': 's' };
  assert.deepEqual(clipFiles(shared, 'system-omarchy', 'nb'), { avif: undefined, webp: 'w', still: 's' });
  for (const look of systemLooks) assert.ok(t('nb').systemLooks[look.id].name, look.id);
});

test('every file in src/media is small', () => {
  for (const name of Object.keys(files)) {
    const size = statSync(new URL(name, dir)).size;
    assert.ok(size < 600_000, `${name} is ${Math.round(size / 1000)} kB`);
  }
});
