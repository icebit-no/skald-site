// Run with `npm test` (Node's own test runner; Node runs TypeScript files as they are).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { toRunes } from './runes.ts';
import { buyMeACoffeeUrl, t } from './i18n/ui.ts';
import { formatDecimal } from './i18n/languages.ts';
import { models } from './models.ts';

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
  const waiting = (path: string) => path === '.note.signature' && t('nn').note.paragraphs.length === 0;
  for (const [path, text] of [...nn, ...nb]) {
    if (!waiting(path)) assert.notEqual(text.trim(), '', `${path} is empty`);
  }
});

test("Thomas's note is written in both languages or in neither, signed «Helsing Thomas» without a date", () => {
  for (const lang of ['nn', 'nb'] as const) {
    const note = t(lang).note;
    if (note.paragraphs.length === 0) {
      assert.equal(note.signature, '', `${lang}: a signature without a note`);
      continue;
    }
    assert.equal(note.signature, 'Helsing Thomas', `${lang}: the signature`);
    assert.ok(!('date' in note), `${lang}: the note carries no date`);
  }
  assert.deepEqual(t('nb').note, t('nn').note, 'both pages show the same note, in Thomas\'s nynorsk');
});

test("Thomas's note says Skald is free, and leaves the coffee to the link under it", () => {
  for (const lang of ['nn', 'nb'] as const) {
    const { note, noteCoffee } = t(lang);
    if (note.paragraphs.length === 0) continue;
    assert.equal(note.paragraphs.at(-1), 'Skald er gratis og blir verande gratis.', `${lang}: the last paragraph`);
    for (const paragraph of note.paragraphs) assert.doesNotMatch(paragraph, /kaffi/i, `${lang}: ${paragraph}`);
    assert.match(noteCoffee, /kaffi/, `${lang}: the link`);
  }
  assert.notEqual(buyMeACoffeeUrl, '', 'the link under the note has an address');
});

test('the site says «AI», never «KI»', () => {
  for (const lang of ['nn', 'nb'] as const) {
    for (const [path, text] of leaves(t(lang))) assert.doesNotMatch(text, /\bKI\b/, `${lang}${path}`);
  }
});

test('the text is «satt inn», never «limt inn»', () => {
  for (const lang of ['nn', 'nb'] as const) {
    for (const [path, text] of leaves(t(lang))) assert.doesNotMatch(text, /\blim(e|er|t|te)\b/i, `${lang}${path}`);
  }
});

test('the fold in «Sagaen» counts the older releases, one in the singular', () => {
  assert.equal(t('nn').sagaOlder(1), '1 eldre versjon');
  assert.equal(t('nn').sagaOlder(5), '5 eldre versjonar');
  assert.equal(t('nb').sagaOlder(1), '1 eldre versjon');
  assert.equal(t('nb').sagaOlder(5), '5 eldre versjoner');
});

test('the title is the same words on both pages', () => {
  assert.equal(t('nb').title, t('nn').title);
});

test('«Spørsmål og svar» has four to six questions in each language', () => {
  for (const lang of ['nn', 'nb'] as const) {
    const { length } = t(lang).faq;
    assert.ok(length >= 4 && length <= 6, `${lang}: ${length} questions`);
  }
});

test('no text names Skald\'s pill «overlegget»', () => {
  for (const lang of ['nn', 'nb'] as const) {
    for (const [path, text] of leaves(t(lang))) assert.doesNotMatch(text, /overlegg/i, `${lang}${path}`);
  }
});

test('the point about Norwegian quotes the paper\'s numbers as the table has them', () => {
  const errors = (name: string) => formatDecimal(models.find((model) => model.name === name)!.fleurs!);
  for (const lang of ['nn', 'nb'] as const) {
    const { text } = t(lang).points.norwegian;
    assert.ok(text.includes(`NB-Whisper Large ${errors('NB-Whisper Large')} `), `${lang}: NB-Whisper Large`);
    assert.match(text, new RegExp(`Whisper large-v3 [^.]* ${errors('Whisper large-v3')} `), `${lang}: Whisper large-v3`);
  }
});

test('every model Skald offers has a badge in both languages', () => {
  for (const lang of ['nn', 'nb'] as const) {
    for (const model of models) if (model.inSkald) assert.ok(t(lang).modelBadges[model.inSkald], `${lang}: ${model.name}`);
  }
});

test("Skald's own measurement covers the models Skald offers and no other", () => {
  for (const model of models) assert.equal(Boolean(model.own), Boolean(model.inSkald), model.name);
});

test("the link to Buy Me a Coffee is unset or leads to a page of its own there", () => {
  if (buyMeACoffeeUrl !== '') assert.match(buyMeACoffeeUrl, /^https:\/\/(www\.)?buymeacoffee\.com\/[\w.-]+$/);
});
