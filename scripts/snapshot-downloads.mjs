// Reads Skald's release download counts from GitHub and appends today's total to downloads.json on the site-data
// branch of this repository, through the Contents API: main takes only pull requests, but site-data takes a push, and
// the build reads the file from there (src/history.ts). Run once a day by .github/workflows/stats-snapshot.yaml with
// the run's GITHUB_TOKEN; it writes only when a day's reading is new, and prints `changed=true|false` to GITHUB_OUTPUT
// so the workflow rebuilds the site only when there is something new to show. The counting is the build's own
// (src/stats.ts), so the site and the snapshot agree.
import { appendFileSync } from 'node:fs';
import { Buffer } from 'node:buffer';
import process from 'node:process';
import { releases } from '../src/releases.ts';
import { countDownloads, utcDate, withSnapshot } from '../src/stats.ts';

const repository = 'icebit-no/skald-site';
const branch = 'site-data';
const file = 'downloads.json';
const api = `https://api.github.com/repos/${repository}/contents/${file}`;

const token = process.env.GITHUB_TOKEN?.trim();
if (!token) {
  console.error('snapshot: GITHUB_TOKEN is required.');
  process.exit(1);
}

const headers = {
  Accept: 'application/vnd.github+json',
  'X-GitHub-Api-Version': '2022-11-28',
  'User-Agent': 'skald-site-snapshot',
  Authorization: `Bearer ${token}`,
};

/** Tells the workflow whether the file changed, so it rebuilds the site only when it did. */
function report(changed) {
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `changed=${changed}\n`);
}

// The file as it stands on site-data, with the sha a write needs; before the first snapshot it is not there yet.
const current = await fetch(`${api}?ref=${branch}`, { headers });
let sha;
let history = { snapshots: [] };
if (current.status === 200) {
  const json = await current.json();
  sha = json.sha;
  const parsed = JSON.parse(Buffer.from(json.content, 'base64').toString('utf8'));
  if (Array.isArray(parsed?.snapshots)) history = parsed;
} else if (current.status !== 404) {
  throw new Error(`GitHub answered ${current.status} reading ${file}: ${await current.text()}`);
}

const counts = countDownloads(await releases());
const date = utcDate();
const updated = withSnapshot(history, date, counts);

if (JSON.stringify(updated) === JSON.stringify(history)) {
  console.log(`snapshot: no change for ${date} (total ${counts.total}).`);
  report(false);
  process.exit(0);
}

const put = await fetch(api, {
  method: 'PUT',
  headers: { ...headers, 'Content-Type': 'application/json' },
  body: JSON.stringify({
    message: `Snapshot download counts for ${date} (total ${counts.total})`,
    content: Buffer.from(`${JSON.stringify(updated, null, 2)}\n`, 'utf8').toString('base64'),
    branch,
    ...(sha ? { sha } : {}),
  }),
});
if (!put.ok) {
  throw new Error(`GitHub answered ${put.status} writing ${file}: ${await put.text()}`);
}

const { macos, windows, linux } = counts.systems;
console.log(`snapshot: wrote ${date}, total ${counts.total} (macOS ${macos}, Windows ${windows}, Linux ${linux}).`);
report(true);
