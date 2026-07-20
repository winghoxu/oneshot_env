# wongstack-integration

**Status:** ready-to-ship
**Open questions:** What is this repo actually for? Until that's answered, `CLAUDE.md`'s "What this is" describes the workflow but not the product, and `README.md` stays empty by decision.

## Why

This repo had one file (a README containing a single newline) and no agreed way of working — every change would have re-litigated where plans live, what gates a merge, and what records the result. Adopting WongStack settles that up front, before there is any product code to retrofit. The toolkit is currently installed on disk but uncommitted, so the decision is not yet durable: a fresh clone would get nothing.

## What Changes

- Adopt WongStack 4.4.0 as the repo's workflow: `/explore → /plan → /apply → /save → /continue → /ship`.
- Add the 8 workflow skills under `.claude/skills/` (`explore`, `plan`, `apply`, `save`, `continue`, `ship`, `document`, `improve`). The meta-skills `install-wong-stack` and `contribute-wong-stack` are deliberately excluded — they are source-only tooling.
- Add the OpenSpec planning layer: `openspec/` scaffold, plus the generated `/opsx:*` commands and `openspec-*` skills produced by `openspec init --tools claude`.
- Add `CLAUDE.md` carrying the generic WongStack conventions between `WONG-STACK:BEGIN/END` markers, with an app-specific "What this is" outside them.
- Seed the `docs/` progressive-disclosure wiki: `README.md` hub, `wiki-style.md`, `voice.md`, and `development/{README,secrets}.md`.
- Adopt the secrets convention: a committed `.env.example` template plus a `.gitignore` that excludes real secrets files (`.env`, `.env.local`, `.dev.vars`).
- Record the install in `.claude/.wong-stack.json` so the installer can diff and update later.

Not breaking: the repo has no prior conventions, skills, or docs to conflict with.

## Capabilities

### New Capabilities

- `wong-stack-workflow`: how changes are planned, implemented, checkpointed, and shipped in this repo — the loop's stages, where plans and records live, what gates a merge, and which tooling must be present.

### Modified Capabilities

<!-- None. openspec/specs/ is empty — this is the repo's first change. -->

## Impact

- **Affected files**: `CLAUDE.md`, `.claude/` (skills, opsx commands, manifest), `openspec/`, `docs/`, `.gitignore`, `.env.example`. All are new; no existing file is modified except the placeholder `README.md`, which is untouched.
- **No product code affected** — the repo has none yet. This change is pure scaffolding.
- **External dependencies** the workflow assumes at runtime: `gh` (authenticated), `jq`, Node.js, and the `openspec` CLI. All are present in the current environment; a different machine would need them.
- **Delivery**: no CI is configured, so PR review is the gate for this and subsequent changes until Actions exist.
- **Follow-up left open**: `CLAUDE.md`'s "What this is" describes the workflow but not the product, which is still undefined. It needs filling in once the repo's purpose is decided.

## Decision log

- **2026-07-19** — Installed WongStack 4.4.0 and planned this change to make it durable. Decisions along the way: **copy the payload into the repo** rather than symlinking a machine-local clone, so the workflow is versioned with the code it governs; **generate the OpenSpec layer via `openspec init`** rather than copying it, so it matches the installed CLI (visible in the result — the generated set includes an `openspec-update-change` skill the payload didn't carry); **exclude the meta-skills** `install-wong-stack` and `contribute-wong-stack` as source-only tooling. **CI is absent, so PR review is the gate** — recording this explicitly so a later reader doesn't assume checks were meant to exist and silently went missing; if Actions are added, `/save` and `/ship` start waiting on them with no further config. Verification found one real defect: the payload's `docs/development/secrets.md` links `the-change-loop.md`, a page the installer doesn't copy — fixed by bringing that page in (opener de-WongStack'd, its own dangling `adding-a-skill.md` link dropped) and linking it from the development hub, so all 14 docs links now resolve with no orphans. Two apparent breaks in `wiki-style.md` were false positives — link syntax inside code spans. Decided to **leave `README.md` empty** rather than have it describe a repo whose purpose isn't settled. Renamed the change from `add-wong-stack` to `wongstack-integration` to restore the branch=change convention, keeping the branch name already chosen.
