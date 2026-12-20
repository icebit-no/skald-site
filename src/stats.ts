// Skald's download counts from GitHub: which system each release file is for, how many have been downloaded, and the
// day-by-day history the daily snapshot keeps. Kept free of Astro and Node so the tests can run it, and so the daily
// snapshot script and the build both count the same way.
import type { Release } from './releases.ts';
import type { SystemId } from './downloads.ts';

/** The systems Skald counts downloads for, in the order the stats page shows them. */
export const statsSystems: { id: SystemId; name: string }[] = [
  { id: 'macos', name: 'macOS' },
  { id: 'windows', name: 'Windows' },
  { id: 'linux', name: 'Linux' },
];

export type Counts = {
  /** The downloads of every release file, the checksums and signatures left out. */
  total: number;
  /** The downloads for each system. */
  systems: Record<SystemId, number>;
};

export type Snapshot = Counts & {
  /** The day the counts were read, as YYYY-MM-DD in UTC. */
  date: string;
};

export type History = {
  /** One reading a day, oldest first. */
  snapshots: Snapshot[];
};

/**
 * Which system a release asset is a download for, or null when it is not one a visitor installs: the `SHA256SUMS`
 * file, a signature, or a per-file checksum. A Mac file is the disk image or the `Skald-<version>.zip`, a Windows
 * file the setup or the `-windows-x86_64.zip`, a Linux file the `-linux-x86_64.tar.gz`; the names follow
 * `fileNames` in downloads.ts, so pre-releases count the same way.
 */
export function assetSystem(name: string): SystemId | null {
  if (name === 'SHA256SUMS' || name.endsWith('.sig') || name.endsWith('.sha256')) return null;
  if (name.endsWith('.dmg')) return 'macos';
  if (name.endsWith('-setup.exe')) return 'windows';
  if (name.endsWith('-windows-x86_64.zip')) return 'windows';
  if (name.endsWith('-linux-x86_64.tar.gz')) return 'linux';
  if (name.startsWith('Skald-') && name.endsWith('.zip')) return 'macos';
  return null;
}

/** The download counts of a release's files, the checksums and signatures left out. */
export function releaseCounts(release: Release): Counts {
  const systems: Record<SystemId, number> = { macos: 0, windows: 0, linux: 0 };
  for (const asset of release.assets) {
    const system = assetSystem(asset.name);
    if (system) systems[system] += asset.downloads;
  }
  return { total: systems.macos + systems.windows + systems.linux, systems };
}

/** The download counts across every release, pre-releases included: people downloaded those too. */
export function countDownloads(list: Release[]): Counts {
  const systems: Record<SystemId, number> = { macos: 0, windows: 0, linux: 0 };
  for (const release of list) {
    const counts = releaseCounts(release);
    systems.macos += counts.systems.macos;
    systems.windows += counts.systems.windows;
    systems.linux += counts.systems.linux;
  }
  return { total: systems.macos + systems.windows + systems.linux, systems };
}

/** Today as YYYY-MM-DD in UTC, so a snapshot's day does not turn on the machine's time zone. */
export function utcDate(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}

/**
 * The history with the counts for a day added, replacing any reading already there for that day, kept oldest first.
 * The daily snapshot and the build both go through this, so a day is read once however often the site is built.
 */
export function withSnapshot(history: History, date: string, counts: Counts): History {
  const snapshot: Snapshot = { date, total: counts.total, systems: counts.systems };
  const snapshots = [...history.snapshots.filter((s) => s.date !== date), snapshot].sort((a, b) =>
    a.date.localeCompare(b.date),
  );
  return { snapshots };
}
