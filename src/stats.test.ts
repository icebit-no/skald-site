import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Release } from './releases.ts';
import { assetSystem, countDownloads, releaseCounts, utcDate, withSnapshot } from './stats.ts';

/** A release with the given files, each named with its download count. */
function release(tag: string, assets: Record<string, number>): Release {
  return {
    tag,
    name: tag,
    published: new Date('2026-12-01T00:00:00Z'),
    url: `https://github.com/icebit-no/skald/releases/tag/${tag}`,
    html: '',
    prerelease: false,
    assets: Object.entries(assets).map(([name, downloads]) => ({ name, url: `https://x/${name}`, downloads })),
  };
}

test('assetSystem reads the system from a file name and skips checksums and signatures', () => {
  assert.equal(assetSystem('Skald-0.1.8.dmg'), 'macos');
  assert.equal(assetSystem('Skald-0.1.8.zip'), 'macos');
  assert.equal(assetSystem('Skald-0.1.8-setup.exe'), 'windows');
  assert.equal(assetSystem('skald-0.1.8-windows-x86_64.zip'), 'windows');
  assert.equal(assetSystem('skald-0.1.8-linux-x86_64.tar.gz'), 'linux');
  assert.equal(assetSystem('SHA256SUMS'), null);
  assert.equal(assetSystem('SHA256SUMS.sig'), null);
  assert.equal(assetSystem('skald-0.1.8-windows-x86_64.zip.sha256'), null);
});

test('releaseCounts adds the files up by system and leaves checksums out', () => {
  const counts = releaseCounts(
    release('v0.1.8', {
      'Skald-0.1.8.dmg': 3,
      'Skald-0.1.8.zip': 7,
      'Skald-0.1.8-setup.exe': 2,
      'skald-0.1.8-windows-x86_64.zip': 5,
      'skald-0.1.8-linux-x86_64.tar.gz': 3,
      'SHA256SUMS': 8,
      'SHA256SUMS.sig': 7,
      'skald-0.1.8-windows-x86_64.zip.sha256': 2,
    }),
  );
  assert.deepEqual(counts, { total: 20, systems: { macos: 10, windows: 7, linux: 3 } });
});

test('countDownloads sums every release', () => {
  const counts = countDownloads([
    release('v0.1.8', { 'Skald-0.1.8.dmg': 3, 'skald-0.1.8-linux-x86_64.tar.gz': 4 }),
    release('v0.1.7', { 'Skald-0.1.7.dmg': 1, 'skald-0.1.7-windows-x86_64.zip': 5 }),
  ]);
  assert.deepEqual(counts, { total: 13, systems: { macos: 4, windows: 5, linux: 4 } });
});

test('utcDate gives the UTC day', () => {
  assert.equal(utcDate(new Date('2026-12-20T23:30:00Z')), '2026-12-20');
  assert.equal(utcDate(new Date('2026-12-20T00:30:00Z')), '2026-12-20');
});

test('withSnapshot adds a day and keeps the history oldest first', () => {
  let history = { snapshots: [] };
  history = withSnapshot(history, '2026-12-18', { total: 10, systems: { macos: 4, windows: 4, linux: 2 } });
  history = withSnapshot(history, '2026-12-20', { total: 20, systems: { macos: 8, windows: 8, linux: 4 } });
  history = withSnapshot(history, '2026-12-19', { total: 15, systems: { macos: 6, windows: 6, linux: 3 } });
  assert.deepEqual(
    history.snapshots.map((s) => [s.date, s.total]),
    [['2026-12-18', 10], ['2026-12-19', 15], ['2026-12-20', 20]],
  );
});

test('withSnapshot replaces the reading already there for a day', () => {
  let history = { snapshots: [] };
  history = withSnapshot(history, '2026-12-20', { total: 10, systems: { macos: 4, windows: 4, linux: 2 } });
  history = withSnapshot(history, '2026-12-20', { total: 12, systems: { macos: 5, windows: 5, linux: 2 } });
  assert.equal(history.snapshots.length, 1);
  assert.deepEqual(history.snapshots[0], { date: '2026-12-20', total: 12, systems: { macos: 5, windows: 5, linux: 2 } });
});
