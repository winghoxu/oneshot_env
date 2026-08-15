# Add the `hack-init` bootstrap skill

**Status:** ready-to-ship
**Open questions:** none

## Why

Every hackathon starts with the same 30–60 minutes of yak-shaving: create a repo, provision
Cloudflare resources, and paste the same API keys into a fresh project. This repo is meant to be
cloned at the start of any hackathon, so that setup should collapse into a single command that
produces a working, deployable skeleton in about a minute.

## What Changes

- Add a WongStack skill, **`hack-init`**, that bootstraps a new hackathon project in one run:
  - **GitHub**: create a repo via `gh repo create` and push a scaffolded skeleton.
  - **Skeleton**: a single repo containing a Cloudflare Worker API plus a static frontend.
  - **Cloudflare**: provision on `workers.dev` only (no DNS/zone) — deploy the Worker, create a
    Pages project, and create + bind KV, D1, and R2 in `wrangler.jsonc`.
  - **Secrets from Doppler**: commit a **`doppler.yaml`** that binds the repo to a single shared
    Doppler project (e.g. `hack`, config `dev`) reused across every hackathon; keep `.env.example`
    as the human-readable checklist of variable names. The skill runs
    `doppler secrets download --no-file --format env > .env` to produce the git-ignored `.env`,
    then loops `wrangler secret put` to push the same secrets to the Worker runtime.
  - **Bootstrap auth**: the Cloudflare API token is stored as a Doppler secret; the skill reads it
    first (`doppler secrets get --plain`) to authenticate `wrangler` before provisioning.
  - **Idempotency**: on rerun, detect repo/Worker name collisions and reuse or suffix rather
    than fail.
- **Convention**: the committed source of truth for *which* variables exist stays `.env.example`;
  their *values* live in the shared Doppler project, bound via the committed `doppler.yaml`.

## Capabilities

### New Capabilities
- `hack-init-skill`: the one-command bootstrap skill — its inputs, prerequisites, the ordered
  steps it runs (secrets → provision → repo/push), collision handling, and failure behavior.
- `project-skeleton`: the scaffolded starter that lands in every new repo — Worker API + static
  frontend layout, `wrangler.jsonc` with KV/D1/R2 bindings, a committed `doppler.yaml`, and an
  `.env.example` checklist.

### Modified Capabilities
<!-- None: no existing openspec/specs/ capabilities change. -->

## Impact

- **New skill**: `.claude/skills/hack-init/` (skill definition + supporting scripts).
- **Template files**: add a committed `doppler.yaml`; keep `.env.example` as the variable
  checklist; add the Worker + frontend skeleton and a `wrangler.jsonc`.
- **New prerequisites**: `doppler`, `gh`, and `wrangler` must be installed and authenticated on the
  machine running the skill; a shared Doppler project (e.g. `hack`) must exist holding the CF API
  token and the common provider keys.
- **Docs**: `docs/` gains a page describing the bootstrap flow and the shared Doppler project
  convention.

## Decision log

- **2026-08-15** — Implemented all 23 tasks. Skeleton lands at the repo root (this template *is*
  what gets pushed to each new hack): `src/index.js` (Worker API), `public/index.html` (static
  frontend), `wrangler.jsonc` (KV/D1/R2 bindings with `__PLACEHOLDER__` ids), committed
  `doppler.yaml`, `package.json`, and an updated `.env.example` checklist. The `hack-init` skill is
  `SKILL.md` plus three bash scripts under `scripts/` — `preflight.sh` (fail-fast prereq/auth
  checks), `lib.sh` (mechanical helpers: env-var parsing, collision-resolve, Doppler seed with
  `${shared-keys.prod.*}` cross-refs, create-or-get KV/D1/R2, deploy, secret sync, repo push), and
  `hack-init.sh` (the fixed-order driver). Docs page added at `docs/development/hack-bootstrap.md`
  and linked from the development index.
  - **Resolved open question (Pages one deploy vs. two):** the skeleton is a single Worker that
    serves the static frontend via the `assets` binding — the current Cloudflare pattern — rather
    than a separate Pages project. Task 4.3's "create the Pages project" is satisfied by the one
    `workers.dev` deploy.
  - **Resolved open question (frontend tooling):** plain static HTML/JS, no build step — the
    lightest thing that deploys cleanly through `wrangler`.
  - **CLI-output parsing is version-sensitive:** `lib.sh` scrapes `wrangler`/`doppler` output to
    capture resource IDs; these greps target current wrangler v4 / doppler CLI shapes with lookup
    fallbacks for idempotency. `SKILL.md` flags the greps as the place to adjust on version drift.
    The scripts could not be run end-to-end here (no `doppler`/`gh`/`wrangler` creds in this env);
    syntax was checked and the pure-bash `.env.example` parser was verified against the real file.
  - **Branch aligned to change name:** work was moved from `hackathon-bootstrap` to
    `add-hack-init-skill` (0 commits ahead, clean carry-over) so the branch = change name invariant
    holds for `/continue` and `/ship`.
