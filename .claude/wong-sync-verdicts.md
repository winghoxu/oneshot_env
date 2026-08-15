# wong-sync verdicts

The record of what each `/wong-sync` run decided, and why. Ticking a box here overrules the
call on the next run. Newest run first.

## 2026-08-15 — sync 4.4.0 → 12.1.0 (clone `75b71a2`)

This repo was a clean 4.4.0 install (single install commit, no local edits to any payload
file), so every present payload file was provably untouched and updated to upstream verbatim;
absent files were copied in. One deliberate adaptation was made and is recorded below.

### Adopted

- [x] `wiki-root-migration` — the wiki root moved from `docs/` (the 4.4.0 name) to `wiki/`
  (the 12.1.0 name). `docs/` was renamed to `wiki/` so the whole 12.1.0 payload — skills,
  convention pages, and the `WONG-STACK` block — lands verbatim with every internal `wiki/`
  link resolving, rather than rewriting `wiki/` → `docs/` across ~21 files and giving them
  local authorship. **Untick to keep `docs/` and adapt links instead on a future run.**
- [x] `core-skill-refresh` — `explore`, `plan`, `apply`, `save`, `continue`, `ship`, `improve`
  updated to 12.1.0; `dream`, `verify`, `wong-sync`, `agent-browser` added.
- [x] `document-retired` — the `document` skill left the payload (its wiki-write job is now
  `/dream`). The untouched local copy was removed as a stale orphan.
- [x] `notes-surface` — `notes/README.md` installed; the session-capture convention `/save`
  and `/dream` rely on.
- [x] `default-test-surface` — `.github/workflows/test.yml` installed (runs `npm test`,
  reports green with an explanation where no suite exists).
- [x] `convention-pages` — `contributing.md`, `agent-knowledge-center.md`,
  `development/required-tools.md`, `development/staging-walkthrough.md` added; `wiki-style.md`,
  `voice.md`, `development/secrets.md`, `development/the-change-loop.md` updated.
- [x] `claude-md-block` — the `WONG-STACK` block in `CLAUDE.md` refreshed to 12.1.0 (the four
  surfaces table, the prose-allowlist rule, the `/wong-sync` rule, the STE-100 rule).

### Declined / not applicable

- [ ] `ux-principles` — `wiki/ux-principles.md` is UI-only; this repo has no frontend, so the
  page was not installed. Tick to pull it in if a UI is added.
- [ ] `stack-pack` — the opt-in Cloudflare stack pack (`wong-cloudflare`, `scripts/cf-*`,
  `wiki/stack/`, deploy workflow) was declined; `components.stackPack` stays false.
- [ ] `app-scaffold` — the opt-in `app/` scaffold was declined (and is gated on the pack
  anyway); `components.appScaffold` stays false.

### Left alone (CLI-generated, not payload)

- The six `openspec-*` skills and `.claude/commands/opsx/` are produced by `openspec init`,
  not by the sync. This repo is on OpenSpec CLI 1.6.0, which still generates the `opsx/`
  commands; CLI 1.8.0 removes them. Run `openspec update` when the CLI is upgraded — the sync
  does not touch these.
