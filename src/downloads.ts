// What the download button and the install commands offer: the release they follow, its file for each system, and
// the packages. Kept free of Astro and Node so the tests can run it on the fixtures in src/fixtures/.
import type { Release } from './releases.ts';

export type SystemId = 'macos' | 'windows' | 'linux';

export const systems: { id: SystemId; name: string }[] = [
  { id: 'macos', name: 'macOS' },
  { id: 'windows', name: 'Windows' },
  { id: 'linux', name: 'Linux' },
];

/**
 * Whether a package is there to install. winget waits for Microsoft to accept a pull request to winget-pkgs, and
 * skald-bin for an AUR account (AUR takes no new accounts for now): until the lead turns its flag on, a package is
 * shown marked «kjem seinare». Homebrew's tap and Scoop's bucket come with the first release.
 */
export const packageReady = {
  homebrew: true,
  winget: false,
  scoop: true,
  aur: false,
};

export type PackageId = keyof typeof packageReady;

/** The packages for each system, in the order Skald's plan names them (docs/plan.md, D-14). */
export const packages: Record<SystemId, { id: PackageId; tool: string; lines: string[] }[]> = {
  macos: [{ id: 'homebrew', tool: 'Homebrew', lines: ['brew install --cask icebit-no/tap/skald'] }],
  windows: [
    { id: 'winget', tool: 'winget', lines: ['winget install Icebit.Skald'] },
    {
      id: 'scoop',
      tool: 'Scoop',
      lines: ['scoop bucket add icebit https://github.com/icebit-no/scoop-bucket', 'scoop install icebit/skald'],
    },
  ],
  linux: [{ id: 'aur', tool: 'AUR', lines: ['yay -S skald-bin'] }],
};

/**
 * The line that installs Skald from a terminal where the site has a script for the system (public/install.sh): it
 * puts the release in the user's own folder, where Skald updates itself. Offered once the release has the system's
 * file, which the script installs.
 */
export const installScripts: Partial<Record<SystemId, string>> = {
  linux: 'curl -fsSL https://skald.icebit.app/install.sh | sh',
};

export interface Download {
  file: string;
  url: string;
  /**
   * What the file is: a Mac disk image, opened and Skald dragged to Applications; a Windows setup, run; or an
   * archive, unpacked.
   */
  form: 'image' | 'setup' | 'archive';
}

export interface CurrentRelease {
  /** The version without its v: 1.0.0. */
  version: string;
  url: string;
  /** The release's file for each system, where it has one. */
  files: Partial<Record<SystemId, Download>>;
}

/**
 * The release files' names for a version, as packaging/RELEASING.md in icebit-no/skald names them, each system's in
 * the order they are offered. A Mac release has a disk image beside its zip from v0.1.0-rc.4 on (D-101 there), and
 * a Windows release has a setup beside its zip from v0.1.1 on (D-103 there); before those, each has the zip alone.
 */
export function fileNames(version: string): Record<SystemId, string[]> {
  return {
    macos: [`Skald-${version}.dmg`, `Skald-${version}.zip`],
    windows: [`Skald-${version}-setup.exe`, `skald-${version}-windows-x86_64.zip`],
    linux: [`skald-${version}-linux-x86_64.tar.gz`],
  };
}

function formOf(name: string): Download['form'] {
  if (name.endsWith('.dmg')) return 'image';
  if (name.endsWith('-setup.exe')) return 'setup';
  return 'archive';
}

/** A tag such as v1.2.3 as numbers, or undefined for one with a pre-release part or another shape. */
function versionOf(tag: string): number[] | undefined {
  const match = /^v?(\d+)\.(\d+)\.(\d+)$/.exec(tag);
  return match ? match.slice(1).map(Number) : undefined;
}

function compare(a: number[], b: number[]): number {
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return a[i] - b[i];
  }
  return 0;
}

/**
 * The release the download button offers: the highest version that is not a pre-release, so a fix on an older line
 * published later does not take its place. Undefined while every release is a pre-release.
 */
export function currentRelease(list: Release[]): CurrentRelease | undefined {
  let best: { release: Release; version: number[] } | undefined;
  for (const release of list) {
    const version = versionOf(release.tag);
    if (release.prerelease || !version) continue;
    if (!best || compare(version, best.version) > 0) best = { release, version };
  }
  if (!best) return undefined;

  const { release } = best;
  const version = best.version.join('.');
  const names = fileNames(version);
  const files: Partial<Record<SystemId, Download>> = {};
  for (const { id } of systems) {
    const name = names[id].find((n) => release.assets.some((a) => a.name === n));
    const asset = release.assets.find((a) => a.name === name);
    if (asset) files[id] = { file: asset.name, url: asset.url, form: formOf(asset.name) };
  }
  return { version, url: release.url, files };
}

/** One way to install on a system: the site's install script, a package's commands, or the release's file. */
export type Way =
  | { kind: 'script'; lines: string[]; first: boolean }
  | { kind: 'package'; id: PackageId; tool: string; lines: string[]; ready: boolean; first: boolean }
  | ({ kind: 'download'; first: boolean } & Download);

/**
 * The ways to install on a system, as its install card lists them: the site's install script, the packages that are
 * there, then the release's file, then the packages still to come. A Mac's disk image and a Windows setup come before
 * the packages, since that is how each system installs an app. `first` marks the way the card opens with («Med …»);
 * the rest say «Eller …».
 */
export function waysFor(
  system: SystemId,
  release: CurrentRelease | undefined,
  ready = packageReady,
  scripts = installScripts,
): Way[] {
  const list = packages[system].map((p) => ({ kind: 'package' as const, ...p, ready: ready[p.id], first: false }));
  const file = release?.files[system];
  const download: Way[] = file ? [{ kind: 'download', ...file, first: false }] : [];
  const line = scripts[system];
  const script: Way[] = file && line ? [{ kind: 'script', lines: [line], first: false }] : [];
  const available: Way[] = file && file.form !== 'archive'
    ? [...script, ...download, ...list.filter((p) => p.ready)]
    : [...script, ...list.filter((p) => p.ready), ...download];
  if (available.length > 0) available[0] = { ...available[0], first: true };
  return [...available, ...list.filter((p) => !p.ready)];
}
