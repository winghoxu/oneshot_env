> **Note on state:** the installer already ran, so the payload exists on disk uncommitted.
> Group 1 is therefore checked off as complete. The remaining work is verification and the
> follow-ups the install left open. Committing and opening the PR is `/save`'s job, and
> merging is `/ship`'s — neither belongs here.

## 1. Install the payload (done during setup)

- [x] 1.1 Copy the 8 workflow skills into `.claude/skills/`, excluding the meta-skills
- [x] 1.2 Generate the OpenSpec layer with `openspec init --tools claude`
- [x] 1.3 Write `CLAUDE.md` with the `WONG-STACK` marker block and an app-specific opener
- [x] 1.4 Seed `docs/`: `wiki-style.md`, `voice.md`, `development/secrets.md`
- [x] 1.5 Rewrite `docs/README.md` and `docs/development/README.md` for this repo
- [x] 1.6 Create `.gitignore` and `.env.example` for the secrets convention
- [x] 1.7 Write the `.claude/.wong-stack.json` manifest recording version 4.4.0

## 2. Verify the install matches the spec

- [x] 2.1 Confirm all 8 workflow skills load and no meta-skill leaked in (`ls .claude/skills/`)
- [x] 2.2 Confirm `openspec list` runs and reports this change as active
- [x] 2.3 Confirm `openspec validate wongstack-integration --type change --strict` passes
- [x] 2.4 Walk every link in `docs/` and confirm none dangles — the seeded hubs were rewritten precisely because the payload's version shipped a broken one
      - Found one real break: `secrets.md` → `the-change-loop.md`, a page the payload references but the install didn't copy. Fixed by bringing the page in (adapted: opener de-WongStack'd, trailing `adding-a-skill.md` link dropped since that page isn't here either) and linking it from the development hub.
      - Two apparent breaks in `wiki-style.md` are false positives — illustrative link syntax inside code spans, not real links. Left alone.
- [x] 2.5 Confirm `.gitignore` actually excludes `.env` (`git check-ignore -v .env`)
- [x] 2.6 Confirm `CLAUDE.md` has both markers intact and the "What this is" sits outside them

## 3. Close out the open questions the install left

- [x] 3.1 Decide whether the placeholder `README.md` should say anything about the repo, or stay a stub until the product is known
      - Decided: leave it empty. Nothing describes the repo until its purpose is known. `README.md` is untouched by this change.
- [x] 3.2 Confirm the "What this is" placeholder in `CLAUDE.md` is worded acceptably to leave open, or fill it in if the repo's purpose is now known
      - Confirmed: the workflow is stated as settled, with a narrower placeholder scoped to the product description only.
- [x] 3.3 Note in the change's Decision log that CI is absent and PR review is the gate, so the choice is discoverable later rather than assumed
      - Recorded by `/save` in the 2026-07-19 Decision-log entry, which owns that append-only surface.
