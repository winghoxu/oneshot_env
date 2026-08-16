# Tasks

> **Executor instructions:** Follow this plan step by step. Run each verification command and confirm the expected result before moving on. If a STOP condition occurs, stop and report it instead of improvising.
>
> **Drift check (run first):** `git diff --stat eba17a8..HEAD -- .gitignore .env.example wiki/development/secrets.md openspec/specs/project-skeleton/spec.md openspec/specs/wong-stack-workflow/spec.md`
> If in-scope files changed since this plan was written, compare the current state below against the live files before proceeding.

## Current state

- `.gitignore:6-9` ignores `.env`, `.env.local`, and `.dev.vars`.
- `wiki/development/secrets.md:17` says setup writes `.env*` with `!.env.example`, and the same pair for `.dev.vars`.
- Audit verification output: `.env ignored`, `.env.local ignored`, `.env.production NOT ignored`, `.dev.vars ignored`, `.dev.vars.local NOT ignored`, `.env.example NOT ignored`.

## Commands you will need

| Purpose | Command | Expected on success |
|---|---|---|
| Ignore check | `for f in .env .env.local .env.production .dev.vars .dev.vars.local .env.example; do if git check-ignore -q "$f"; then echo "$f ignored"; else echo "$f NOT ignored"; fi; done` | all real secret variants ignored; `.env.example NOT ignored` |
| Specs | `openspec validate broaden-secret-ignore-patterns --strict` | exit 0 |
| All specs | `openspec validate --specs --strict` | exit 0 |

## Scope

**In scope:**
- `.gitignore`
- `wiki/development/secrets.md` only if needed to keep wording exact
- `openspec/changes/broaden-secret-ignore-patterns/specs/project-skeleton/spec.md`
- `openspec/changes/broaden-secret-ignore-patterns/specs/wong-stack-workflow/spec.md`

**Out of scope:**
- Touching real `.env` files.
- Printing, reading, or comparing secret values.
- Removing tracked files from git history.

## Steps

- [x] 1. Replace the exact secret entries in `.gitignore` with family patterns that ignore `.env*` while unignoring `.env.example`, and ignore `.dev.vars*`. Preserve unrelated ignore entries. Verify with the ignore check command; expected: `.env`, `.env.local`, `.env.production`, `.dev.vars`, and `.dev.vars.local` ignored; `.env.example NOT ignored`.
- [x] 2. If the final `.gitignore` wording differs from `wiki/development/secrets.md:17`, update that sentence only. Verify with `rg -n "\\.env\\*|\\.dev\\.vars" .gitignore wiki/development/secrets.md`.
- [x] 3. Add delta specs for `project-skeleton` and `wong-stack-workflow` so future skeleton changes keep the wider protection. Verify with `openspec validate broaden-secret-ignore-patterns --strict`.
- [x] 4. Run final verification: ignore check command, `openspec validate broaden-secret-ignore-patterns --strict`, and `openspec validate --specs --strict`.

## Done Criteria

- [x] `.env.example` remains tracked and not ignored.
- [x] `.env`, `.env.local`, `.env.production`, `.dev.vars`, and `.dev.vars.local` are ignored.
- [x] No secret values are read or printed.
- [x] OpenSpec validation passes.

## STOP Conditions

- `.env` or another real secret file is already tracked. If so, stop and report the tracked path and credential type only; do not print contents.
- The ignore pattern would hide `.env.example`.

## Maintenance Notes

If a real secret file was ever committed before this fix, ignore rules are not enough; the value must be rotated and the tracked file removed from the index in a separate security cleanup.
