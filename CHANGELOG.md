# Changelog

## [Unreleased]

## [0.0.13] - 2026-12-10

### Fixed

- `VITE_SITE_URL` (the canonical link and `og:url`) must be an `https:` address with no user name, password, query or fragment; any other non-empty value now stops the
  build with a message that names the variable and does not repeat the value. Before, the pattern accepted `https://user:secret@host/?key=1` and published it in every page, and an
  invalid value was dropped without a word. An empty value still means no canonical link.

### Changed

- The verifiable-record note tells a visitor to compare the signer's address with the one in the Meddleware guides and in the content hub's README, not only with this page (FU-0074).

## [0.0.12] - 2026-12-05

### Added
- The footer carries the trading disclosure a company's website must show ("Meddleware is a trading name of Meddleware Ltd, registered in
  England and Wales, company no. 17599393. Registered office: …" and a contact address), from `AppToolShell` in `@meddleware/ui` 0.1.49.

### Changed
- `@meddleware/ui` ^0.1.49 and `@meddleware/design-tokens` ^0.1.16.

## [0.0.11] - 2026-11-27


- Documentation pass (workspace documentation standard): every file has a header and line-level comments, every declaration a doc comment; `CONTRIBUTING.md` is new. The files synced from `@meddleware/frontend-config` now carry that package's commented templates (`npx mw-sync --write`). The built page is identical to the previous commit's apart from one header comment in `index.html`.
- CI: `HOME=/root` is set on the browser-test command only, not the whole job, so the runner no longer warns that it cannot read
  `/root/.docker/config.json`.
- `overrides.chrome-launcher: ^1.2.3`: Lighthouse CI (`@lhci/cli` 0.16.1, the newest) still asks for chrome-launcher 0.13, which pulls
  the deprecated `rimraf` 3, `glob` 7 and `inflight`; 1.2.3 drops them and Lighthouse CI runs unchanged (checked locally). Remove the
  override when `@lhci/cli` moves to chrome-launcher 1.

## [0.0.10] - 2026-11-19

- **Security:** the image is built on static-server 0.1.13 (Go 1.26.11), which fixes CVE-2026-97054 (HIGH, `net/http`) found in
  the 0.1.12 server by the release scan.

## [0.0.9] - 2026-11-19

- Shared packages for the storage rule (D134): nothing is stored before the visitor acts (`@meddleware/ui` remembers the colour
  mode only when asked, `wallet-adapter` keeps a chosen network for the tab only, the docs theme stores no colour mode, expired upload
  records are swept); `e2e/storage.spec.ts` checks it on every build.

## 0.0.8 — 2026-11-12

### Changed

- The header shows the Meddleware mark beside the site name, and the browser tab, home-screen and web-manifest icons are the shared brand icon set (`@meddleware/ui` ^0.1.42, `@meddleware/frontend-config` ^0.0.8). The page is now framed by `AppToolShell` (no docs or developer links, no second heading); the page itself looks the same. The app keeps no icon of its own: `public/favicon.svg` and the `<link rel="icon">` in `index.html` are removed, and `meddlewareApp` (`name` is the deployment's site name, default "Roadmap") emits `favicon.svg`, `favicon.ico`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png` and `site.webmanifest` and injects the links. The title, description and Open Graph tags are unchanged.
- No third-party fonts, scripts, styles, images or analytics (the page reads only its own host). CI workflows set `DO_NOT_TRACK=1`.
- Internal: `scripts/check-dist.mjs` also checks the icon set, one svg icon link and the manifest link. New tests: the mark in the header and no docs or developer links, no icon of the app's own, and (over the built `dist/`, run in CI after the build) the icon set once per page, no font file or font host, no third-party load and no origin beyond this site, the explorer and legal links and library namespaces.

## 0.0.7 — 2026-11-08

### Changed

- Wording for the public: the page explains "phases" and "items" in one line under the heading, the verifiable record explains the signer, the SHA-256 and Walrus beside the facts, and its checking steps are a numbered list. The last step no longer says the signing address must be one "the operator has published" (nothing is published yet): it says to check the signer is the one you expect, and that an address shown only on the page cannot vouch for itself. A signed record whose document is not on Walrus now says so instead of claiming it was stored. The empty page no longer says "check back soon". `llms.txt` and the package description lost the word "operator".
- Dates in a phase window and in the record are `<time>` elements.
- Internal: takes `@meddleware/ui` ^0.1.40, `@meddleware/web-utils` ^0.0.4 and `@meddleware/frontend-config` ^0.0.7; the audit gate, the licence notices and the inline-script check are the shared `mw-audit-gate`, `mw-third-party-licenses` and `mw-check-csp-inline` (local copies and the script's test removed); `vite.config.ts`, `vitest.config.ts` and `tsconfig.json` use `meddlewareApp`, `vueTestConfig` and the shared tsconfig base (`tsconfig.build.json` removed); `mw-sync --check` runs in CI; `AGENTS.md` is a pointer to `CLAUDE.md`.

## 0.0.6 — 2026-11-06

### Changed

- Image base `static-server` 0.1.12 and the dev tools of the Dependabot groups merged on 2026-11-06.

## 0.0.5 — 2026-11-06

### Changed

- Takes `@meddleware/ui` ^0.1.39 (the tab list items use `role="none"`) and the Dependabot merges of 2026-11-06: image bases `static-server` 0.1.12 and a refreshed `node` build image, and newer dev tools.

## 0.0.4 — 2026-11-05

### Changed

- Dependency alignment: `@meddleware/ui` ^0.1.38 (form-field edge contrast, sticky-offset and focus-not-obscured fixes), `@meddleware/design-tokens` ^0.1.13, `@meddleware/web-utils` ^0.0.2 and `@meddleware/frontend-config` ^0.0.2.

## 0.0.3 — 2026-10-31

- Shared shell, tone badges, token-only styling and accessibility gates

## 0.0.2 — 2026-10-30

- The status filter is an even two-by-two grid on a phone (it wrapped into ragged rows with empty cells) and a single compact row from 36em.
- `npm run shots`: screenshots of every page state at phone and desktop width in both themes, for looking at the page.

## 0.0.1 — released 2026-10-30

- The release passes `VITE_SITE_DESCRIPTION` and `VITE_SITE_URL` from repository variables as well as the name.
- The roadmap page: phases and items with public wording, status words and symbols, public dates in the visitor's time
  zone, a status filter, loading / error-with-retry / empty states, and the verifiable record of the signed snapshot.
- Defensive parsers for the two same-origin public routes (only displayed fields survive; malformed items are dropped).
- Link-preview tags (title, description, Open Graph, Twitter) in the static HTML from build arguments
  (`VITE_SITE_NAME`, `VITE_SITE_DESCRIPTION`, `VITE_SITE_URL`).
- Tests: parser, dates, page states, hostile text; Chromium tests under the production CSP (flows, link-preview tags,
  phone width, axe in every theme and season); `check:dist`.
- Page shell (header, heading, footer) on static-server with a same-origin CSP; generic `robots.txt` and `llms.txt`.
