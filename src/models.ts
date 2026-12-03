// The models the site compares (docs/research.md in icebit-no/skald, Models). Word errors per 100 words on FLEURS
// are the National Library's paper's, measured the same way for every model; a model measured any other way has no
// number here and is drawn without a bar. The models Skald offers also carry Skald's own measurement, one run for
// all three, which is never drawn on the paper's scale.

export const paperUrl = 'https://arxiv.org/abs/2402.01917';
export const nationalLibraryUrl = 'https://huggingface.co/NbAiLab';
/** The National Library's AI lab, which the point about Norwegian links to. */
export const nationalLibraryAiLabUrl = 'https://ai.nb.no/';
/**
 * Skald's own measurement: `skald bench` on Thomas's nynorsk test set, 60 sentences read with three microphones (USB,
 * built-in, about 1 m away), 180 takes and 1 893 words, on an Apple M4 Pro with 48 GB, 2026-12-02 (the research's
 * section The test set).
 */
export const ownMeasurementUrl = 'https://github.com/icebit-no/skald/blob/main/docs/research/nordlyd.md#the-test-set';

export interface OwnMeasurement {
  /** Word errors per 100 words on all 180 takes. */
  errors: number;
  /** Milliseconds of work per second of speech. */
  msPerSecond: number;
  /** The file Skald downloads, in GB. */
  download: number;
}

export interface Model {
  name: string;
  url: string;
  maker: 'Nasjonalbiblioteket' | 'OpenAI';
  /** Word errors per 100 words on FLEURS, from the paper; absent until the model is measured the same way. */
  fleurs?: number;
  /** The model's place among Skald's choices, said in its badge: the default, or a beta as Skald's settings mark it. */
  inSkald?: 'default' | 'beta';
  /** Skald's own measurement, for the models Skald offers. */
  own?: OwnMeasurement;
}

export const models: Model[] = [
  { name: 'NB-Whisper Large', url: 'https://huggingface.co/NbAiLab/nb-whisper-large', maker: 'Nasjonalbiblioteket', fleurs: 6.6, inSkald: 'default',
    own: { errors: 12.8, msPerSecond: 147, download: 3.1 } },
  { name: 'NB-Whisper Medium', url: 'https://huggingface.co/NbAiLab/nb-whisper-medium', maker: 'Nasjonalbiblioteket', fleurs: 7.2 },
  { name: 'NB-Whisper Small', url: 'https://huggingface.co/NbAiLab/nb-whisper-small', maker: 'Nasjonalbiblioteket', fleurs: 8.3 },
  { name: 'Whisper large-v3', url: 'https://huggingface.co/openai/whisper-large-v3', maker: 'OpenAI', fleurs: 10.4 },
  { name: 'NB-Whisper Base', url: 'https://huggingface.co/NbAiLab/nb-whisper-base', maker: 'Nasjonalbiblioteket', fleurs: 11.5 },
  { name: 'Whisper small', url: 'https://huggingface.co/openai/whisper-small', maker: 'OpenAI', fleurs: 29.6 },
  { name: 'NB-ASR Bokfink', url: 'https://huggingface.co/NbAiLab/nb-asr-qwen06b-bokfink02-beta', maker: 'Nasjonalbiblioteket', inSkald: 'beta',
    own: { errors: 10.8, msPerSecond: 29, download: 0.85 } },
  { name: 'Nordlyd 1.7B', url: 'https://huggingface.co/NbAiLab/nordlyd-asr-qwen17B-dec26preview', maker: 'Nasjonalbiblioteket', inSkald: 'beta',
    own: { errors: 8.8, msPerSecond: 56, download: 2.19 } },
];

/** Seconds of work for ten seconds of speech. */
export const tenSeconds = (own: OwnMeasurement) => (own.msPerSecond * 10) / 1000;

/** The value a full bar stands for: the largest number, rounded up to a whole ten. */
export const scaleMax = Math.ceil(Math.max(...models.map((m) => m.fleurs ?? 0)) / 10) * 10;
