// The releases «Sagaen» lists, on the release fixtures (src/fixtures/), in GitHub's own shape.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fullReleases, toReleases, type GitHubRelease, type Release } from './releases.ts';

const fixture = (name: string): Release[] =>
  toReleases(JSON.parse(readFileSync(new URL(`./fixtures/${name}.json`, import.meta.url), 'utf8')) as GitHubRelease[]);

test('«Sagaen» lists the releases by publication, newest first, without the pre-releases and the draft', () => {
  const list = fixture('releases-stable');
  assert.ok(list.some((release) => release.prerelease), 'the fixture has pre-releases to leave out');
  // 0.0.9, a fix on an older line, was published after 0.1.0.
  assert.deepEqual(fullReleases(list).map((release) => release.tag), ['v0.0.9', 'v0.1.0']);
});

test('while every release is a pre-release, «Sagaen» lists none', () => {
  const list = fixture('releases-prerelease');
  assert.ok(list.length > 0);
  assert.deepEqual(fullReleases(list), []);
});
