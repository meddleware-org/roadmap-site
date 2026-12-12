# Security Audit — `roadmap-site`

**Classification:** Internal security review
**Project:** repos/roadmap-site (the public roadmap page of a content hub)
**Project type:** Vue app (static site)
**Template:**

- AUDIT_TEMPLATE.md (2026-11-01)
- AUDIT_TEMPLATE_TS.md (2026-11-01)
- AUDIT_TEMPLATE_VUE.md (2026-11-01)
- AUDIT_TEMPLATE_IMG.md (2026-10-08)
- AUDIT_TEMPLATE_A11Y.md (2026-11-01)
- AUDIT_TEMPLATE_RFC.md (2026-11-19), applied in full: HTTP, Fetch, security headers, robots, `security.txt`, link-preview and canonical tags, manifest, timestamps, the two data routes (B.RFC-1)
- AUDIT_TEMPLATE_IOP.md (2026-11-19), applied in full for a read-only public page: the data and feeds it shows, the dependencies it needs (B.IOP-1 to B.IOP-3)
- AUDIT_TEMPLATE_PRIV.md (2026-11-20), applied in full (B.PRIV-1 to B.PRIV-3)
- AUDIT_TEMPLATE_DOCS.md (2026-11-20), applied in full (B.DOCS-1 to B.DOCS-3)
- AUDIT_TEMPLATE_CONF.md (2026-11-26), applied in full (B.CONF-1 to B.CONF-3)

The five lenses added from RFC to CONF had their front-matter fields recorded in the 2026-11-26 Part B pass ("Part B documentation pass" below) but were not cited here and had no Section B inventories, baselines or findings; they are carried out in full on 2026-12-10.

**Package manager / lockfile:** npm 11, package-lock.json committed
**Module format:** ESM
**Publish model:** not published to npm (image only)
**Runtime targets:** browser
**Peer dependencies:** none
**Build tool:** vite 8, @vitejs/plugin-vue 6, vue 3.5
**Hosting:** static-server 0.1.11 image
**Embedding hosts:** none
**VITE_* inventory:** VITE_SITE_NAME, VITE_SITE_DESCRIPTION, VITE_SITE_URL
**Images:** quay.io/meddleware-org/roadmap-site (0.0.2)
**Base images:** node:26-slim@sha256:0d1e3358… (build, $BUILDPLATFORM) · static-server:0.1.11@sha256:94685b94… (runtime)
**Runtime user:** 65534   **Runtime FS:** read-only
**Deployed by:** the instance's `post-bootstrap/content-hub/` (C9)
**Build args:** VITE_SITE_NAME, VITE_SITE_DESCRIPTION, VITE_SITE_URL — not secret
**Deployment status:** *(Current, 2026-12-10: `package.json` is at `0.0.12` (released 2026-12-05, the footer's trading disclosure); the public host answers 200 and serves the page with the deployment's name, canonical link and Open Graph tags (read live 2026-12-10, B.RFC-1). The statements below are earlier history, kept as written.)* *(Latest, 2026-11-07 last batch: `0.0.6` is released (CI green, signed) and deployed; pinned `sha256:ddf37294…371d` by consensus, the running pods' image digest equals it. It takes the `static-server` 0.1.12 base and the merged dev tools.)* *(Latest, 2026-11-06 follow-up wave: `0.0.5` is released (CI green, signed) and deployed; pinned `sha256:508217f3…254a` by consensus, the running pods' image digest equals it. It takes `@meddleware/ui` 0.1.39 where the app uses it and the Dependabot merges of 2026-11-06 (image bases, dev tools).)* *(Current, 2026-11-05: `0.0.4` is released (image, CI green, signed) and deployed; `config/images.yaml` pins `sha256:39b3d734…c824` by consensus (quay.io and Docker Hub agree, cosign valid) and the running pod's image digest equals it; the public host answers 200 and the rendered footer links to `https://meddleware.co.uk/legal/`. The text below is the earlier history, kept as written.)* live on testnet (R2, 2026-10-30); 0.0.2 released, pinned by consensus (cosign valid) and deployed 2026-10-30
**Review date:** 2026-10-29; 0.0.2 re-verified 2026-10-30 against screenshots (filter layout on phones fixed; deployed); 0.0.3 released 2026-10-31 (Shared shell, tone badges, token-only styling and accessibility gates); frontend-wave delta review 2026-11-01 (real review of the 2026-10-19 → 2026-11-01 changes; see the delta section) · 2026-11-07 (mainnet-readiness sweep) · 2026-11-08 (brand mark) · 2026-11-26 (Part B documentation pass) · 2026-12-10 (RFC, IOP, PRIV, DOCS and CONF lenses applied; 0.0.12)
**Reviewer:** Internal review
**Severity ceiling:** Low — a static page of public data, no input, no credentials
**Status:** RFC, IOP, PRIV, DOCS and CONF lenses applied 2026-12-10: F11 to F13 found and RESOLVED (unreleased), F14 RESOLVED 2026-12-11 (FU-0211), F15 OPEN (generated page, handed to the workspace). 15 findings: 7 Positive (F1 to F5, F7, F8; F3 was Info and is resolved), 4 RESOLVED (F10 to F13), 1 ACCEPTED (F6), 2 DEFERRED (F9: FU-0074; F14: FU-0211), 1 OPEN (F15). Earlier: Part B documentation pass 2026-11-26 (F10 RESOLVED); C8 — the roadmap page implemented; 42 vitest tests; 14 Chromium tests (flows, link-preview tags, phone width, axe in every theme and season); lint, type-check, build, CSP and dist checks green; the runtime image built from this `dist` passes `scripts/smoke.sh`. The full image build waits for nothing unpublished (the site has no unpublished dependency)

---

## Executive summary

A scaffold: the build, test, lint and release pipeline and the structure the next steps fill. The positive findings
record the properties fixed now; the deferred ones name the step that delivers the rest. Nothing is published.

**2026-11-01 update.** The page was rebuilt on the shared shell and its date helpers moved to web-utils. The review found nothing to fix: the two reads are bounded and validated, the page claims no verification it does not perform, and the four states pass the shared sweep on five browsers (F7, F8).

## Threat model / trust boundaries

| Actor | Holds / proves | Can do | Bounded by |
| --- | --- | --- | --- |
| Dependency authors | code in the lockfile | run at build and in the bundle | lockfile, audit gate, licence check |
| CI and the registries | the published artefact | serve it | OIDC publishing, provenance, digest pins |
| The content hub service | the API responses | data shown or used | server-side enforcement; the client mirrors only |

## Severity scale

Critical / High / Medium / Low / Info / Positive (unchanged across the corpus).

## Scope

The repository at 0.0.1 (sources, tests, workflows, Dockerfile, scripts/smoke.sh). Environment: Node 24, npm 11, podman 4.9.3.

## Findings

### F1 — Positive: same-origin, read-only page
**Severity:** Positive
**Where:** `Dockerfile` CSP (`connect-src 'self'`)
**Issue:** —
**Impact:** the page contacts only its own host
**Remediation / evidence:** `scripts/smoke.sh`; `npm run check:csp`

### F2 — Positive: semantic structure (one h1 in main)
**Severity:** Positive
**Where:** `src/App.vue`
**Issue:** —
**Impact:** accessible, predictable for readers and agents
**Remediation / evidence:** `tests/app.test.ts`

### F3 — The roadmap is rendered
**Severity:** Positive (was Info, DEFERRED)   **Disposition:** RESOLVED (2026-10-29, C8)
**Where:** `src/RoadmapView.vue`, `src/components/*`
**Issue:** —
**Impact:** Phases and items show with public wording, status, dates and a filter; loading, error (with retry), empty and timeout states are handled.
**Remediation / evidence:** `tests/app.test.ts`, `e2e/site.spec.ts`.

### F4 — Positive: nothing but the displayed fields can reach the page
**Severity:** Positive
**Where:** `src/lib/roadmap.ts` (`parseRoadmap`, `parseSnapshot`)
**Issue:** —
**Impact:** The parser keeps only the fields the page shows, bounds their lengths, and drops malformed or unknown entries.
Even if a response gained an internal field (or was tampered with), it cannot be displayed. Links must be https and pass `safeHref`.
**Remediation / evidence:** `tests/roadmap.test.ts` (leak test with `SECRET`/`internal_*`/`visible_bot` fields), `tests/app.test.ts`, `e2e/site.spec.ts` (the body text contains none of them).

### F5 — Positive: link previews and accessibility
**Severity:** Positive
**Where:** `vite.config.ts` (meta plugin), `StatusPill`, `StatusFilter`
**Issue:** —
**Impact:** Title, description and Open Graph / Twitter tags are in the static HTML (crawlers and unfurlers do not run script); canonical and `og:url` appear only when an https address is configured. Statuses are words with a symbol; no WCAG 2.2 AA violation in any theme or season; no sideways scroll at 375 px.
**Remediation / evidence:** `scripts/check-dist.mjs`, `e2e/site.spec.ts` (tags, phone width, 8 axe runs).

### F6 — The snapshot note depends on a second route
**Severity:** Info   **Disposition:** ACCEPTED
**Where:** `src/RoadmapView.vue`
**Issue:** The verifiable record needs `/public/v1/snapshot` on the same host, so the ingress for the roadmap host routes that exact path too (ARCHITECTURE.md §3).
**Impact:** If the route is not exposed, or no snapshot exists, the note is simply absent; the roadmap is unaffected.
**Remediation / evidence:** `tests/app.test.ts` ("stays quiet when there is none or it fails").

### Frontend wave delta review (2026-11-01) — 0.0.3 reviewed · 0.0.4 released and deployed 2026-11-05

Scope: the changes since the last substantive entry (2026-10-30, 0.0.2, which fixed the phone filter layout from screenshots): 0.0.3 — the page rebuilt on `UiAppShell` and `@meddleware/ui` components (`StatusFilter` and `StatusPill` deleted; token-only styling), its date formatting moved to `@meddleware/web-utils` (`lib/format.ts` deleted), `lib/roadmap.ts` parsing tightened, and the five-browser sweep. The package is private (the image is the artefact). The release tool's "re-verified" marks for these releases recorded no review; this section is the review. Read: `RoadmapView.vue` (the two API reads), `lib/roadmap.ts` (`parseRoadmap`, `parseRoadmapSnapshot`: what is accepted and refused), `SnapshotNote.vue` (the verification note and its links), `main.ts`, the Dockerfile and CSP, the workflows and the tests; and, live, the two public documents it reads. Ran (with the locally packed `ui` 0.1.38, `design-tokens` 0.1.13, `web-utils` 0.0.2, `frontend-config` 0.0.2): the audit gate (0 not allowlisted; the two `extract-zip` advisories are allowlisted until 2027-01-31), `vue-tsc`, lint (stylelint, eslint, html-validate), `vitest` (4 files, 37 tests (the audit said 42 at 0.0.2: the date-format tests moved to web-utils with the code)), the production build and `check:csp` and `check:dist` (no inline script in the built page; no audit page in the build), `npm pack --dry-run` (not applicable: the package is private and ships as an image), and the browser suite on Chromium, Firefox, WebKit, a Pixel 7 and an iPhone 14 with the CI font (DejaVu Sans through fontconfig): **330 passed in 5.5 minutes**.

### F7 — Positive: the page reads two public documents with a size cap and shows only what validates
**Severity:** Positive
**Where:** `src/RoadmapView.vue`, `src/lib/roadmap.ts`, `src/components/SnapshotNote.vue`
**Evidence:** both reads go through `fetchJson` (web-utils 0.0.2: a timeout, `credentials: 'omit'` and, since this release, a default 1 MiB cap; the live documents are 2.1 KB and 1.1 KB, so the cap leaves about 500× headroom) and are parsed by `parseRoadmap` (`schema_version` 1 and a phase list, else null) and `parseRoadmapSnapshot` (a missing or unrecognised snapshot is "none yet", not an error); a snapshot's blob link is shown only when it is `https` and at most 500 characters and then goes through `safeHref`; the signer's account link goes through `suiExplorerUrl`. The snapshot is **not** verified by the page — it says how to (fetch the blob, compare its SHA-256, verify the personal-message signature, check the signer) — so nothing here claims a verification it did not do. The unit tests answer with real `Response` objects, so the bounded read path is the one under test. The live `/public/v1/snapshot` has the keys the parser expects (`schema`, `snapshot`, `blob_url`, `verify`), compared 2026-11-05.

### F8 — Positive: the shared sweep covers every screen and passes on five browsers with the CI font
**Severity:** Positive
**Where:** e2e/a11y.spec.ts (`defineA11ySuite`, AAA `gate`)
**Evidence:** four states — the roadmap, the verifiable-record section opened, an empty roadmap and a failing API (HTTP 503) — each at AA and AAA (gating) in all ten theme × season looks, at 320 px, 200% text, in forced colours, under reduced motion and by keyboard, on five browser projects: 330 tests passed with the CI font.

### F9 — The signer address shown to visitors has no independent public source

**Severity:** Info   **Disposition:** DEFERRED (FU-0074)
**Where:** `src/components/SnapshotNote.vue` (step 4 of the verification list)
**Issue:** the record tells a visitor to check that the signing address is the signer they expect. The address of the snapshot signer appears only in the private ADR-0007, on `/public/v1/snapshot` and on this page; no public page states it, so a visitor has nothing independent to compare it with. The text used to say the address must be "the one the operator has published", which was not true of anything published today; it now says that an address shown only on this page cannot vouch for itself (compared with `content-hub-service` `docs/SNAPSHOT.md` and ADR-0007 section 6, 2026-11-08).
**Impact:** the signature proves the document was signed by that key, not by Meddleware; the check is only as strong as a second source for the address. Nothing is overstated by the page.
**Remediation / evidence:** a decision on where to publish the address (docs site, the machine host) and a link from step 4 (FU-0074). The address shown is public data and is unchanged.

### F10 — Drift: no `CONTRIBUTING.md`, most declarations, workflows and files undocumented
**Severity:** Low   **Disposition:** RESOLVED (2026-11-26, unreleased)
**Where:** the repository had no `CONTRIBUTING.md`, and most files (the configurations, the workflows, the scripts, the components' templates and styles, the tests and the e2e helpers) had no header or line-level comments.
**Remediation / evidence:** `CONTRIBUTING.md` is written; every file carries a header and line-level comments and every declaration a doc comment (`node scripts/check-docs.mjs --report roadmap-site` in the workspace: all 45 measured files meet the standard). The files synced from `@meddleware/frontend-config` (dependabot, postcss, stylelint, the allow-list) were refreshed from its commented templates with `npx mw-sync --write`; they match the published package only after that package's next release (Phase 5). The built bundle is unchanged: every built file is identical to the previous commit's once the scoped-style and chunk hashes are normalised.

### F11 — The canonical address could carry a credential, and an invalid one was dropped silently
**Severity:** Low   **Disposition:** RESOLVED (2026-12-10, unreleased)
**Where:** `vite.config.ts` (the `meta` plugin: the check on `VITE_SITE_URL`), now `scripts/site-url.ts::canonicalUrl`.
**Issue:** found by the CONF lens (*Validated early*, *Never echoed*). The test was `/^https:\/\/[^\s"<>]+$/`, which accepts `https://user:secret@host/?key=1#x`; the value became the canonical link and `og:url` of every page, in the static HTML that crawlers and link previews read. A value that failed the test was left out without a word, so a typo cost the canonical link silently.
**Impact:** none today (the live page carries `https://roadmap.meddleware.co.uk/`, read 2026-12-10); a build argument pasted with a token would have been published in every page.
**Remediation / evidence:** `canonicalUrl` parses with `URL` and accepts only `https:` with no user name, password, query or fragment (and none of the characters that could leave an attribute); an empty value still means no canonical link; anything else throws a message that names `VITE_SITE_URL` and repeats nothing. `tests/site-url.test.ts` (10 tests): accepted forms (a host, a path, a port, with and without the trailing slash) and nine refused forms. Builds run 2026-12-10: a credential-bearing value fails with the one-sentence message; `https://r.example.org` produces the canonical link and `og:url`.

### F12 — Timestamps were accepted if `Date.parse` could read them
**Severity:** Info   **Disposition:** RESOLVED (2026-12-10, unreleased)
**Where:** `src/lib/roadmap.ts::when` (every `updated_at`, `due_at`, `window_*`, `generated_at`, `expires_at`).
**Issue:** found by the RFC lens (*Data and identifiers*: timestamps are RFC 3339). The page checked only that `Date.parse` returned a number, so "Dec 5, 2026", a bare date or a day number passed and went into `<time datetime>`, which the HTML standard requires to be a valid date and time string.
**Impact:** none today: the service writes RFC 3339 (`DateTime<Utc>`), and every fixture is. A malformed value from a tampered response would have produced an invalid attribute instead of being dropped like every other malformed field.
**Remediation / evidence:** `when` now requires the RFC 3339 form (date, `T`, time with optional fraction, `Z` or an offset) as well as a parseable date. `tests/roadmap.test.ts`: nine cases (kept: `Z`, offset with fraction, lower-case `t` and `z`; dropped: "Dec 5, 2026", a bare date, a space instead of `T`, no seconds, month 13, "1").

### F13 — Repeated comment lines
**Severity:** Info   **Disposition:** RESOLVED (2026-12-10, unreleased)
**Where:** `src/RoadmapView.vue` (one line twice) and `vite.config.ts` (one line twice, and two `//` blocks that the `/** */` comment below each already said).
**Issue:** found by the DOCS lens (*Declarations and rationale*); a scan of every tracked file for a comment line repeated within three lines found these. **Impact:** none. **Remediation / evidence:** the copies are removed (comments only; type-check, lint, tests and build pass).

### F14 — The front matter said the documentation lint was on; it is not
**Severity:** Info   **Disposition:** RESOLVED 2026-12-11 (FU-0211: `docs: true` is set in `eslint.config.ts` and the lint passes)
**Where:** this audit's "Doc lints" row (2026-11-26); `eslint.config.ts` (`vueApp({ name })`, no `docs: true`).
**Issue:** found by the DOCS lens (*Accuracy*): the row claimed a control that is off (the option is off by default and no repository sets it on 2026-12-10). **Impact:** none on the code (every declaration is documented: B.DOCS-1). **Remediation / evidence:** the row is corrected; turning the lint on is FU-0211's second wave.

### F15 — `docs/INTEROP.md` is behind the live page
**Severity:** Info   **Disposition:** OPEN (the page is generated from the workspace's `config/interop.yaml`, being edited by another session; a follow-up id is for the maintainer to assign)
**Where:** `docs/INTEROP.md` ("Planned": `/.well-known/security.txt` "which none of the public hosts serves yet", "Open Graph link-preview tags (none are on the landing page, docs or dashboard today)").
**Issue:** found by the DOCS and RFC lenses (*Accuracy*). On 2026-12-10 `https://roadmap.meddleware.co.uk/.well-known/security.txt` answers 200 as `text/plain` with Contact, Expires (2027-11-30), Preferred-Languages, Canonical and Policy (the ingress's single answer, D157), and the page carries a canonical link and Open Graph and Twitter-card tags from this repository's own build.
**Impact:** none on the code; the standards page understates what is spoken.
**Remediation / evidence:** move those two rows from *Planned* to *Spoken today* in `config/interop.yaml` and regenerate; not done here because the file belongs to the workspace.

### Delta notes (A11Y lens, `AUDIT_TEMPLATE_A11Y.md`)
- **Support promise:** the shared browserslist (`@meddleware/frontend-config/browserslist-config`); build target through `viteTarget()`; compat lints on.
- **Accessibility gates:** the shared sweep over four states (axe AA and AAA `gate`; 320 px reflow; 200% text; forced colours; reduced motion; keyboard incl. focus not obscured), Lighthouse CI on the production build, `check:csp` and `check:dist`, five browser projects in CI. Roadmap is light by default (brand choice, D103); the stored choice wins.
- **Known exceptions:** none disabled; the 44 px enhanced target size, link purpose, reading order and screen-reader announcements are reviewed from screenshots (`npm run shots`), not automated.
- **Supply chain:** `.github/audit-gate.mjs` with two dated `extract-zip` allowlist entries (dev-only, via `@lhci/cli`, expiry 2027-01-31, D104; OPERATOR_TASKS.md) and the `basic-ftp`/`tmp`/`zod` overrides; Dependabot (npm, Actions, Docker); `@meddleware/frontend-config` is a dev dependency (its audit F5).

## Part B documentation pass (2026-11-26)

Scope: every tracked file of the repository (51 files, 45 measured by the documentation standard's file measure, 3 excluded: the lockfile, `LICENSE` and the generated `docs/INTEROP.md`) read against the workspace's `docs/operations/DOCUMENTATION_STANDARD.md` and annotated (Part B Phase 1, the forty-fourth, the thirteenth frontend app repository (the third site) repository); the DOCS, RFC, IOP, PRIV and CONF lenses applied for the first time.
After: `npm ci` (Node 26), `npm run type-check`, `npm run lint`, `npm test` (38 passed, 6 skipped without a build), `npm run build`, `npm run check:dist`, `npm run check:csp`, `REQUIRE_DIST=1 npx vitest run tests/dist.test.ts` (6 passed) and `npm run test:e2e` on Chromium (72 passed, the shared storage suite included). The documentation change is comment-only apart from what the findings above record: every built file is identical to the previous commit's once the scoped-style and chunk hashes are normalised.
**Not run here:** the four other browser projects, Lighthouse CI and the image build with `scripts/smoke.sh` (they need the CI image, Docker or network access; the changes to those files are comments).

**Front matter (DOCS, RFC, IOP, PRIV and CONF lenses, added 2026-11-26):**

| Field | Value |
| --- | --- |
| Documentation status | ledger (workspace `docs/audit/DOCS_LEDGER.tsv`): 51 tracked files, 45 measured and meeting the standard, 3 excluded (the lockfile, `LICENSE` and the generated `docs/INTEROP.md`), the rest data |
| Required documents | README, CHANGELOG, SECURITY, CONTRIBUTING (added 2026-11-26), LICENSE (0BSD), CLAUDE.md, AGENTS.md: all present |
| Doc lints | `check-docs.mjs` (workspace) is the only gate. The shared `eslint-plugin-jsdoc` fragment (`vueApp({ docs: true })`) is not on here (corrected 2026-12-10, F14, FU-0211) |
| Standards spoken | Content Security Policy (W3C), sent as a header; HTTP Strict Transport Security (RFC 6797); Web App Manifest (W3C); Robots Exclusion Protocol (RFC 9309) at /robots.txt; llms.txt (a community convention, not a formal standard); WCAG 2.2 level AA with AAA contrast (W3C), tested on every change; No cookie and no browser storage before an action, tested on every change; RFC 3339 timestamps; Two public data routes (/public/v1/roadmap and /public/v1/snapshot) from content-hub-service; A signed snapshot of the roadmap (the list is `docs/INTEROP.md`, generated from the platform's interoperability map) |
| Deviations | none |
| Drafts relied on | none |
| Personal data | none held by this repository; no cookie and no stored value of its own. The colour mode is the shared package's and is stored only after the visitor ticks "Remember on this device". Nothing is stored before the visitor acts (the shared `e2e/storage.spec.ts` checks it) |
| Requests to other hosts | its own origin only: `/public/v1/roadmap` and `/public/v1/snapshot` (the hub's public routes, same-origin, no CORS, no credentials). The signer and the stored document are links a reader follows, not requests the page makes |
| Dependencies and exit | the hub's public process (`content-hub-service`) behind the ingress, `@meddleware/ui`, `web-utils` and the design tokens; the static-server image; Cloudflare; quay.io, Docker Hub and the self-hosted registry; GitHub Actions, npm, Sigstore, Trivy and Dependabot |
| Configuration | `VITE_SITE_NAME`, `VITE_SITE_DESCRIPTION` and `VITE_SITE_URL` (build arguments that fill the title, the link-preview tags and the canonical link; documented in `.env.example`); none is a secret. The canonical address is used only when it is a plain https address, and every value is escaped before it reaches the page |
| Configuration surface (CONF, 2026-12-10) | build time only: `VITE_SITE_NAME`, `VITE_SITE_DESCRIPTION`, `VITE_SITE_URL` (Docker build arguments, read in `vite.config.ts` through `loadEnv`; `VITE_SITE_NAME` also in `src/App.vue`) and the Dockerfile's `ARG CSP`; no runtime configuration: the page reads no file and no environment, and both data routes are fixed same-origin paths (`ROADMAP_PATH`, `SNAPSHOT_PATH` in `src/lib/roadmap.ts`). One typed list: `src/env.d.ts` and `.env.example` |
| Values that can carry a credential (CONF) | `VITE_SITE_URL` only (an address written into every page as the canonical link and `og:url`); since 2026-12-10 a user name, password, query or fragment stops the build and the message names the variable and never repeats the value (F11). The other two values are public text, escaped on the way into the page |
| Echo check (CONF) | `tests/site-url.test.ts` ("refuses … and does not repeat it": nine forms, each with `hunter2` or the host, asserting the message contains neither) |

**B.RFC-3 Deviations:** none. **B.IOP:** the page is a static bundle that any static host can serve with the documented headers, and it holds no data a person could need to take away; the interfaces it consumes are the platform's published ones (`docs/INTEROP.md`). There is no written deprecation policy beyond the platform's rule that releases before mainnet are patch bumps with the changelog naming what broke.

## Section A — Invariant verification matrix

| # | Invariant (plain statement) | Enforced / asserted at (`file:fn`) | Proven by (test / code-assert / cross-project) | Status |
| --- | --- | --- | --- | --- |
| I1 | same-origin, read-only page | `Dockerfile` CSP (`connect-src 'self'`) | `scripts/smoke.sh` | HOLDS |
| I2 | semantic structure (one h1 in main) | `src/App.vue` | `tests/app.test.ts` | HOLDS |
| I3 | only the fields the page shows can reach it; nothing internal | `src/lib/roadmap.ts` | `tests/roadmap.test.ts`; browser leak check | HOLDS |
| I4 | untrusted text renders as text; links only https via `safeHref` | templates, `SnapshotNote.vue` | hostile-text tests (component and browser) | HOLDS |
| I5 | only two same-origin routes are read, without credentials | `RoadmapView.vue` | `tests/app.test.ts` (paths, `credentials: 'omit'`); CSP in the browser tests | HOLDS |
| I6 | statuses are words first; WCAG 2.2 AA in every theme and season; no sideways scroll at phone width | `StatusPill`, `StatusFilter` | `e2e/site.spec.ts` | HOLDS |
| I7 | link-preview tags are static; no test support in `dist` | `vite.config.ts`, `scripts/check-dist.mjs` | CI step | HOLDS |

## Section B — Supply-chain, publish-authority & capability matrix

### B.1 Dependency & CVE risk

| Dependency | Pinned version / rev / object ID | Liveness dependency? | CVE / audit status | Notes |
| --- | --- | --- | --- | --- |
| npm dev and runtime dependencies | `package-lock.json` | build only (runtime: vue, @meddleware/ui, design-tokens) | 0 high/critical (2026-10-25) | |

### B.2 Publish authority, capabilities & secret custody

| Authority / capability / secret | Where minted / held | Custody | Gates | Immutability / rotation plan |
| --- | --- | --- | --- | --- |
| npm publish | CI on `v*` tags | GitHub OIDC (trusted publishing / keyless cosign) | releases | trusted publisher configured at R2 |

Actions pinned by SHA, `permissions: contents: read` by default, release gate = CI (`verify`), Dependabot present —
all hold (copied from the fleet workflows).

### B.RFC-1 / B.RFC-2 / B.RFC-3 Standards (RFC lens, 2026-12-10)

Live read of the public host on 2026-12-10 (`curl -sD -` of `/`, `/.well-known/security.txt` and `/robots.txt` on `roadmap.meddleware.co.uk`): 200, no `Set-Cookie`, HSTS `max-age=31536000; includeSubDomains`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, a Content-Security-Policy equal to the Dockerfile's with the server's nonce added to `script-src` (the image's own check in `scripts/smoke.sh` expects exactly that).

| Interface | Standard (and version) | Role | Where | Conformance evidence | Deviation |
| --- | --- | --- | --- | --- | --- |
| The two data reads | HTTP semantics (RFC 9110), JSON (RFC 8259); Fetch Standard (`credentials: 'omit'`, a 10 s timeout, a 1 MiB cap through web-utils `fetchJson`) | consumes | `src/RoadmapView.vue`, `src/lib/roadmap.ts` | `tests/app.test.ts` (paths, credentials, timeout, retry), `tests/roadmap.test.ts` | none |
| Timestamps | RFC 3339 | consumes | `src/lib/roadmap.ts::when` | `tests/roadmap.test.ts` (nine cases) | none since F12 |
| Page markup | HTML Living Standard (one `main`, one `h1`, `<time datetime>`); `html-validate` on every component | implements | `src/**/*.vue` | `npm run lint:html`, `tests/app.test.ts` | none |
| Link previews | `rel=canonical` (RFC 6596), the Open Graph protocol (ogp.me) and Twitter cards (vendor conventions, not standards) | implements, fixed at build time | `vite.config.ts` (`meta` plugin), `scripts/site-url.ts` | `scripts/check-dist.mjs`, `e2e/site.spec.ts` (tags), `tests/site-url.test.ts`; live: canonical, `og:url`, `og:title`, `twitter:card` present | the two preview vocabularies are not standards; the page works without them |
| Security headers | Content Security Policy (W3C), HSTS (RFC 6797) | the static-server image sends them; this repository supplies the policy | `Dockerfile` (`ARG CSP`), `scripts/smoke.sh` | `npm run check:csp`; the browser tests run under the policy; live headers above | none |
| Crawlers | Robots Exclusion Protocol (RFC 9309) | implements; the deployment mounts its own file | `public/robots.txt` (`User-agent: *`, `Allow: /`); live file carries the platform's `Content-Signal` line | `docs/operations/ROBOTS.md` (live map); live read 2026-12-10 | the `Content-Signal` preference vocabulary is a vendor extension on the live file, not this repository's |
| Security contact | `/.well-known/security.txt` (RFC 9116) | not served by the page's image; answered once for every host at the ingress (D157) | the instance's ingress | live read 2026-12-10: 200 `text/plain`, Contact, Expires 2027-11-30, Preferred-Languages, Canonical, Policy | none |
| Web App Manifest | W3C | implements, through `@meddleware/frontend-config` | `vite.config.ts` (`meddlewareApp({ name })`) | `tests/dist.test.ts` (the manifest's name) | none |
| Agent text | llms.txt (a community convention) | implements an optional file | `public/llms.txt` | none needed | informal |
| The signed record | a Sui personal-message signature over a canonical JSON document (SHA-256 of the bytes) | consumes the description; **does not verify** (the note says how) | `src/components/SnapshotNote.vue`, `src/lib/roadmap.ts::parseRoadmapSnapshot` | the service's contract test against `@mysten/sui` | the canonical form is the service's own (keys sorted, no whitespace, integers only: `docs/SNAPSHOT.md`), not RFC 8785 (a recorded deviation, FU-0274, 2026-12-12: the signature covers the stored bytes, so nothing re-canonicalises); RFC-M6 is the service's row, not this page's |
| Accessibility | WCAG 2.2 AA and AAA | implements | the components | `e2e/a11y.spec.ts` (A11Y lens) | none |
| Image and provenance | OCI image and distribution specifications, Sigstore keyless signing, SPDX `0BSD` | consumes | `Dockerfile`, `.github/workflows/docker-publish.yml` | the signed digest the deployment pins | none |

**B.RFC-2 Non-final standards:** none on a request path (llms.txt and the preview vocabularies are conventions the page does not depend on). **B.RFC-3 Deviations:** none of this repository's; no format of its own. The listed difference in the signed record's canonical form is recorded for the service's audit.

### B.IOP-1 / B.IOP-2 / B.IOP-3 Interoperability and exit (IOP lens, 2026-12-10)

- **B.IOP-1 Export and exit drill:** not applicable: the page holds no data about anyone, and nothing of a visitor's remains after a visit. What the page shows is public and available without it: the same roadmap as JSON (`/public/v1/roadmap-bot`), the feeds (`feed.json`, `feed.xml`, `feed.atom`) and the OpenAPI document on the machine host (`feeds.`), and the signed record on Walrus that anyone can verify without trusting the hub (`docs/SNAPSHOT.md`). A successor can serve the data with any front end.
- **B.IOP-2 Exit register entries** (`DEPENDENCY_EXIT_REGISTER.md`, read 2026-12-10): Cloudflare Tunnel (medium) and the Cloudflare edge (the zone's DNS and WAF, medium); GitHub (medium); the npm registry (low); quay.io and Docker Hub (low); Sigstore (medium); Let's Encrypt through cert-manager (low); the Walrus network and public aggregators (medium) for the signed record's stored copy. Exit paths were not exercised in this pass.
- **B.IOP-3 API stability:** the page defines no API. It reads two routes of `content-hub-service` whose shapes the service's contract tests pin; the parsers keep only known fields, so an added field is ignored and a removed one drops the item or the note. Releases before mainnet are patch bumps with the changelog naming what broke.
- **Other §A rows:** *Compatible competition*: nothing blocks another client (the routes are public; the host's bot policy is the edge's). *Incentives*: no advertising, tracking or sale. *Self-hosting*: build the image from the `Dockerfile` with the three build arguments; the page needs a hub's public process behind the same host.

### B.PRIV-1 / B.PRIV-2 / B.PRIV-3 Privacy (PRIV lens, 2026-12-10)

**B.PRIV-1 Personal-data inventory:** none. The page receives no input, holds no account and stores nothing about a visitor; the data it shows is the organisation's public roadmap. Special categories and children: none, because nothing is collected. On-chain data: the signed record names the signer's Sui address (an organisational key, public by design, F9) and nothing about a person.

**B.PRIV-2 Client-side inventory:** the shared storage suite (`e2e/storage.spec.ts`, `@meddleware/frontend-config/storage`) asserts that nothing is stored and no other host is asked for anything before the visitor acts; the only key afterwards is `mw-color-mode`, written only after "Remember on this device" is ticked (STORAGE_LEDGER B2). Hosts contacted: the page's own origin (`/public/v1/roadmap`, `/public/v1/snapshot`). The signer's account link and the stored document are links a reader follows. STORAGE_LEDGER row B13 lists Cloudflare's bot-defence cookies on this host from a headless browser run on 2026-11-19; the 2026-12-10 `curl` saw no `Set-Cookie` (a script-less request cannot show them), and the browser probe was not repeated against the live host.

**B.PRIV-3 Log review:** the page writes no log (no `console.*` call under `src/`; grep 2026-12-10). The image's server logs the method, path, status and time of each request and nothing else (`logRequest` in `static-server`'s `main.go`, read at the repository's `main`; the pinned image was not inspected); the ingress's access log is record P2. No live log sample was taken (the cluster is off limits to this pass).

**§A rows not repeated above:** *Collection and minimisation* and *Disclosure*: nothing collected, no sale, sharing or profiling; *Retention*: nothing to retain; *Secure storage and transport*: TLS at the edge and HSTS (live headers above).

### B.CONF-1 / B.CONF-2 / B.CONF-3 Configuration inventories (CONF lens, 2026-12-10)

**B.CONF-1 Inventory.**

| Value | Source | Default | Can carry a credential | Validated | Echoed |
| --- | --- | --- | --- | --- | --- |
| `VITE_SITE_NAME` | build argument (`Dockerfile` `ARG`, `loadEnv`, `import.meta.env`) | `Roadmap` | no | escaped into the title, tags and manifest; any text is a name | the header, title, tags and manifest |
| `VITE_SITE_DESCRIPTION` | build argument | "Public roadmap: what is planned, in progress and done." | no | escaped into attributes | the description and preview tags |
| `VITE_SITE_URL` | build argument | unset: no canonical link | yes (F11) | `canonicalUrl`: https only, no user name, password, query or fragment; invalid stops the build | the canonical link and `og:url` when valid; never in a message |
| `CSP` | `Dockerfile` `ARG CSP`, read by `vite.config.ts` and `check:csp` | the policy in the Dockerfile | no | `mw-check-csp-inline` fails the build on an inline script | the response header |
| `ROADMAP_PATH`, `SNAPSHOT_PATH` | `src/lib/roadmap.ts` | fixed | no | tests pin them | no |
| Dev proxy target `http://localhost:8080` | `vite.config.ts` | fixed, loopback, development only | no | n/a | no |

Precedence: build argument over default; no runtime layer. The inventory equals the README's table, `.env.example`, `src/env.d.ts` and the workflow's header (DOCS lens).

**B.CONF-2 Echo sweep** (2026-12-10): `grep -rnE "Error\(|console\.|throw " src scripts vite.config.ts`. The page shows fixed sentences ("The roadmap could not be loaded just now."); the only thrown message that holds a configuration name is `canonicalUrl`'s, which names the variable and never the value (F11). No address, header or value reaches a message, log or `Debug`-like output.

**B.CONF-3 Duplicated literals.** The default name `Roadmap` is written in `src/App.vue` and `vite.config.ts` (run time and build time) and pinned by `tests/app.test.ts` and `tests/dist.test.ts`. The two route paths are defined once (`src/lib/roadmap.ts`) and the instance's ingress names the same two paths (`post-bootstrap/content-hub`, proved there on the rendered manifests); no test in this repository reads the ingress. The policy is defined once (the Dockerfile).

### B.DOCS-1 Ledger state

52 tracked files (`git ls-files`): 49 done (every `done` row dated 2026-11-27) and 3 excluded (the lockfile, `LICENSE`, the generated `docs/INTEROP.md`) in `DOCS_LEDGER.tsv`, 0 pending, 0 `fu:`. Two files added today (`scripts/site-url.ts`, `tests/site-url.test.ts`) are untracked and get their rows when the maintainer runs the ledger step. `node scripts/check-docs.mjs --report roadmap-site` on 2026-12-10: 46 measured, 46 meet the standard, headers 100 %, declaration docs 100 %, ratio 0.33, 0 TODOs, 0 broken links (before the two new files are tracked). All seven required documents present, `LICENSE` 0BSD, `AGENTS.md` points to `CLAUDE.md`, `CHANGELOG.md` has an `Unreleased` section; no `TODO`, `FIXME`, `XXX` or `HACK`.

### B.DOCS-2 Commands run

2026-12-10 (Node 26): `npx vitest run` (5 files, 63 tests, dist tests included), `npm run type-check`, `npx eslint .`, `npm run build`, builds with a credential-bearing and with a valid `VITE_SITE_URL`, and `npx playwright test --project=chromium` (72 passed, the shared storage suite included). Not run: the other four browser projects, Lighthouse CI, `docker build` and `scripts/smoke.sh`. Corrections found: F12 to F15.

### B.DOCS-3 Generated documentation

`docs/INTEROP.md` is generated by the workspace's `scripts/interop/gen-interop.py` from `config/interop.yaml` and is behind the live page (F15). `THIRD_PARTY_LICENSES` is generated by `mw-third-party-licenses` in the image build and checked by `npm run check:licenses`.

## Section C — Test-coverage & hermetic/live split

### C.1 Coverage grade

| Dimension | Assessment |
| --- | --- |
| Happy-path coverage | the page with phases, items, dates, filter and the snapshot note, in a browser |
| Error-path / abort-code / failure-mode coverage | non-OK answers, a response that is not a roadmap, a hung request (timeout), a failing snapshot route, retry |
| Boundary / edge-case coverage | oversize and malformed fields dropped, caps on phases, an empty roadmap, a phase with no items, a filter with no match |
| Security-relevant coverage | internal fields in a response never shown, hostile text, https-only links, CSP violations fail the browser tests |

42 vitest tests; 14 Chromium tests; stylelint, eslint + a11y, html-validate, type-check, build, `check:csp`, `check:dist`,
`check:licenses` green; the runtime image built from this `dist` passes `scripts/smoke.sh` with podman.

### C.2 Hermetic vs. live paths

| Path | Hermetic unit test? | Deferred to (localnet / testnet / running committee / live relay)? | Tracking |
| --- | --- | --- | --- |
| Against the live service | no (mocked routes; the service's tests pin the documents' shapes) | C9 local end-to-end | — |

## Section D — Deployment-readiness gates

### pre-localnet
- [x] builds; lint, type-check and tests green — 2026-10-29 (42 unit, 14 browser)
- [x] accessibility: axe, both themes, four seasons
- [x] no secrets in source

### pre-testnet
- [x] `SECURITY.md` present
- [x] image signed and pinned — 2026-10-30, R2
- [x] deployment prepared: its Deployment (non-root, read-only root, no token, no egress), the deployment's own
  `robots.txt`/`llms.txt` mounted over the generic ones, `roadmap.` routing exactly its two data routes to the public
  process (proved on the rendered manifests) — 2026-10-29, C9
- [x] deployed on `roadmap.`; the page, `/public/v1/roadmap` and `/public/v1/snapshot` answer from the live host; the signed record verifies (hash and `@mysten/sui` signature, from the public aggregator) — 2026-10-30, R2
- [ ] link previews (Discord/Telegram/Bluesky unfurlers) checked on the live host — at the first announcement

### pre-mainnet
- [ ] external review (ADR-0009 gate G4: not a launch gate; covered by redeploy and the audit pass)

## Cross-project themes

- **Supply chain & release integrity** — lockfile committed; actions pinned; audit gate in CI.
- **Wire-format coupling & conformance vectors** — `@meddleware/content-hub-client/vectors.json` (the client is its home;
  the service checks its copy).
- **On-chain-truth boundary** — the server decides; this project previews or displays.
- **Deployment readiness** — Section D.
- **Chain-access layering** — no Move package consumed.

## Normative requirements

- MUST keep the invariants of Section A (each HOLDS with its test).
- MUST NOT hold credentials, render untrusted text as markup, or contact a third-party origin.

**Lens baselines (RFC, IOP, PRIV, DOCS, CONF), recorded 2026-12-10:**

| ID | Holds? | Evidence |
| --- | --- | --- |
| RFC-M1 to RFC-M4, RFC-M7 | yes (no deviation of its own, no draft, no format of its own; timestamps tightened, F12) | B.RFC-1 |
| RFC-M5 | yes on the live host: `security.txt` answers (ingress), `robots.txt` conforms | live read 2026-12-10 |
| RFC-M6 | not this page's: it signs and hashes nothing (the service's canonical form is not RFC 8785; recorded for its audit) | B.RFC-1 |
| IOP-M1, IOP-M2 | not applicable (no data held) | B.IOP-1 |
| IOP-M3 to IOP-M7 | yes (no API of its own; nothing blocked; exit rows listed, not exercised; no tracking; buildable from source) | B.IOP |
| PRIV-M1 to PRIV-M8 | yes (nothing collected, stored before an action, or requested from another host; the page logs nothing) | B.PRIV |
| DOCS-M1 to DOCS-M7 | yes after F13; the language lint is not on (F14); the generated INTEROP page is behind (F15) | B.DOCS-1 |
| CONF-M1 to CONF-M7 | yes since F11: one validated address, no message repeats a value, no secret anywhere | B.CONF-1, B.CONF-2 |

## Implementation suggestions

- None beyond the deferred steps.

## Open questions

- **OQ1** Should the page offer a "download the signed document" button? Today it links the Walrus blob; the aggregator's URL
  is operator configuration.
- **OQ2** The Walrus Site copy has no same-origin data route; see [../WALRUS_SITE.md](../WALRUS_SITE.md) (plan, mainnet-gated).

## Risks

- npm supply chain (mitigated by the lockfile and audit gate).

## Re-verification log

- 2026-10-25 — first pass of the C4 scaffold.
- 2026-10-29 — C8: the page (F3 RESOLVED); F4, F5 Positive; F6 recorded; invariants I3–I7. 42 unit and 14 browser tests; runtime image smoke ok.
- 2026-10-29 — C8: the Walrus Site plan written (docs/WALRUS_SITE.md); nothing published; OQ2 recorded.
- 2026-10-29 — C9: deployment prepared in the operator's workspace (route exposure proved on the rendered manifests); the two data routes it reads were exercised against the real public process in the local end-to-end run.
- 2026-10-30 — R2: released (v0.0.1) and deployed; the snapshot record verified end to end on the live host.
- 2026-11-01 — frontend-wave delta review of 0.0.3. Read the two API reads and their parsers, the verification note, the build configuration, the Dockerfile and CSP, the workflows and the tests; ran the gates and the five-browser suite with the CI font (330 passed in 5.5 minutes). Nothing to fix in the page; the unit tests already answered with real `Response` objects, so ui's and web-utils' bounded-read changes needed no test change here. F7–F8 recorded as Positive. The release tool's bare "re-verified" marks were reworded to "released". `**Template:**` dates reconciled to the 2026-11-01 registry (TS/VUE changes add rows; the VUE colour row moved to A11Y, applied in full here) with no disposition change.
- 2026-11-07 — mainnet-readiness sweep (0.0.7). **Wording and audience (D117):** "operator" is gone from everything a visitor or a crawler reads: the verification step "check that the signing address is the one the operator has published" (the verifiable record) is now "Check that the signing address is the signer you expect: an address shown only on this page cannot vouch for itself" (F9, FU-0074: the signer address is published nowhere public except this page and the snapshot route, so the old sentence promised a source that does not exist; the address shown is public data and unchanged); `public/llms.txt` lost the same two phrases; the package description ("phases and items an operator has made public") is "what is planned, in progress and done"; the empty page's "Check back soon." is "Phases and items appear here once they are made public." The jargon is explained where it is used: the lede says phases are stages of the plan and items single pieces of work, the record says what Walrus is, what the signer is and that the SHA-256 is a fingerprint, and the checking steps are an ordered list of four steps (they match `content-hub-service` `docs/SNAPSHOT.md` and ADR-0007 section 6: fetch the blob from an aggregator by its id, compare the SHA-256, verify the personal-message signature with `@mysten/sui`, check the signer). A signed record whose document was never stored on Walrus (the hub records such a row when its publisher is unset) used to be described as "recorded"/"stored"; it now says the document is not on Walrus and cannot be checked yet, and shows no steps. No build variable, script or env name, "coming soon" or "MeddleWare" is in anything a visitor sees (`VITE_SITE_NAME` appears only in a code comment, README, the Dockerfile and `vite.config.ts`; a test and an e2e now fail on those words in the rendered page). **Semantics:** the phase window and the record's two times are `<time datetime>` (the window was plain text); no `<br>`, `<b>`, inline style or click handler on a non-interactive element exists; headings run h1, h2 per phase, h3 per item without skipping (an e2e checks the sequence); the item rows were already a list of articles and the facts a `dl`. **Shell decision:** `App.vue` keeps `UiAppShell` with `AppHeader` and `AppFooter` instead of `AppToolShell`: that component hides its `h1` and puts the tool's name in the header, while this page has a visible `h1` and a lede and takes its name from the deployment (`VITE_SITE_NAME`), and its footer would link a documentation and a developer page for a tool slug that does not exist for the roadmap. **Shared tooling:** `@meddleware/frontend-config` 0.0.7 (`mw-audit-gate`, `mw-third-party-licenses`, `mw-check-csp-inline`, `mw-sync`; the three local scripts and the CSP script's test deleted; `"meddleware": { kind: app, csp: static-strict, lhci: true }` because the allowlist equals the lhci template; the Dockerfile CSP equals the `static-strict` profile), `meddlewareApp` (wallet false, light default kept, dev `/public` proxy and the preview CSP kept, the meta plugin now reads the mode in `configResolved`), `vueTestConfig`, the `vue-app` tsconfig base (`tsconfig.build.json` removed: the build is `vue-tsc --noEmit && vite build`), `@meddleware/ui` 0.1.40, `@meddleware/web-utils` 0.0.4 (the new ampersand handling is in `parseSnapshot`, which this page does not use; roadmap names already kept `&`, now a test), `mw-sync --check` added to CI. Kept: `scripts/smoke.sh` (image probe) and `scripts/check-dist.mjs` (link-preview tags and no test support: app-specific, it has no CSP part). `AGENTS.md` merged into `CLAUDE.md` (layout and commands, each checked against the code) and reduced to the pointer. The bundle is 34.8 kB gzipped (was about 31): README updated. **Port collision:** Playwright and Lighthouse used port 4292, also token-issuance-ui's; a stale `vite preview` of that repo answered the first run with the wrong page, so this repo moved to 4297 (FU-0075 for the other collisions). **New finding F9 (Info, DEFERRED, FU-0074):** the signer address has no independent public source. **Verified:** `vue-tsc` clean; stylelint, eslint and html-validate clean without disabled rules; 3 test files, 36 tests (5 new in `tests/app.test.ts`: plain words and explained terms, the checking steps and `<time>`s, a record without a Walrus blob, a name with an ampersand and the window dates, a one-sided window; the 6 tests of the removed script went with it, its bin is tested in frontend-config); `vite build`, `check:csp`, `check:dist`, `check:licenses` (28 production packages), `mw-audit-gate` (0 not allowlisted; it warns that the two `extract-zip` allowlist entries no longer match an advisory: left for FU-0060, not edited here), `mw-sync --check` ok, Lighthouse CI passed, the image built with podman and `scripts/smoke.sh` passed; five-browser Playwright suite with the CI font, 335 passed in 10.8 minutes (330 before plus the new reading-order test on five browsers). Findings F1–F8 unchanged.
- 2026-11-08 — brand mark and de-enshittification (0.0.8). **Brand and shell:** the hand-written shell (`UiAppShell` + `AppHeader` + `AppFooter`) is replaced by `AppToolShell` (`@meddleware/ui` 0.1.42), which now fits: `title` is the deployment's site name (`VITE_SITE_NAME`, default "Roadmap"), `:page-heading="false"` because the page keeps its own visible `h1` named by the deployment, `:docs-url="false" :dev-url="false"` because a public page has no documentation pages, `default-mode="light"` (the brand default of this site). The header shows the company mark (the Kopimi "K", `BrandMark`) beside the site name; the footer keeps its copyright line, unchanged (it links to the self-hosted PDF at the default `legalBase`; the app serves no copy). The app's own `public/favicon.svg` and the `<link rel="icon">` in `index.html` are deleted; `meddlewareApp({ name })` (`@meddleware/frontend-config` 0.0.8; `name` is the deployment's site name via `loadEnv`, so the web manifest carries it) emits `favicon.svg`, `favicon.ico`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png` and `site.webmanifest` and injects the links. The `og:*`, `twitter:card`, description and canonical tags of the repo's own meta plugin are unchanged. **De-enshittification:** grepped the repo (`src`, `index.html`, `public`, `README.md`, the Dockerfile, the workflows) for `fonts.googleapis`, `fonts.gstatic`, `@fontsource`, cdn, unpkg, jsdelivr, cdnjs, gravatar, analytics, gtag and plausible: nothing real. The page reads only its own host's `/public/v1/*` routes; the built bundle names no font file or host. `DO_NOT_TRACK: "1"` is in the `env:` of both workflows. `@meddleware/web-utils` ^0.0.4. **Verified:** `vue-tsc` clean; stylelint, eslint and html-validate clean; 4 test files, 44 tests (new: the mark in the header with no docs or developer link, no icon of the app's own, and `tests/dist.test.ts` over the built `dist/`, `REQUIRE_DIST=1` in CI: the icon set and the manifest name, one icon link per page, no font file or font host, no third-party load, no origin beyond this site, the explorer and legal links and library namespaces); `scripts/check-dist.mjs` also asserts the icon set, one svg icon link and the manifest link (it asserted no favicon before); build emits the icon set; `check:csp`, `check:licenses` (27 production packages), `mw-audit-gate` (0 high/critical) and `npx mw-sync --check` pass; Lighthouse CI passes; the five-browser Playwright suite with the CI font: 335 passed. No finding changed status.
- 2026-11-26 — Part B documentation pass: read every tracked file against the documentation standard and annotated it (45 measured files meet it); recorded F10 (documentation drift, RESOLVED); applied the RFC, IOP, PRIV and CONF lenses for the first time (front matter in the Part B section); `npm ci` (Node 26), `npm run type-check`, `npm run lint`, `npm test` (38 passed, 6 skipped without a build), `npm run build`, `npm run check:dist`, `npm run check:csp`, `REQUIRE_DIST=1 npx vitest run tests/dist.test.ts` (6 passed) and `npm run test:e2e` on Chromium (72 passed, the shared storage suite included); the built bundle is unchanged.

- 2026-12-10 — RFC, IOP, PRIV, DOCS and CONF lenses applied in full (the 2026-11-26 pass had recorded their front-matter fields only). Read `vite.config.ts`, the Dockerfile and workflow, `src/**`, `scripts/*`, `public/*`, the README and CLAUDE.md, and the registers they cite; read the public host live (headers, `security.txt`, `robots.txt`, the page's tags). Found **F11** (`VITE_SITE_URL` could carry a credential into every page, and an invalid value was dropped silently; fixed with `scripts/site-url.ts` and tests), **F12** (timestamps accepted if `Date.parse` read them; now RFC 3339, with tests), **F13** (repeated comment lines; fixed), **F14** (the audit said the documentation lint was on; corrected, FU-0211), **F15** (`docs/INTEROP.md` behind the live page; open, belongs to the workspace). `npx vitest run` (5 files, 63 tests), `vue-tsc`, `eslint`, `npm run build` pass; the Chromium e2e suite passes (72 tests). Not run: the other four browsers, Lighthouse CI, the image build and `scripts/smoke.sh`, a live log or browser-storage probe, anything on the cluster. Ships in the next patch (the CHANGELOG `Unreleased` section also carries another session's FU-0074 note, untouched).
