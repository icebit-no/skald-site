# skald.icebit.app

The site of [Skald](https://github.com/icebit-no/skald), Norwegian push-to-talk dictation for macOS, Windows and
Linux, transcribed locally with the National Library of Norway's speech models. Nynorsk first, every page in bokmål
too. What the site holds is in Skald's `docs/design.md`, section Site; why, in its `docs/decisions.md` (D-13, D-15).

Built with [Astro](https://astro.build): static HTML, no client framework. Three small scripts: one in `<head>` that
keeps a reader in the language they chose, one in `<head>` that names the visitor's system for the download button,
and the one that draws the hero.

## Develop

Node 24 (`.nvmrc`).

```sh
npm ci
npm run dev       # http://localhost:4321
npm test          # the rune table and the two languages' texts, with Node's own test runner (src/**/*.test.ts)
npm run build     # dist/, then scripts/check-dist.mjs
npm run preview   # the built site

npm ci --prefix deploy   # Wrangler, from its own lock file in deploy/
npm run check:pages      # serves dist/ as Cloudflare Pages does and checks each kind of address and its headers
npm run preview:pages    # the built site as Pages serves it, with public/_headers: http://localhost:8788
```

The build reads Skald's releases from GitHub for «Sagaen» and the download button (`src/releases.ts`), so it needs
the network. It asks anonymously, which GitHub allows 60 times an hour per address; with `GITHUB_TOKEN` set it asks
with that token instead (`GITHUB_TOKEN=$(gh auth token) npm run build`). A failed request fails the build rather
than show no releases. With `SKALD_RELEASES_FILE` set it reads that file instead, a list in GitHub's own shape, and
asks GitHub nothing: `SKALD_RELEASES_FILE=src/fixtures/releases-stable.json npm run build` builds the site as it
will be once a release is out, and `src/fixtures/releases-prerelease.json` as it is with only a pre-release.

`npm run build` fails when a page lacks its other language, when a page has an inline script, style element or style
attribute (the content security policy in `public/_headers` allows neither), when it loads anything from another
host, when an internal link leads to a page or a fragment (`#macos`) that is not built, or when a script writes a
style attribute into markup. It also fails when `_headers` lacks the policy, one of the other headers or the cache
rules, or has a line Pages would not read, and when `dist/` is laid out so that Pages would serve it differently: a
page as `name/index.html` (served at `/name/`), no top-level `404.html` (Pages would answer every unknown address with
the front page), or a `_worker.js` or `functions/`. The scripts set Astro's telemetry off
(`ASTRO_TELEMETRY_DISABLED=1`), and Wrangler's (`WRANGLER_SEND_METRICS=false`).

The tests need no package: Node 22.18 and later run TypeScript files as they are, which is why the tests import
with the `.ts` extension.

## Content

| What | Where |
| --- | --- |
| Every text a visitor reads | `src/i18n/ui.ts`: `nn`, and `nb` with the same keys (a test checks both) |
| The models and their error rates | `src/models.ts`, from Skald's `docs/research.md`, Models |
| The hero | `src/components/Hero.astro`, `src/styles/hero.css`, `src/scripts/hero.js` |
| The sections | `src/components/`: `Points`, `Showcase`, `Models`, `Agents`, `Note`, `Install`, `Saga`, `Footer` |
| «Slik verkar det»: Skald at work | `src/components/Showcase.astro` and `Clip.astro`; the clips in `src/media/`, named in `src/showcase.ts`; how they were made in `scripts/capture/` |
| Thomas's note, «Frå Thomas» | `note` in `src/i18n/ui.ts`, `src/components/Note.astro`; not built while it is empty |
| The download button and the install commands | `src/downloads.ts`: the release they follow, its file for each system, the packages and whether each is there yet; the fixtures in `src/fixtures/` |
| Fonts | `src/fonts/`: Eczar, Alegreya Sans, Noto Sans Runic and IBM Plex Mono as WOFF2 (Latin, and the Runic block), each with its `OFL-*.txt` |
| Icons | `public/icon-*.png`, copied from Skald's `assets/icon` |

The error rates are word errors per 100 words on FLEURS from the National Library's paper (arXiv 2402.01917),
measured the same way for every model. A model measured another way, such as NB-ASR Bokfink on its own test sets,
has no number in `src/models.ts` and is drawn without a bar until it is measured the same way.

The rune lines above the section headings are the headings in the Younger Futhark, letter by letter after Skald's
own table (`src/runes.ts`, Skald's `docs/design.md`, Overlay).

## The hero

Concept A, «Skalden i stamnen», sketch 7: a linocut longship on a dark fjord, the skald in the bow, his voice rising
into the northern lights and ending as a row of runes, the tagline in the Younger Futhark. `src/scripts/hero.js`
draws it for the size of the print and draws it again when that changes, as SVG layers: the sky, the aurora, the
mountains, eight bands of water, the voice and the ship. The moving layers are elements of their own, so the browser
moves them without drawing their filters again. The aurora's bars rise and fall, the water sways in bands that move
faster towards the viewer, and the ship rocks; with reduced motion asked for, everything stands still.

The content security policy refuses style attributes, so the script sets each layer's position and timing through
its style object rather than writing them into the markup (the build checks this). It runs right after the hero's
markup, so the print is in place when the page is first drawn. The runes follow the page's language:
ᛏᚢ᛫ᛋᚾᛅᚴᚴᛅᚱ᛫ᛋᚴᛅᛚᛏᛁᚾ᛫ᛋᚴᚱᛁᚢ on `/`, ᛏᚢ᛫ᛋᚾᛅᚴᚴᛁᚱ᛫ᛋᚴᛅᛚᛏᛁᚾ᛫ᛋᚴᚱᛁᚢᛁᚱ on `/nb`, and the last two words on a narrow screen.

When the hero is wider than 760 px, the copy sits in the print's dark left half; narrower, it stands under the print,
and at 390 px the download button is in the first screen.

## Skald at work

«Slik verkar det», after the three points, shows a take from holding the key to the text being inserted, the
overlay's themes (Runepinne, Smidd jern, Rund), the theme System on each system there is a clip of, and the settings
window. Each clip is three files in `src/media/`: an animated AVIF, an animated WebP for browsers without animated
AVIF, and a still WebP; a `<picture>` picks the still when reduced motion is asked for, so it needs no script and
nothing in the content security policy beyond `img-src 'self'`. Each language has its own clips, since the overlay's
hint and words follow the language (`slepp ⌘`, `slipp ⌘`).

The clips are Skald's own overlay and settings window, from Skald's `skald-overlay` and `skald-settings` examples,
recorded on a Mac over a backdrop window so nothing else on the screen is in them (`scripts/capture/`). The backdrop
is a plain colour, except under System on macOS: its Liquid Glass shows what is behind it, so it stands over a dusk
sky with two ridges that `backdrop.py` draws, the same in both languages and nothing taken from a screen. The
document card above the pill in the first clip is drawn in afterwards (`compose.py`), to show where the text lands.
To make them again, in a copy of Skald (never Skald's own checkout):

```sh
# In the copy of Skald: the capture example, and the pill and the settings window on a chosen display.
git apply /path/to/skald-site/scripts/capture/skald-capture.patch
cargo build --release -p skald-overlay --example capture
cargo build --release -p skald-settings --example settings

# In skald-site, with DISPLAY_ID, BACKDROP, DEVICE and CROP set for the Mac (take.sh says how):
SKALD_TARGET=/path/to/skald-copy/target scripts/capture/takes.sh /tmp/skald-takes
python3 -I scripts/capture/compose.py /tmp/skald-takes
scripts/capture/encode.sh /tmp/skald-takes   # into src/media/
```

`compose.py` and `encode.sh` take the names of the clips to make after the folder (`main`, `runepinne`,
`smidd-jern`, `rund`, `system`, and `settings` for `encode.sh`), so one clip can be made again alone; `take.sh`
records a single take, and `takes.sh` shows its arguments for each.

System's look on other systems: `src/showcase.ts` lists macOS, Windows 11 and Omarchy, which Skald's main branch draws
(D-87, D-92, D-93), and the page shows each one whose clip is in `src/media/`. On macOS 26 System is a capsule of Liquid
Glass that carves in the user's accent colour; the clip shows it in dark mode with macOS's default blue, and before
macOS 26 System draws as Rund. A clip of Windows or Omarchy has to be recorded on that system: save it as
`system-windows-nn.avif`, `system-windows-nn.webp` and `system-windows-nn-still.webp` (and `-nb`, or without the
language when it is the same in both; `system-omarchy-…` for Omarchy), 944 × 200 px with the pill centred, and the card
appears with its texts from `systemLooks` in `src/i18n/ui.ts`.

## Sketches

The pages under `/skisse` (`src/pages/skisse/`, `src/components/sketch/`, `src/sketch/`) are sketches of a new front
page, in nynorsk only and marked `noindex`: `/skisse` lists them, and `/skisse/a`, `/skisse/b` and `/skisse/c` are
three whole pages. The build's language check leaves them out. They are on the branch
`thomastvedt/landing-sketches` only and are not merged: `main` deploys to the public site.

The drawn «Slik verkar det» is `src/components/sketch/Scene.astro` with `src/styles/how.css`. The clip in sketch C
is a stand-in, the take in `src/media/` with its backdrop turned to the page's ground colour:
`python3 -I scripts/sketch/retint.py <work dir>` makes it again.

## Thomas's note

«Frå Thomas», before the install commands, is Thomas's own note: why he made Skald, and that all of it was made with
AI and is open source. Its text is `note` in `src/i18n/ui.ts`, in nynorsk and bokmål: plain paragraphs, his name,
a place and the date. While it has no paragraphs the section is not built; a test fails when only one language has
it, or a signature has no note.

## The download button and the install commands

The button names the visitor's system («Skald for macOS»); `src/scripts/system.js` names the system on `<html>`
(`data-system`) before the page is drawn, and a system it does not know, a phone among them, keeps macOS. It
follows Skald's releases (`src/downloads.ts`): while every release is a pre-release, it says that the first version
is coming and leads to that system's install commands (`#macos`, `#windows`, `#linux`), which say the same above
them. Once a release is out that is not a pre-release, the button is a link to that release's file for the system
(`Skald-X.Y.Z.zip`, `skald-X.Y.Z-windows-x86_64.zip`, `skald-X.Y.Z-linux-x86_64.tar.gz`, as Skald's
`packaging/RELEASING.md` names them), «Last ned versjon X.Y.Z», the install cards offer the same file, and the
notice goes. The release is the highest version that is not a pre-release, so a fix on an older line does not take
its place. The site shows a new release once it is built again, which the daily deploy does.

The commands are the packages Skald's plan names: the shared tap `icebit-no/homebrew-tap` and bucket
`icebit-no/scoop-bucket` (D-14), winget, and the AUR package `skald-bin`. A package that is not there yet is listed
last in its card, marked «kjem seinare», until its flag in `packageReady` in `src/downloads.ts` is turned on: winget
waits for Microsoft to accept the pull request to winget-pkgs, and `skald-bin` for an AUR account. Linux has the
release's tarball meanwhile. Check the winget id against the manifest when winget's flag is turned on.

## Addresses and languages

Nynorsk is at `/`, bokmål at `/nb`; the only other page is the 404 page, which says it in both. Each page
names both in `<link rel="alternate" hreflang>`. The language switch in the corner of the print, and the one in the
footer, are plain links; they also store the choice in `localStorage` (`skald-language`), and
`src/scripts/language.js`, in `<head>`, sends a reader who chose the other language to its page before anything is
drawn. Without storage the links still work; the choice is just not kept. Section addresses are the same in both
languages (`#slik`, `#modell`, `#agent`, `#thomas`, `#installer`, `#sagaen`), so a switch keeps the reader's place.

No analytics, no cookies, nothing loaded from another host: the page asks nothing of any host but its own.

## CI

`.github/workflows/build.yaml` runs on every pull request and push to `main`, once a day and by hand, on GitHub's own
runners. The job **site** runs `npm test` and `npm run build` with its checks, once with the release fixture and once
with Skald's releases as they are (with the run's `GITHUB_TOKEN`, so GitHub's limit is no concern). Then it installs
Wrangler from `deploy/` and runs `npm run check:pages`: `wrangler pages dev` serves `dist/` with Pages' own routing
and `_headers`, and the script asks it for `/`, `/nb`, `/nb/`, `/nb.html`, an unknown address, a stylesheet and a clip
under `/_astro/`, and the icons, and checks each answer's status and headers. A pull request stops there: it never
deploys and never sees a secret.

## Deploy

The site is static files on Cloudflare Pages, in the project `skald-site`, uploaded from GitHub Actions (Direct
Upload). Cloudflare never builds the site or runs this repository's code; it serves what the workflow uploads.

### How a deploy runs

On a push to `main`, once a day at 04:23 UTC (so «Sagaen» and the download button pick up a new Skald release) and by
hand (`gh workflow run build.yaml -R icebit-no/skald-site --ref main`), the job **site** builds and checks the site
as above and hands `dist/` on as an artifact. The job **deploy** then runs in the GitHub environment
`cloudflare-pages`, which admits only `main` and holds the token. It takes only `deploy/` from the repository,
installs Wrangler from its lock file without install scripts, and runs
`wrangler pages deploy dist --project-name=skald-site --branch=main`. Wrangler uploads the files Pages does not have
yet, and the new deployment is live at once at https://skald-site.pages.dev and https://skald.icebit.app.

Each run makes a new deployment, even when nothing changed; a Direct Upload is not one of the free plan's 500 builds a
month, which count only Cloudflare's own Git builds. An older deployment can be put back from the project's
Deployments in Cloudflare's dashboard (Rollback), as long as Pages keeps it: 30 days, or longer while it is among the
project's 100 most recent. GitHub turns a scheduled workflow off after 60 days without activity in the repository;
`gh workflow enable build.yaml -R icebit-no/skald-site` turns it on again.

Wrangler is in `deploy/` with its own lock file, not in the site's `package.json`: the workflow uses two of its
commands (`pages deploy` and `pages dev`), and it pulls in 133 packages, workerd, Miniflare, esbuild and sharp among
them, which the site's `npm ci` does not need. Dependabot keeps it up to date with the rest.

### What Pages serves

`public/_headers` gives every response the content security policy (`'self'` only), HSTS, `nosniff`,
`X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, a `Permissions-Policy` that turns off what the site does not
use, and `Cross-Origin-Opener-Policy` and `Cross-Origin-Resource-Policy: same-origin`. It takes off Pages' own
`Access-Control-Allow-Origin: *`. `Cache-Control` is `public, max-age=31536000, immutable` for `/_astro/*`, whose
names carry a hash, and `no-cache, no-transform` for the rest: pages are asked again each time, with an ETag, and
`no-transform` keeps Cloudflare's e-mail obfuscation from adding a script the policy would refuse. The 404 page gets
every header but Cache-Control, which Pages always sets to `no-store` for a 404. The project's own addresses on
`pages.dev` are sent with `X-Robots-Tag: noindex`, and every page names https://skald.icebit.app in its canonical link.

Pages serves `index.html` at `/` and `nb.html` at `/nb`, and sends `/nb/`, `/nb.html` and `/index.html` with a 308 to
the address without the slash or the extension, so the site needs no `_redirects`. An address with no file gets
`404.html` with a 404. Pages compresses with gzip or Brotli itself.

### Setup

Done once, by hand, on 2026-12-02; kept here as the record of how it was set up.

1. A Cloudflare API token, a custom token with one permission, Account → Cloudflare Pages → Edit, for the one
   account: no zone, no other account.
2. The token in 1Password: account `my.1password.com`, vault `icebit`, tag `skald`, title
   «Skald - Cloudflare Pages token», with the text fields `config key` = `CLOUDFLARE_API_TOKEN` and `used in` =
   `icebit-no/skald-site environment cloudflare-pages`.
3. The Pages project `skald-site`, made with Cloudflare's API as a Direct Upload project (no Git source) with the
   production branch `main`; it answers at https://skald-site.pages.dev. A Direct Upload project cannot be switched
   to Cloudflare's Git integration later. The equivalent call, with the token and the account ID in the environment:

   ```sh
   curl -fsS -X POST "https://api.cloudflare.com/client/v4/accounts/$CLOUDFLARE_ACCOUNT_ID/pages/projects" \
     -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" -H "Content-Type: application/json" \
     --data '{"name": "skald-site", "production_branch": "main"}'
   ```

   `wrangler pages project create skald-site --production-branch main` does the same from a person's terminal. Run
   by an AI agent, Wrangler makes a Worker instead unless it is given `--force`, and in CI `wrangler pages deploy`
   does not create a missing project.
4. The GitHub environment `cloudflare-pages`, which admits only the branch `main`:

   ```sh
   gh api -X PUT repos/icebit-no/skald-site/environments/cloudflare-pages --input - <<'EOF'
   {"deployment_branch_policy": {"protected_branches": false, "custom_branch_policies": true}}
   EOF
   gh api -X POST repos/icebit-no/skald-site/environments/cloudflare-pages/deployment-branch-policies \
     -f name=main -f type=branch
   ```

5. The token as the environment's secret, straight from 1Password and never printed, and the account ID as its
   variable. Neither is a repository secret, so a job that does not name the environment gets nothing:

   ```sh
   OP_ACCOUNT=my.1password.com op read "op://icebit/Skald - Cloudflare Pages token/credential" \
     | gh secret set CLOUDFLARE_API_TOKEN --env cloudflare-pages -R icebit-no/skald-site
   gh variable set CLOUDFLARE_ACCOUNT_ID --env cloudflare-pages -R icebit-no/skald-site --body "<account ID>"
   ```

After the first deploy (done on 2026-12-02):

6. Add the custom domain: Workers & Pages → `skald-site` → Custom domains → Set up a custom domain →
   `skald.icebit.app`. The zone `icebit.app` is in the same account, so Cloudflare makes the proxied CNAME record
   `skald` → `skald-site.pages.dev` itself. Do not make the record by hand first: until the domain is added to the
   project, Cloudflare answers it with a 522. (There was no `skald` record and no CAA record on
   2026-12-02.)
7. Check that the zone does not rewrite the pages: Email Address Obfuscation (Security → Settings) and Rocket Loader
   (Speed → Optimization → Content) off for the zone, or a Configuration Rule for the hostname `skald.icebit.app` that
   turns both off. `no-transform` already keeps e-mail obfuscation off every page but the 404 page. Leave Web
   Analytics off for the project: it adds a script from another host. On 2026-12-02 `/` and `/nb` came back from
   skald.icebit.app byte for byte as from skald-site.pages.dev, with the zone's settings left as they were. The
   404 page did not: Cloudflare adds its bot-detection script (`/cdn-cgi/challenge-platform`) to a response
   without `no-transform`, and the content security policy blocks it.
8. Check the site:

   ```sh
   curl -sI https://skald.icebit.app/ https://skald.icebit.app/nb   # 200, with content-security-policy
   curl -sI https://skald.icebit.app/nb/                            # 308 to /nb
   curl -s -o /dev/null -w '%{http_code}\n' https://skald.icebit.app/finst-ikkje   # 404
   curl -s https://skald.icebit.app/ | grep -c 'cdn-cgi\|cloudflareinsights'     # 0: nothing added
   curl -sI -H 'Accept-Encoding: br, gzip' https://skald.icebit.app/ | grep -i content-encoding   # br or gzip
   ```

## Credits

The structure, the language script, the build check and the security headers follow
[solveig-site](https://github.com/icebit-no/solveig-site) (MIT). The fonts are under the SIL Open Font License; their
licences are in `src/fonts/`. The icon is Skald's, from its `assets/icon`.
