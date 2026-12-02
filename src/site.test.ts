// Run with `npm test` (Node's own test runner; Node runs TypeScript files as they are).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { toRunes } from './runes.ts';
import { t } from './i18n/ui.ts';

test('the rune table writes the taglines as the hero carves them', () => {
  assert.equal(toRunes('Du snakkar. Skalden skriv.'), 'ᛏᚢ᛫ᛋᚾᛅᚴᚴᛅᚱ᛫ᛋᚴᛅᛚᛏᛁᚾ᛫ᛋᚴᚱᛁᚢ');
  assert.equal(toRunes('Du snakker. Skalden skriver.'), 'ᛏᚢ᛫ᛋᚾᛅᚴᚴᛁᚱ᛫ᛋᚴᛅᛚᛏᛁᚾ᛫ᛋᚴᚱᛁᚢᛁᚱ');
});

test('the rune table covers æ, ø and å', () => {
  assert.equal(toRunes('Lærer orda'), 'ᛚᛅᚱᛁᚱ᛫ᚢᚱᛏᛅ');
  assert.equal(toRunes('Søk på'), 'ᛋᚢᚴ᛫ᛒᚬ');
});

/** Every leaf of a text tree, by its path: a string, or a function's result for a sample argument. */
function leaves(value: unknown, path = ''): Map<string, string> {
  if (typeof value === 'string') return new Map([[path, value]]);
  if (typeof value === 'function') return new Map([[path, String(value('macOS'))]]);
  const entries = Object.entries(value as object).flatMap(([key, child]) => [...leaves(child, `${path}.${key}`)]);
  return new Map(entries);
}

test('nynorsk and bokmål have the same texts, none of them empty', () => {
  const nn = leaves(t('nn'));
  const nb = leaves(t('nb'));
  assert.deepEqual([...nb.keys()], [...nn.keys()]);
  // Thomas's note may wait, in both languages at once; its signature is empty only while it has no paragraphs.
  const waiting = (path: string) => /^\.note\.(name|place|date)$/.test(path) && t('nn').note.paragraphs.length === 0;
  for (const [path, text] of [...nn, ...nb]) {
    if (!waiting(path)) assert.notEqual(text.trim(), '', `${path} is empty`);
  }
});

test("Thomas's note is written in both languages or in neither, and dated", () => {
  for (const lang of ['nn', 'nb'] as const) {
    const note = t(lang).note;
    if (note.paragraphs.length === 0) {
      assert.deepEqual([note.name, note.place, note.date], ['', '', ''], `${lang}: a signature without a note`);
      continue;
    }
    assert.match(note.date, /^\d{4}-\d{2}-\d{2}$/, `${lang}: the date is written YYYY-MM-DD`);
    assert.ok(!Number.isNaN(new Date(note.date).getTime()), `${lang}: ${note.date} is not a date`);
  }
  assert.equal(t('nb').note.date, t('nn').note.date, 'the two languages carry the same date');
});
