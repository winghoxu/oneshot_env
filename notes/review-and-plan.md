---
slug: review-and-plan
started: 2026-08-15
updated: 2026-08-15
consolidated:
---

# review-and-plan

An `/explore` session that reviewed the three shipped PRs, worked through
hackathon bootstrap setup, and ended by writing the repo `README.md`.

## What the repo is, as of this session

A WongStack-driven **hackathon starter template**. Three PRs on `main`:
`#1` adopt WongStack 4.4.0, `#2` sync 4.4.0 → 12.1.0, `#3` `hack-init` bootstrap
skill + Cloudflare skeleton. Everything so far is scaffolding to build with; the
product itself is deliberately undefined (`CLAUDE.md` says so). The skeleton:
Worker `src/index.js` with `/api/health`, static `public/index.html` via the
`ASSETS` binding, KV/D1/R2 bindings with `__PLACEHOLDER__` ids that `hack-init`
fills, Doppler secrets, a stack-agnostic test CI that passes before any test
exists.

## Modularity question — decided: don't build a clickable generator

User asked whether to turn the template into a clickable, modular interface for
switching database / frontend. Answer reached, for **tooling-for-themselves**
(their stated framing, not a shipped product):

- The agent already gives open-ended modularity for free ("use Postgres instead"
  edits the files); a fixed GUI menu *reduces* flexibility to pre-built axes.
- The real cost is the combinatorial matrix: N frontends × M DBs = N×M cells to
  keep green. At a hackathon you pick a stack once and never switch mid-event.
- Modularity only helps at **init time**; after you've written D1 queries, a DB
  swap is a rewrite no abstraction saves.
- Recommendation if they ever want it: **presets, not a switcher** — a small
  closed set (2–4) of hand-verified whole-stack variants behind a
  `hack-init --stack <name>` flag (vertical slices you maintain, not an
  orthogonal grid). Only worth it if they spin up many repos with the same
  non-default stack. Not yet planned or built.

## Hackathon setup findings (grounded in the scripts)

`hack-init` runs preflight → resolve secrets → provision Cloudflare → create+push
repo, fail-fast before creating anything. Key mechanics and the operator's
current gaps:

- **Cloudflare auth = a readable token, not an integration.** `hack-init.sh:29`
  does `export CLOUDFLARE_API_TOKEN="$(doppler secrets get CLOUDFLARE_API_TOKEN
  --plain -p shared-keys -c prod)"`. Preflight hard-fails if that secret is
  missing. `lib.sh:8-9` defaults `SHARED_PROJECT=shared-keys`,
  `SHARED_CONFIG=prod`.
- **User set up a Doppler → Cloudflare *sync* integration** — wrong direction. It
  pushes secrets *out* to a Worker (which doesn't exist yet at bootstrap) and its
  auth is locked inside the integration, not readable via `doppler secrets get`.
  `hack-init` already pushes runtime secrets to the Worker itself
  (`lib.sh:128` `wrangler secret put`), so the sync is also redundant. They still
  need to create a real CF API token and store it as `CLOUDFLARE_API_TOKEN` in
  `shared-keys/prod`. Token perms: Workers Scripts / KV / D1 / R2 = Edit, Account
  Settings = Read; no Zone (workers.dev only).
- **Blocker found: config-name mismatch.** Their `shared-keys` project has a
  Production config named **`prd`**, but the script reads **`prod`**. Fix: rename
  `prd` → `prod` in Doppler (recommended), or run with `SHARED_CONFIG=prd`
  exported. Nothing works until this is reconciled.
- **GitHub needs nothing in Doppler.** It rides the `gh` CLI's own login
  (`preflight.sh:24` checks `gh auth status`; `lib.sh:141-154` uses
  `gh repo create --private --push` under `gh api user`). User is logged in as
  **`winghoxu`**, so repos land at `github.com/winghoxu/<name>` (private, under
  the user, not an org). Gotcha: the scaffold ships `.github/workflows/test.yml`,
  so the token needs the **`workflow`** scope — browser `gh auth login` grants it;
  a PAT must have `repo` + `workflow`. Verify with `gh auth status`.

## Setup checklist state (their machine)

- ✅ GitHub — logged in as `winghoxu` (should confirm `workflow` scope).
- ⬜ Cloudflare — no readable token yet; must add `CLOUDFLARE_API_TOKEN` (+
  `CLOUDFLARE_ACCOUNT_ID`) to `shared-keys/prod` **and** rename `prd` → `prod`.
- ⬜ Doppler / wrangler CLIs — assumed installed; not verified on their machine.

## README

Wrote `README.md` from the actual scripts and config, using the documented
`shared-keys/prod` convention (not their local `prd` — that's a setup fix, not a
template fact). This is the only diff in the change; the rest of the session is
captured above.
