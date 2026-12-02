// The clips «Slik verkar det» shows, from src/media/. Each clip is three files: an animated AVIF, an animated WebP
// for browsers without animated AVIF, and a still WebP shown when reduced motion is asked for. A clip's files are
// named `<name>-<lang>.avif`, `<name>-<lang>.webp` and `<name>-<lang>-still.webp`, or without `-<lang>` for one that
// is the same in both languages. The pill clips are 944 × 200 px, drawn at twice their size on the page.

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

/** The overlay's themes, in the order the settings window has them; their texts are `themes` in src/i18n/ui.ts. */
export const themeClips = ['theme-runepinne', 'theme-smidd-jern', 'theme-rund'];

/**
 * System's look on each system, as Skald's main branch draws it (docs/design.md, Overlay). A look is shown once its
 * clip is in src/media/ (`system-windows-nn.webp` and so on); its texts are `systemLooks` in src/i18n/ui.ts. Width
 * and height are the clip's in CSS pixels, half the file's.
 */
export const systemLooks = [
  { id: 'macos', clip: 'system-macos', width: 472, height: 100 },
  { id: 'windows', clip: 'system-windows', width: 472, height: 100 },
  { id: 'omarchy', clip: 'system-omarchy', width: 472, height: 100 },
] as const;
