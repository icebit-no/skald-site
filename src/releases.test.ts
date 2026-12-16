// The releases «Sagaen» lists, on the release fixtures (src/fixtures/), in GitHub's own shape.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fullReleases, sagaOpen, sagaParts, toReleases, type GitHubRelease, type Release } from './releases.ts';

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

/** `count` releases, newest first, made from the fixture's newest full release. */
const many = (count: number): Release[] => {
  const [model] = fullReleases(fixture('releases-stable'));
  return Array.from({ length: count }, (_, index) => ({ ...model, tag: `v0.1.${count - index}` }));
};

test('«Sagaen» shows the newest three releases and folds the older ones under them, in order', () => {
  assert.equal(sagaOpen, 3);
  const { newest, older } = sagaParts(many(8));
  assert.deepEqual(newest.map((release) => release.tag), ['v0.1.8', 'v0.1.7', 'v0.1.6']);
  assert.deepEqual(older.map((release) => release.tag), ['v0.1.5', 'v0.1.4', 'v0.1.3', 'v0.1.2', 'v0.1.1']);
});

test('with three releases or fewer, «Sagaen» folds none away', () => {
  for (const count of [0, 1, 2, 3]) {
    const { newest, older } = sagaParts(many(count));
    assert.equal(newest.length, count);
    assert.deepEqual(older, [], `${count} releases`);
  }
  assert.deepEqual(sagaParts(fullReleases(fixture('releases-stable'))).older, []);
});
