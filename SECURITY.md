# Security policy

## Reporting a vulnerability

Report a vulnerability privately, not in an issue or a pull request:

- on GitHub, under the repository's **Security** tab → **Report a vulnerability**
  (https://github.com/icebit-no/skald-site/security/advisories/new), or
- by email to skald@icebit.no.

Write in Norwegian or English. Say what an attacker could do, at which address, and how to reproduce it.

A vulnerability in Skald itself, the app, goes to [icebit-no/skald](https://github.com/icebit-no/skald/security).

## What the site is

https://skald.icebit.app is a static site: HTML, CSS, images, fonts and three small scripts, built by Astro in
GitHub Actions and served as files by Cloudflare Pages. It runs no code on a server, has no Pages Functions or
Worker, no database, no accounts, no forms and no cookies, and loads nothing from another host. Every response
carries a content security policy that allows only the site's own files.

## What is in scope

- **The pages:** a way to make a page run a script or load something the content security policy should refuse,
  to inject content into a page, or to send a visitor somewhere other than where a link says.
- **The download button and the install commands:** a way to make the site offer a file or a command that is not
  Skald's own release.
- **The build and the deploy:** a way for a pull request, an issue, a fork or a dependency to reach the Cloudflare
  token, to deploy to the site, or to change what is deployed, through `.github/workflows/build.yaml`, the
  environment `cloudflare-pages`, or the packages in `package-lock.json` and `deploy/package-lock.json`.
- **The headers** in `public/_headers`: one that is missing or weaker than the README says.

Out of scope: Cloudflare's and GitHub's own platforms, denial of service by sheer traffic, and reports from
automated scanners without a way to exploit them.

## Supported versions

Only what is live at https://skald.icebit.app, built from `main`. A fix is deployed by merging it.
