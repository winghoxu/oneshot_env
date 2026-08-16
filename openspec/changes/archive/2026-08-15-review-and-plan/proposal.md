# review-and-plan

**Status:** ready-to-ship
**Open questions:** none

## Why

The repo shipped three PRs — the WongStack workflow, the sync to 12.1.0, and the
`hack-init` bootstrap plus the Cloudflare skeleton — but `README.md` was empty. A
template whose whole value is "clone me and go" gave a fresh reader or teammate
nothing at the front door; they had to reverse-engineer the skeleton from
`CLAUDE.md` and the scripts. This change writes the README so the entry point
explains itself.

## What Changes

- Write `README.md` — what the template is, what `hack-init` provisions, the
  one-time prerequisites (the three CLI logins and the `shared-keys`/`prod`
  Doppler setup with exact commands and token permissions), the bootstrap and
  dev commands, the change loop, and pointers to where context lives.
- Content is grounded in the actual scripts (`hack-init` skill, `preflight.sh`,
  `lib.sh`) and config (`doppler.yaml`, `wrangler.jsonc`, `package.json`), and
  uses the template's documented convention (`shared-keys`/`prod`).
- No code or behavior changes — documentation only.

## Capabilities

### New Capabilities
- (none) — documentation-only change; introduces no capability spec.

### Modified Capabilities
- (none) — no requirement-level behavior changes.

## Impact

- `README.md` only. No source, config, or workflow files change.

## Decision log

- **2026-08-15** — Authored on `/save` after an `/explore` session that reviewed
  the three shipped PRs and worked through hackathon setup. Wrote the README from
  the real scripts rather than memory. Documented the intended `shared-keys/prod`
  convention (not the operator's local `prd` config, which is a setup fix, not a
  template fact). Kept the change doc-only — no delta specs, since a README is not
  a capability spec. Ready to ship.
- **2026-08-15** — Shipped via `/ship`: change archived to
  `openspec/changes/archive/2026-08-15-review-and-plan/`, delegated `/save`
  checkpoint of the archive move, then squash-merge to `main`. No delta specs to
  sync (doc-only). Record of what shipped.
