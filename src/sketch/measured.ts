// Skald's own measurement of the three models it offers, for the sketches of the models section. Every number is
// from one run in icebit-no/skald's docs/research/nordlyd.md (section The test set, and Borrowed words): `skald bench`
// on Thomas's nynorsk test set, 60 sentences read with three microphones (USB, built-in, about 1 m away), 180 takes,
// 16.3 minutes, 1 893 words, on an Apple M4 Pro with 48 GB under macOS 26.7.3, 2026-12-02, greedy, no Kenningar.
// It is not the National Library's FLEURS measurement and is never drawn on its scale.

export const researchUrl = 'https://github.com/icebit-no/skald/blob/main/docs/research/nordlyd.md';

export interface Measured {
  /** The model's name as src/models.ts has it. */
  name: string;
  /** The file Skald downloads, in GB. */
  download: number;
  /** Word errors per 100 words on all 180 takes. */
  errors: number;
  /** Word errors per 100 words on the 60 takes read about 1 m away. */
  atDistance: number;
  /** Milliseconds of work per second of speech. */
  msPerSecond: number;
  /** The 33 English stems with nynorsk endings in the set («merga», «pull-requesten»), how many were written as said. */
  borrowed: number;
}

export const measured: Measured[] = [
  { name: 'NB-Whisper Large', download: 3.1, errors: 12.8, atDistance: 22.2, msPerSecond: 147, borrowed: 16 },
  { name: 'NB-ASR Bokfink', download: 0.85, errors: 10.8, atDistance: 19.0, msPerSecond: 29, borrowed: 7 },
  { name: 'Nordlyd 1.7B', download: 2.19, errors: 8.8, atDistance: 12.2, msPerSecond: 56, borrowed: 10 },
];

export const borrowedTotal = 33;

/** Seconds of work for ten seconds of speech. */
export const tenSeconds = (m: Measured) => (m.msPerSecond * 10) / 1000;

const decimal = (value: number, digits: number) =>
  value.toLocaleString('nn-NO', { minimumFractionDigits: digits, maximumFractionDigits: digits });
export const gb = (value: number) => `${decimal(value, value < 1 ? 2 : 1)} GB`;
export const seconds = (value: number) => `${decimal(value, 1)} s`;
export const per100 = (value: number) => decimal(value, 1);

export const howMeasured =
  'Skald si eiga måling: Thomas les 60 nynorske setningar med tre mikrofonar (USB, innebygd og om lag 1 m unna), 180 opptak og 1 893 ord, skrivne med skald bench på ein Mac med M4 Pro og 48 GB minne, 2. desember 2026. Ho er ikkje den same som målinga til Nasjonalbiblioteket over, så tala kan ikkje samanliknast med dei.';
