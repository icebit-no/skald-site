// The clips of Skald's pill in src/media/, which the picture of the three systems shows. Each clip is three files:
// an animated AVIF, an animated WebP for browsers without animated AVIF, and a still WebP shown when reduced motion
// is asked for. A clip's files are named `<name>-<lang>.avif`, `<name>-<lang>.webp` and `<name>-<lang>-still.webp`,
// or without `-<lang>` for one that is the same in both languages. A clip is 944 × 200 px, twice the size it is
// drawn at.

export interface ClipFiles {
  avif?: string;
  webp: string;
  still: string;
}

/**
 * A clip's files in a language from the files there are (by name, as `files` maps them to their addresses), or
 * undefined while its animated WebP or its still is missing: a clip that is not there is not shown.
 */
export function clipFiles(files: Record<string, string>, name: string, lang: string): ClipFiles | undefined {
  for (const base of [`${name}-${lang}`, name]) {
    const webp = files[`${base}.webp`];
    const still = files[`${base}-still.webp`];
    if (webp && still) return { avif: files[`${base}.avif`], webp, still };
  }
  return undefined;
}
