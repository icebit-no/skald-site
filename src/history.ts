// The day-by-day download history the stats page draws, read once per build. The daily snapshot
// (scripts/snapshot-downloads.mjs) keeps it in downloads.json on the site-data branch of this repository, which takes
// a push without a pull request; main does not. The build reads it from there the way it reads Skald's releases, so
// no server and no database are needed. Kept apart from Astro so the page's frontmatter stays small.
import { readFileSync } from 'node:fs';
import process from 'node:process';
import type { History } from './stats.ts';

const repository = 'icebit-no/skald-site';
const branch = 'site-data';
const file = 'downloads.json';

/** Where a reader can see the history itself, the numbers the stats page is drawn from. */
export const historyUrl = `https://github.com/${repository}/blob/${branch}/${file}`;

/** A token raises GitHub's limit for the build machine; without one the request is made anonymously. */
function token(): string | undefined {
  return process.env.GITHUB_TOKEN?.trim() || undefined;
}

/** Whatever shape the file is, as a history with an array of snapshots. */
function normalize(data: unknown): History {
  const snapshots = (data as Partial<History> | null)?.snapshots;
  return { snapshots: Array.isArray(snapshots) ? snapshots : [] };
}

async function fetchHistory(): Promise<History> {
  const auth = token();
  const response = await fetch(`https://api.github.com/repos/${repository}/contents/${file}?ref=${branch}`, {
    headers: {
      Accept: 'application/vnd.github.raw+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'skald-site-build',
      ...(auth ? { Authorization: `Bearer ${auth}` } : {}),
    },
  });
  // Before the first snapshot the branch or the file is not there yet; the stats page then says it is gathering data.
  if (response.status === 404) return { snapshots: [] };
  if (!response.ok) {
    throw new Error(`GitHub answered ${response.status} for ${file} on ${branch}: ${await response.text()}`);
  }

  return normalize(JSON.parse(await response.text()));
}

/**
 * GitHub's answer, or with SKALD_DOWNLOADS_FILE set the history in that file: a build that shows the stats page with
 * a fixed history (src/fixtures/), without asking GitHub.
 */
async function readHistory(): Promise<History> {
  const fixture = process.env.SKALD_DOWNLOADS_FILE?.trim();
  if (fixture) return normalize(JSON.parse(readFileSync(fixture, 'utf8')));

  return fetchHistory();
}

let pending: Promise<History> | undefined;

/** Both language versions of the stats page are drawn from one request. */
export function history(): Promise<History> {
  pending ??= readHistory();
  return pending;
}
