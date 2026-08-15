# Tasks

> **Note on state:** this sync was applied directly against a provably-untouched 4.4.0 install,
> so the payload work below is already done on the branch. Committing, pushing, and opening the
> PR is `/save`'s job; merging and archiving is `/ship`'s. Neither belongs here.

## 1. Migrate the wiki root

- [x] 1.1 `git mv docs wiki`
- [x] 1.2 Update the bespoke index pages (`wiki/README.md`, `wiki/development/README.md`) for `wiki/` and the new pages

## 2. Refresh and extend the skills

- [x] 2.1 Update the seven present core skills to 12.1.0 (`explore`, `plan`, `apply`, `save`, `continue`, `ship`, `improve`)
- [x] 2.2 Add `dream`, `verify`, `wong-sync`, `agent-browser`
- [x] 2.3 Remove the retired `document` skill (untouched stale orphan)

## 3. Add the remaining payload surfaces

- [x] 3.1 Copy the convention pages (`contributing.md`, `agent-knowledge-center.md`, `development/required-tools.md`, `development/staging-walkthrough.md`) and update `wiki-style.md`, `voice.md`, `development/secrets.md`, `development/the-change-loop.md`
- [x] 3.2 Add `notes/README.md`
- [x] 3.3 Add `.github/workflows/test.yml`
- [x] 3.4 Refresh the `WONG-STACK` block in `CLAUDE.md` to 12.1.0

## 4. Record the sync

- [x] 4.1 Bump `.claude/.wong-stack.json` to 12.1.0 with commit, upstream, and components
- [x] 4.2 Write `.claude/wong-sync-verdicts.md`

## 5. Verify

- [x] 5.1 `ls .claude/skills/` shows the 11 core skills + the six generated `openspec-*`, no `document`
- [x] 5.2 `openspec validate sync-wongstack-12-1-0 --type change --strict` passes
- [x] 5.3 No dead intra-payload links after the `docs/` → `wiki/` migration; remaining `wiki/stack/*` links in `staging-walkthrough.md`/`required-tools.md` are tagged "(stack-pack repos)" — the manifest's sanctioned conditional links for a repo that declined the pack, and the CLAUDE.md block anchors `#the-gate` / `#the-prose-allowlist` resolve
