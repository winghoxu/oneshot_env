# Bootstrapping a hackathon project

One command turns this cloned template into a live project: a GitHub repo, a deployed Cloudflare Worker + static frontend on `workers.dev`, provisioned KV/D1/R2, and secrets synced from a shared Doppler vault. It exists to collapse the usual 30–60 minutes of repo-and-keys yak-shaving at the start of a hackathon into about a minute.

It's the [`hack-init`](../../.claude/skills/hack-init/SKILL.md) skill:

```
/hack-init <project-name> [--reuse]
```

The skill owns the mechanics and the exact commands; this page is the *convention* it relies on and the *shape* of what it does, so you know what you're getting and how to satisfy its prerequisites.

## Prerequisites: three CLIs and one shared vault

The skill runs a preflight and refuses to touch anything until these hold — so a missing tool or a bad auth state fails fast, before any repo or Cloudflare resource exists.

- **`doppler`, `gh`, `wrangler`** installed and authenticated on the machine running the skill.
- **A durable `shared-keys` Doppler project** (config `prod`) holding the reusable secrets you paste in *once*: at minimum `CLOUDFLARE_API_TOKEN`, plus `CLOUDFLARE_ACCOUNT_ID` and any common provider keys (LLM APIs, etc.). Every hackathon references these rather than re-pasting them.

## The shared Doppler project convention

Secret *values* live in Doppler, never in git. This repo commits only a [`doppler.yaml`](../../doppler.yaml) (project/config names, no values) that binds it to a Doppler project, and an [`.env.example`](../../.env.example) that documents the variable *set* — the same discipline described in [secrets](secrets.md), with Doppler as the value store.

Two Doppler projects, composed by reference — the "modular environment":

- **`shared-keys` / `prod`** — the durable base. Reusable secrets pasted once and rotated in one place.
- **`hack-<name>` / `dev`** — created fresh per hackathon. For each `.env.example` name that exists in `shared-keys`, the skill seeds a **cross-reference** `${shared-keys.prod.<NAME>}` instead of copying the value; names that *aren't* in `shared-keys` are left as empty local slots to fill. Rotating a key in `shared-keys` therefore propagates to every hackathon that references it, with no per-project edit.

The skill reads the Cloudflare API token from `shared-keys` *first* to authenticate `wrangler`, then pulls the per-hackathon values into a git-ignored `.env` with `doppler secrets download`, and loops `wrangler secret put` to push the same set to the Worker runtime.

## What a run does, in order

Fixed order — **resolve secrets → provision Cloudflare → create/push the repo** — chosen so a bad vault or auth state fails before anything is built:

1. **Preflight** the prerequisites above.
2. **Resolve the name**, reusing or numeric-suffixing on a repo collision so the repo and Worker names stay aligned (`--reuse` continues *your own* hack onto its existing repo).
3. **Secrets** — authenticate `wrangler` from Doppler, create + seed `hack-<name>/dev`, rewrite `doppler.yaml`, and download `.env`.
4. **Provision Cloudflare** — create KV/D1/R2, write their IDs into [`wrangler.jsonc`](../../wrangler.jsonc), deploy the Worker (which creates the `workers.dev` app), and sync runtime secrets to it.
5. **Repo** — `gh repo create` (or reuse) and push the scaffolded skeleton.
6. **Summary** — the repo URL, the live `<name>.<account>.workers.dev` URL, and which names were used.

Reruns are safe: the create-or-get steps reuse what already exists and finish the rest rather than duplicating or hard-failing.

## Boundaries

`workers.dev` only (no custom domain / DNS / zone); Doppler as the only supported secret store; a single `dev` config per hackathon; and no teardown — this is a bootstrap, deprovisioning is out of scope. The skeleton it pushes is a minimal Worker API + static frontend, deliberately unopinionated about framework.
