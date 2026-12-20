# skald.icebit.app

The site of [Skald](https://github.com/icebit-no/skald), Norwegian push-to-talk dictation that runs on your own
machine. Nynorsk at `/`, bokmål at `/nb`. What the site shows is described in Skald's `docs/design.md`, section Site.

It is a static site built with [Astro](https://astro.build): HTML, CSS, images and four small scripts, served as
files by Cloudflare Pages. There is no server code: no Pages Functions, no Worker, no database, no forms and no
cookies, and the page loads nothing from any other host.

## Develop

Node as in `.nvmrc`.

```sh
npm ci
npm run dev       # http://localhost:4321
npm test          # Node's own test runner (src/**/*.test.ts)
npm run build     # dist/, then scripts/check-dist.mjs
npm run preview   # the built site

npm ci --prefix deploy   # Wrangler, from its own lock file in deploy/
npm run check:pages      # serves dist/ as Cloudflare Pages does and checks each kind of address and its headers
```

The build reads Skald's releases from GitHub for «Sagaen», the download button and the stats page, and the stats
page's day-by-day download history from the `site-data` branch ([below](#the-stats-page)), so it needs the network;
`SKALD_RELEASES_FILE=src/fixtures/releases-stable.json SKALD_DOWNLOADS_FILE=src/fixtures/downloads.json npm run build`
builds both from fixtures instead. The build fails
when a page lacks its other language, has an inline script or style, loads anything from another host, has a broken
internal link, names a canonical or alternate address that is not its own on https://skald.icebit.app, is missing from
`sitemap.xml`, has a FAQPage question or answer it does not show, or when `_headers` lacks the security headers or
`robots.txt` does not name the sitemap. The one inline script it allows is the front page's structured data,
`<script type="application/ld+json">`, which tells search engines that Skald is a free application for macOS, Windows
and Linux and gives them «Spørsmål og svar» as a FAQPage: browsers never run a script of that type, so the content
security policy does not apply to it, and search engines read it only from the page itself. How the clips of Skald's
pill are recorded is in [scripts/capture/README.md](scripts/capture/README.md).

The picture a link to the site is shown with, `src/media/share-nn.png` and `share-nb.png` (1200 × 630 px), is the
hero of the built site standing still, without the language switch and the download buttons. After a change to the
hero, `npm run build` and then `node scripts/share-image.mjs` make it again; the script needs Google Chrome and
ImageMagick.

## The install script

`public/install.sh` is served at https://skald.icebit.app/install.sh, and the Linux card and the Linux download
button offer it as one line, `curl -fsSL https://skald.icebit.app/install.sh | sh` (`installScripts` in
`src/downloads.ts`), with a «Kopier» button beside it. It installs Skald's newest release for the user alone: it
unpacks the Linux tarball into `~/.local` as it lies under `usr/`, where Skald updates itself (D-99 in Skald's
`docs/decisions.md`). Before anything is installed it checks the download as Skald checks an update: the tarball
against the release's `SHA256SUMS`, and `SHA256SUMS` against its Ed25519 signature by the key in the script, the
newest line of `crates/skald-release/update-keys.txt` in icebit-no/skald. When Skald's releases are signed with a new
key, the key in the script changes with them. It needs `curl`, `tar`, `sha256sum`, `base64` and OpenSSL 3, and
speaks bokmål, as Skald's own command line does. `SKALD_VERSION=0.1.3` installs that version. `_headers` serves it
as `text/plain`, so «Les skriptet» shows it in the browser.

To try it against the real releases without touching your own `~/.local`:

```sh
HOME=$(mktemp -d) sh public/install.sh
```

## Deploy

The site is static files on Cloudflare Pages, in the project `skald-site`, uploaded from GitHub Actions (Direct
Upload). Cloudflare never builds the site or runs this repository's code; it serves what the workflow uploads.

### CI

`.github/workflows/build.yaml` runs on every pull request and push to `main`, when Skald has a new release
([below](#a-new-skald-release)) and by hand, on GitHub's own runners. The job **site** runs `npm test` and
`npm run build` with its checks, once with the release fixture and once with Skald's releases as they are (with the
run's `GITHUB_TOKEN`, so GitHub's limit is no concern). Then it installs Wrangler from `deploy/` and runs
`npm run check:pages`: `wrangler pages dev` serves `dist/` with Pages' own routing and `_headers`, and the script asks it for `/`, `/nb`, `/nb/`, `/nb.html`, an unknown address, a stylesheet and a clip
under `/_astro/`, an icon, `robots.txt` and `sitemap.xml`, and checks each answer's status and headers. A pull
request stops there: it never deploys and never sees a secret.

### How a deploy runs

On a push to `main`, when Skald has a new release ([below](#a-new-skald-release)) and by hand
(`gh workflow run build.yaml -R icebit-no/skald-site --ref main`), the job **site** builds and checks the site
as above and hands `dist/` on as an artifact. The job **deploy** then runs in the GitHub environment
`cloudflare-pages`, which admits only `main` and holds the token. It takes only `deploy/` from the repository,
installs Wrangler from its lock file without install scripts, and runs
`wrangler pages deploy dist --project-name=skald-site --branch=main`. Wrangler uploads the files Pages does not have
yet, and the new deployment is live at once at https://skald-site.pages.dev and https://skald.icebit.app.

Each run makes a new deployment, even when nothing changed; a Direct Upload is not one of the free plan's 500 builds a
month, which count only Cloudflare's own Git builds. An older deployment can be put back from the project's
Deployments in Cloudflare's dashboard (Rollback), as long as Pages keeps it: 30 days, or longer while it is among the
project's 100 most recent.

Wrangler is in `deploy/` with its own lock file, not in the site's `package.json`: the workflow uses two of its
commands (`pages deploy` and `pages dev`), and it pulls in 133 packages, workerd, Miniflare, esbuild and sharp among
them, which the site's `npm ci` does not need. Dependabot keeps it up to date with the rest.

### A new Skald release

`.github/workflows/release-check.yaml` runs once an hour. It reads Skald's releases from GitHub and the front page of
https://skald.icebit.app, and when «Sagaen» there lacks one that is not a pre-release, it starts `build.yaml` on
`main` and follows it to its end, so a build that fails fails the check too. Otherwise it builds nothing. It needs no
key: both lists are public, and the run's own token starts a workflow in its own repository. GitHub may start a
scheduled run late; to have a release on the site at once, start `build.yaml` by hand.

It looks only for releases that are missing. After the notes of a release are edited, or a release is deleted, build
the site by hand. GitHub turns a scheduled workflow off after 60 days without activity in the repository;
`gh workflow enable release-check.yaml -R icebit-no/skald-site` turns it on again.

### The stats page

`/stats` (bokmål at `/nb/stats`) shows how many times Skald has been downloaded from GitHub: the total, the total
over time, by system and by version. The counts are GitHub's own `download_count` for each release file, which is
public; the page counts the files a visitor installs and leaves the checksums and signatures out (`src/stats.ts`).
The page is open to anyone who knows the address, but it is not linked from the site, it asks search engines not to
index it, and it is left out of `sitemap.xml`; `check-dist.mjs` keeps the sitemap to the pages that do not ask to
stay out of search.

The total over time is not something GitHub keeps — its API gives only a running counter — so the site keeps it
itself. `.github/workflows/stats-snapshot.yaml` runs once a day: it reads the counts and appends today's total to
`downloads.json` on the **`site-data`** branch through the Contents API (`scripts/snapshot-downloads.mjs`), then, when
the file changed, starts `build.yaml` on `main` so the site is built and deployed with the new point. The history is
kept on `site-data` and not on `main` because `main` takes only pull requests (its ruleset), while `site-data` takes
the daily push; both the branch and the counts are public. The build reads `downloads.json` from `site-data` the way
it reads the releases (`src/history.ts`); before the first snapshot the file is not there and the page says it is
gathering data. The snapshot job runs only this repository's own script, never the site's code, and never sees the
Cloudflare token.

### What Pages serves

`public/_headers` gives every response the content security policy (`'self'` only), HSTS, `nosniff`,
`X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, a `Permissions-Policy` that turns off what the site does not
use, and `Cross-Origin-Opener-Policy` and `Cross-Origin-Resource-Policy: same-origin`. It takes off Pages' own
`Access-Control-Allow-Origin: *`. `Cache-Control` is `public, max-age=31536000, immutable` for `/_astro/*`, whose
names carry a hash, and `no-cache, no-transform` for the rest: pages are asked again each time, with an ETag, and
`no-transform` keeps Cloudflare's e-mail obfuscation from adding a script the policy would refuse. The 404 page gets
every header but Cache-Control, which Pages always sets to `no-store` for a 404. The project's own addresses on
`pages.dev` are sent with `X-Robots-Tag: noindex`, and every page names https://skald.icebit.app in its canonical link.
`robots.txt` lets every crawler in and names `sitemap.xml`, which lists `/` and `/nb`, each with both languages. On
skald.icebit.app, Cloudflare's managed robots.txt for the zone puts its own lines in front of the file's: they keep
AI training crawlers out and let search engines in.

Pages serves `index.html` at `/` and `nb.html` at `/nb`, and sends `/nb/`, `/nb.html` and `/index.html` with a 308 to
the address without the slash or the extension, so the site needs no `_redirects`. An address with no file gets
`404.html` with a 404. Pages compresses with gzip or Brotli itself, but not a response marked `no-transform`: the
files under `/_astro/` go out compressed, the pages as they are.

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
   curl -sI -H 'Accept-Encoding: br, gzip' https://skald.icebit.app/ | grep -i content-encoding   # none: no-transform
   ```

## Credits

The fonts are under the SIL Open Font License; their licences are in `src/fonts/`. The icon is Skald's, from its
`assets/icon`.
