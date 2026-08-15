# sync-wongstack-12-1-0

**Status:** ready-to-ship
**Open questions:** none. The one fork (keep `docs/` vs migrate to `wiki/`) was decided in favour of migrating.

## Why

This repo installed WongStack 4.4.0 and has not changed since — a clean install, one commit, no local edits to any payload file. Upstream is now 12.1.0, eight majors ahead, and the installed copy predates the whole update mechanism: 4.4.0 had `/install-wong-stack` + `/contribute-wong-stack`; those were replaced by `/wong-sync` (the updater) and `/wong-setup` (onboarding), neither of which exists here. So this repo cannot update itself and drifts further from the process it declares it follows with every upstream release.

Because every payload file is provably untouched, this is the simple case the sync is built for: present files update to upstream verbatim, absent files are copied in, the retired `document` skill is a stale orphan, and nothing has local authorship to protect.

## What Changes

- **Bump the install 4.4.0 → 12.1.0** in `.claude/.wong-stack.json`, and record the run in `.claude/wong-sync-verdicts.md`.
- **Migrate the wiki root `docs/` → `wiki/`.** 4.4.0's wiki root was `docs/`; 12.1.0's is `wiki/` (with `docs/` supported as a fallback). Renaming lets the entire 12.1.0 payload land verbatim with every internal link resolving, instead of rewriting `wiki/` → `docs/` across ~21 files and giving them local authorship.
- **Refresh the core skills** (`explore`, `plan`, `apply`, `save`, `continue`, `ship`, `improve`) and **add the new ones**: `/dream` (the single wiki-write path, replacing `/document`), `/verify` (the on-demand evidence verb, formerly `/walk`), `/wong-sync` (the updater), and the vendored `agent-browser` pointer.
- **Retire `/document`** — its wiki-write job is now `/dream`. The untouched local copy is removed as a stale orphan.
- **Add the session-capture surface** `notes/README.md` and the **prose-to-`main`** routing: a `/save` whose whole diff is inside `notes/**` + `wiki/**` commits straight to the default branch.
- **Install the default test surface** `.github/workflows/test.yml` (runs `npm test`, green-with-explanation where no suite exists) — so CI becomes the merge gate.
- **Add the missing convention pages** (`contributing.md`, `agent-knowledge-center.md`, `development/required-tools.md`, `development/staging-walkthrough.md`) and update the rest, plus the 12.1.0 `WONG-STACK` block in `CLAUDE.md`.

The Cloudflare stack pack, the `app/` scaffold, and the UI-only `ux-principles.md` were all declined (no frontend, no Cloudflare pipeline); the manifest records them false. The CLI-generated `openspec-*` skills and `.claude/commands/opsx/` are not payload and are left untouched — this repo is on OpenSpec CLI 1.6.0, which still generates the `opsx/` commands.

## Capabilities

### Modified Capabilities

- `wong-stack-workflow`: the loop gains `/dream` and `/verify` beside it and `/wong-sync` as the updater; the wiki root becomes `wiki/`; the single wiki-write path becomes `/dream` (not `/document`); a default CI check gates merges; and prose-only changes route straight to `main`.

## Decision log

- **2026-08-15** — Applied the 4.4.0 → 12.1.0 sync against a provably-untouched install. Decided to **migrate `docs/` → `wiki/`** rather than keep `docs/` and rewrite links: keeps the whole payload verbatim (byte-clean for future `/wong-sync` untouched-detection) and every internal link resolves, at the cost of renaming the dir. Declined the Cloudflare **stack pack**, the **`app/` scaffold**, and UI-only **`ux-principles.md`** (no frontend, no pipeline) — recorded false in the manifest. Left the CLI-generated `openspec-*` skills and `.claude/commands/opsx/` untouched: they belong to `openspec init`, not the sync, and this repo is on OpenSpec CLI 1.6.0 which still emits the `opsx/` commands (run `openspec update` after a CLI bump to 1.8.0). Retired `/document` (its job is now `/dream`); its untouched copy was removed as a stale orphan. `openspec validate --strict` passes; the only remaining cross-links into `wiki/stack/*` are the manifest-sanctioned "(stack-pack repos)" conditionals.
- **2026-08-15** — Shipped. `/ship` archived the change to `openspec/changes/archive/2026-08-15-sync-wongstack-12-1-0/` (delta spec already folded into `openspec/specs/wong-stack-workflow/` during `/save`); this delegated `/save` checkpoints the archive move on PR #2 before the squash-merge.
