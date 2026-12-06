// The download button and the install commands on the release fixtures (src/fixtures/), in GitHub's own shape.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { currentRelease, fileNames, installScripts, packageReady, waysFor } from './downloads.ts';
import { toReleases, type GitHubRelease, type Release } from './releases.ts';

const fixture = (name: string): Release[] =>
  toReleases(JSON.parse(readFileSync(new URL(`./fixtures/${name}.json`, import.meta.url), 'utf8')) as GitHubRelease[]);

test('while every release is a pre-release, the button offers none', () => {
  const list = fixture('releases-prerelease');
  assert.ok(list.length > 0 && list.every((release) => release.prerelease));
  assert.equal(currentRelease(list), undefined);
});

test("once a release is out, each system gets that release's file", () => {
  const release = currentRelease(fixture('releases-stable'));
  assert.ok(release);
  assert.equal(release.version, '0.1.0');
  assert.equal(release.url, 'https://github.com/icebit-no/skald/releases/tag/v0.1.0');
  const download = 'https://github.com/icebit-no/skald/releases/download/v0.1.0';
  assert.deepEqual(release.files, {
    macos: { file: 'Skald-0.1.0.dmg', url: `${download}/Skald-0.1.0.dmg`, form: 'image' },
    windows: { file: 'Skald-0.1.0-setup.exe', url: `${download}/Skald-0.1.0-setup.exe`, form: 'setup' },
    linux: { file: 'skald-0.1.0-linux-x86_64.tar.gz', url: `${download}/skald-0.1.0-linux-x86_64.tar.gz`, form: 'archive' },
  });
});

test('a release without a disk image, as rc.1 to rc.3, offers the Mac its zip, after Homebrew', () => {
  const [release] = fixture('releases-stable').filter((r) => r.tag === 'v0.1.0');
  const withoutImage = { ...release, assets: release.assets.filter((a) => !a.name.endsWith('.dmg')) };
  const current = currentRelease([withoutImage]);
  assert.deepEqual(current?.files.macos, {
    file: 'Skald-0.1.0.zip',
    url: 'https://github.com/icebit-no/skald/releases/download/v0.1.0/Skald-0.1.0.zip',
    form: 'archive',
  });
  assert.deepEqual(
    waysFor('macos', current).map((way) => `${way.kind === 'package' ? way.id : way.file}${way.first ? '*' : ''}`),
    ['homebrew*', 'Skald-0.1.0.zip'],
  );
});

test('a release without a setup, as those before v0.1.1, offers Windows its zip, after Scoop', () => {
  const [release] = fixture('releases-stable').filter((r) => r.tag === 'v0.1.0');
  const withoutSetup = { ...release, assets: release.assets.filter((a) => !a.name.endsWith('-setup.exe')) };
  const current = currentRelease([withoutSetup]);
  assert.deepEqual(current?.files.windows, {
    file: 'skald-0.1.0-windows-x86_64.zip',
    url: 'https://github.com/icebit-no/skald/releases/download/v0.1.0/skald-0.1.0-windows-x86_64.zip',
    form: 'archive',
  });
  assert.deepEqual(
    waysFor('windows', current).map((way) => `${way.kind === 'package' ? way.id : way.file}${way.first ? '*' : ''}`),
    ['scoop*', 'skald-0.1.0-windows-x86_64.zip', 'winget'],
  );
});

test('a release with neither of the Windows files offers Windows none', () => {
  const [release] = fixture('releases-stable').filter((r) => r.tag === 'v0.1.0');
  const names = fileNames('0.1.0').windows;
  const withoutWindows = { ...release, assets: release.assets.filter((a) => !names.includes(a.name)) };
  assert.equal(currentRelease([withoutWindows])?.files.windows, undefined);
});

test('a release with neither of the Mac’s files offers the Mac none', () => {
  const [release] = fixture('releases-stable').filter((r) => r.tag === 'v0.1.0');
  const withoutMac = { ...release, assets: release.assets.filter((a) => !a.name.startsWith('Skald-')) };
  assert.equal(currentRelease([withoutMac])?.files.macos, undefined);
});

test('a draft, a newer pre-release and a later fix on an older line do not take the latest release’s place', () => {
  const list = fixture('releases-stable');
  assert.ok(!list.some((release) => release.tag === 'v0.3.0'), 'the draft is left out');
  assert.equal(list[0].tag, 'v0.2.0-rc.1', 'the pre-release is the newest one published');
  assert.equal(currentRelease(list)?.version, '0.1.0');
});

test('a system whose file the release lacks gets no file', () => {
  const [release] = fixture('releases-stable').filter((r) => r.tag === 'v0.1.0');
  const withoutLinux = { ...release, assets: release.assets.filter((a) => !fileNames('0.1.0').linux.includes(a.name)) };
  const current = currentRelease([withoutLinux]);
  assert.equal(current?.files.linux, undefined);
  assert.ok(current?.files.macos);
});

test('winget and the AUR wait for their flag, and are listed last, marked', () => {
  assert.equal(packageReady.winget, false);
  assert.equal(packageReady.aur, false);

  const windows = waysFor('windows', undefined);
  assert.deepEqual(
    windows.map((way) => (way.kind === 'package' ? [way.id, way.ready, way.first] : ['download', true, way.first])),
    [
      ['scoop', true, true],
      ['winget', false, false],
    ],
  );
  assert.deepEqual(
    waysFor('linux', undefined).map((way) => way.kind === 'package' && [way.id, way.ready, way.first]),
    [['aur', false, false]],
  );
});

test("with a release out, each card offers the release's file after the packages that are there, the Mac's disk image and the Windows setup before them", () => {
  const release = currentRelease(fixture('releases-stable'));
  const summary = (system: 'macos' | 'windows' | 'linux', ready = packageReady, scripts = installScripts) =>
    waysFor(system, release, ready, scripts).map(
      (way) => `${way.kind === 'package' ? way.id : way.kind === 'script' ? 'script' : 'file'}${way.first ? '*' : ''}`,
    );
  assert.deepEqual(summary('macos'), ['file*', 'homebrew']);
  assert.deepEqual(summary('windows'), ['file*', 'scoop', 'winget']);
  assert.deepEqual(summary('linux'), ['script*', 'file', 'aur']);
  // Once the lead turns the flags on, winget and the AUR come back in the plan's order, after the install line.
  const all = { homebrew: true, winget: true, scoop: true, aur: true };
  assert.deepEqual(summary('windows', all), ['file*', 'winget', 'scoop']);
  assert.deepEqual(summary('linux', all), ['script*', 'aur', 'file']);
  assert.deepEqual(summary('linux', all, {}), ['aur*', 'file']);
});

test('the install line is offered only where the release has the file it installs', () => {
  const [release] = fixture('releases-stable').filter((r) => r.tag === 'v0.1.0');
  const withoutLinux = { ...release, assets: release.assets.filter((a) => !fileNames('0.1.0').linux.includes(a.name)) };
  assert.ok(!waysFor('linux', currentRelease([withoutLinux])).some((way) => way.kind === 'script'));
  assert.ok(!waysFor('linux', undefined).some((way) => way.kind === 'script'));
  assert.ok(waysFor('linux', currentRelease([release])).some((way) => way.kind === 'script'));
});

test("the install line fetches the site's own script, which names the same line", () => {
  for (const line of Object.values(installScripts)) {
    const match = /^curl -fsSL (https:\/\/skald\.icebit\.app(\/[\w.-]+)) \| sh$/.exec(line);
    assert.ok(match, `${line} is not curl of a file on https://skald.icebit.app piped to sh`);
    const script = readFileSync(new URL(`../public${match[2]}`, import.meta.url), 'utf8');
    assert.ok(script.startsWith('#!/bin/sh\n'), `public${match[2]} is not a POSIX sh script`);
    assert.ok(script.includes(`#   ${line}\n`), `public${match[2]} does not show the line it is run with`);
  }
});
