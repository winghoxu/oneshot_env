---
name: hack-init
description: Bootstrap a new hackathon project in one run — create + push a GitHub repo, provision Cloudflare (Worker + Pages + KV/D1/R2 on workers.dev), and sync secrets from a shared Doppler project. Use at the start of a hackathon to turn this cloned template into a live, deployable skeleton in about a minute.
user-invocable: true
---

# /hack-init

`hack-init` turns this cloned template into a live hackathon project in one run: a GitHub repo, a
deployed Cloudflare Worker + static frontend on `workers.dev`, provisioned KV/D1/R2, and secrets
synced from a shared Doppler project. It collapses the usual 30–60 minutes of setup yak-shaving into
about a minute.

It runs in a **fixed order — resolve secrets → provision Cloudflare → create/push the repo** — so a
bad vault or auth state fails fast before any resource is created.

## Invocation

```
/hack-init <project-name> [--reuse]
```

- `<project-name>` — lowercase kebab-case; it must start with a lowercase letter or digit, then use lowercase letters/digits separated by single hyphens. The repo and Worker share it so the two stay aligned.
- `--reuse` — on a rerun of the *same* hack, land on its existing repo and Worker instead of numeric-suffixing. If only one exists, the script stops rather than pairing unrelated resources.

The mechanical work lives in [`scripts/hack-init.sh`](scripts/hack-init.sh) (which sources
[`scripts/lib.sh`](scripts/lib.sh) and runs [`scripts/preflight.sh`](scripts/preflight.sh) first).
Drive it as:

```bash
.claude/skills/hack-init/scripts/hack-init.sh <project-name> [--reuse]
```

## Prerequisites (the skill checks these before touching anything)

- **CLIs installed and authenticated:** `doppler`, `gh`, `wrangler`.
- **A durable `shared-keys` Doppler project** (config `prod`) holding the reusable secrets pasted
  once — at minimum `CLOUDFLARE_API_TOKEN`, plus `CLOUDFLARE_ACCOUNT_ID` and common provider keys
  (LLM APIs, etc.). Per-hackathon projects reference these instead of copying them.

If a prerequisite is missing, preflight stops with the exact remediation and **nothing is created**.

## What it does, in order

1. **Preflight** — `doppler`/`gh`/`wrangler` present + authenticated, `shared-keys` reachable and
   holding `CLOUDFLARE_API_TOKEN`. Fail fast with guidance.
2. **Resolve the name** — validate lowercase kebab-case, then reuse or numeric-suffix on a GitHub
   repo or Cloudflare Worker collision, keeping repo + Worker aligned (`--reuse` requires existing
   repo and Worker state to match).
3. **Secrets** —
   - Read `CLOUDFLARE_API_TOKEN` from `shared-keys` (`doppler secrets get --plain`) and export it so
     `wrangler` is authenticated **before** any Cloudflare op.
   - Create the per-hackathon project `hack-<name>` (config `dev`) and seed it: each `.env.example`
     name present in `shared-keys` becomes a cross-reference `${shared-keys.prod.<NAME>}`; the rest
     are left as empty local slots. Rewrite the committed `doppler.yaml` to bind here.
   - `doppler secrets download --no-file --format env > .env` for the git-ignored local `.env`.
4. **Provision Cloudflare** — create KV / D1 / R2, write their IDs into `wrangler.jsonc`, deploy the
   Worker (which creates the `workers.dev` app), then loop `wrangler secret put` to sync runtime
   secrets to the now-existing Worker.
5. **Repo** — `gh repo create` (or reuse) and push the scaffolded skeleton.
6. **Summary** — print the repo URL, the live `<name>.<account>.workers.dev` URL, and which names
   were used.

## Judgment calls and adapting

- **Naming:** if the requested name collides with an *unrelated* repo or Worker, prefer picking a
  different name with the user over blindly suffixing. `--reuse` is for continuing *your own* hack;
  if only one side exists, reconcile the mismatch before rerunning.
- **Partial failure mid-provision** (e.g. D1 created, R2 fails): rerun — the create-or-get helpers
  reuse what exists and finish the rest; the script reports what it created.
- **CLI drift:** the helpers in `lib.sh` scrape `wrangler`/`doppler` output, which changes between
  versions. If an ID comes back empty, adjust the `grep` in the relevant helper for your installed
  version rather than hand-editing `wrangler.jsonc`.

## Boundaries

- **workers.dev only** — no custom domain / DNS / zone.
- **Doppler only** as the secret store; `.env.example` documents the variable *set*, Doppler holds
  the *values*, and only `doppler.yaml` + `.env.example` (never `.env`) are committed.
- **No teardown** — this is a bootstrap; deprovisioning is out of scope.

Full convention writeup: [`wiki/development/hack-bootstrap.md`](../../../wiki/development/hack-bootstrap.md).
