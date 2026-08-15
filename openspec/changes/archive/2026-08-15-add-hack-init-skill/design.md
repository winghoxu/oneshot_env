## Context

This repo is a WongStack template meant to be cloned at the start of any hackathon. The recurring
cost is setup: a repo, Cloudflare resources, and the same API keys, redone every time. The goal is
a single skill that produces a working, deployable full-stack skeleton in about a minute.

Prior exploration settled the shape: a WongStack skill (not a standalone CLI), **Doppler** as the
secret store (its free tier gives cross-machine sync at $0, chosen over 1Password to avoid a paid
subscription and over a local dotfile for portability), and `workers.dev` hosting (no custom domain,
to drop DNS/zone complexity). The three driver CLIs — `doppler`, `gh`, `wrangler` — are assumed
installed and authenticated.

## Goals / Non-Goals

**Goals:**
- One command from project name → GitHub repo + deployed Worker + Pages + KV/D1/R2 + synced secrets.
- No secret values in the repo; the committed `doppler.yaml` binds to the shared Doppler project,
  and `.env.example` documents the variable set.
- Reruns are safe — collisions reuse or suffix, never clobber or hard-fail.
- The skeleton is immediately deployable and its bindings resolve without manual edits.

**Non-Goals:**
- Custom domains / DNS / zones (workers.dev only).
- Supporting secret stores other than Doppler.
- Managing environments beyond a single `dev` config per hackathon (no dev/stg/prd split).
- Prescribing an app framework beyond a minimal Worker API + static frontend starter.
- Teardown/deprovisioning (out of scope for a bootstrap skill).

## Decisions

**Doppler `secrets download` over hand-rolled key mapping.** A committed `doppler.yaml` binds the
repo to the shared project/config, and `doppler secrets download --no-file --format env > .env`
pulls the whole set natively. Alternative — read each key individually — was rejected as more
brittle. Doppler was chosen over 1Password because its free tier delivers the same cross-machine
sync at $0.

**`doppler.yaml` binds; `.env.example` documents.** Doppler holds the values, so the repo commits a
`doppler.yaml` (project/config only, no secrets) plus an `.env.example` checklist of names.

**Modular via a shared base project + cross-references.** A durable `shared-keys` project (config
`prod`) holds the reusable secrets pasted once — the Cloudflare API token, account ID, and common
provider keys (LLM APIs, etc.). Each hackathon gets its *own* project (`hack-<name>`, config `dev`)
whose common secrets are Doppler cross-references of the form `${shared-keys.prod.<NAME>}`, with any
project-local secrets set directly. This is the "modular environment": one base module composed by
reference, per-project locals layered on top. Rotating a key in `shared-keys` propagates to every
hackathon that references it. Alternative — copy the keys into each project — was rejected because it
drifts and defeats rotate-once. `hack-init` seeds the new project's `dev` config with references for
every name in `.env.example` that exists in `shared-keys`, leaving the rest as blank local slots.

**Cloudflare token bootstrapped from Doppler first.** `wrangler` needs auth before it can provision,
so the very first step is `doppler secrets get --plain` of the CF API token → exported for
`wrangler`. This keeps provisioning credentials out of the repo and the shell history.

**Fixed step order: secrets → provision → repo/push.** Resolving secrets first fails fast on a bad
vault/auth state before any Cloudflare or GitHub resource is created, minimizing half-built state.

**Collision handling via reuse-or-suffix, repo and Worker kept aligned.** The repo name and Worker
name derive from the same resolved project name so a suffix applies to both, avoiding a repo named
`x` pointing at a Worker named `x-2`.

**Skill, not CLI.** Lives in `.claude/skills/hack-init/`. A conversational driver can make naming and
per-hack judgment calls and fits this repo's WongStack workflow; a separate installable binary was
explicitly ruled out during exploration.

## Risks / Trade-offs

- **Extra CLI dependency (`doppler`) and a convention (one shared project holding the CF token +
  common keys).** → The skill's preflight checks `doppler`/`gh`/`wrangler` presence and auth and the
  project's reachability, failing with actionable guidance before mutating anything.
- **Partial failure mid-provision (e.g. D1 created, R2 fails).** → Idempotent reruns let a rerun
  reuse what exists and finish the rest rather than duplicating; the skill reports what it created.
- **`secrets download` writing a real `.env` that gets committed by accident.** → `.gitignore`
  excludes `.env`; the skeleton commits only `doppler.yaml` and `.env.example`.
- **workers.dev-only limits realism (no custom domain, rate limits).** → Accepted; a hackathon URL
  is enough, and a domain can be attached manually later.

## Open Questions

- Frontend tooling for the skeleton (plain static vs. Vite) — pick the lightest that deploys cleanly.
- Whether Pages and the Worker live as one deploy or two — resolve during apply against current
  `wrangler` capabilities.
