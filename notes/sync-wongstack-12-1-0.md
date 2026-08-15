---
slug: sync-wongstack-12-1-0
started: 2026-08-15
updated: 2026-08-15
consolidated:
---

# Updating this repo from WongStack 4.4.0 → 12.1.0

## What prompted it

User pasted the WongStack repo URL (`https://github.com/matthewwong525/WongStack.git`) and
said "make a update". Ambiguous between pulling updates *into* this repo vs pushing a change
*up* to WongStack. Asked; user chose **update THIS repo to 12.1.0**. A follow-up fork (keep
`docs/` vs migrate to `wiki/`) was asked because it changes the whole shape of the work; user
chose **migrate to `wiki/`**.

Earlier in the session the user also asked why `/explore` didn't show up in the "New workspace"
composer ("No commands found"). Conclusion: that composer has no repo attached yet, so it only
sees global `~/.claude/` commands (which here are just the Cloudflare set) — project skills
resolve once a workspace/session is attached to this repo, where `/explore` does work.

## Key facts about the state

- Installed **4.4.0**, upstream **12.1.0** — 8 majors ahead. Clone HEAD `75b71a2`.
- The install was **provably clean**: single install commit + a one-byte README, zero local
  edits to any payload file. That's what made this the simple sync case (present → update
  verbatim, absent → copy, orphan → remove), no local-authorship to protect.
- 4.4.0 predates the whole update mechanism: it had `/install-wong-stack` +
  `/contribute-wong-stack`; 12.1.0 replaced those with `/wong-sync` (updater) + `/wong-setup`
  (onboarding). `/wong-sync` couldn't be *run* this session (skills load at session start), so
  the sync was executed by hand following the upstream `wong-sync` SKILL + `payload-manifest.md`
  + `payload-files.json` logic.

## The `docs/` vs `wiki/` fork (the real decision)

At 4.4.0 the wiki root was `docs/`; the installed skills had **0** `wiki/` refs. At 12.1.0 the
root is `wiki/` (with `docs/` a supported fallback), and the payload is wiki-native — 21 files
link to `wiki/…`. Two coherent end-states:
- Keep `docs/`, rewrite `wiki/` → `docs/` in every copied file → gives payload local authorship
  (breaks future untouched-detection) and risks corrupting the conceptual "wiki vs docs"
  mentions in `wong-sync`'s own reference docs.
- **Migrate `docs/` → `wiki/`** (chosen) → payload lands byte-verbatim, links resolve. Bonus:
  the new prose-to-`main` routing keys on the literal `wiki/` prefix, so it only actually works
  after the migration.

## What was declined / left alone

- Cloudflare **stack pack**, **`app/` scaffold**, UI-only **`ux-principles.md`** — no frontend,
  no pipeline. Manifest records `stackPack: false`, `appScaffold: false`.
- `openspec-*` skills + `.claude/commands/opsx/` — CLI-generated, not payload. Repo is on
  OpenSpec CLI **1.6.0**, which still emits `opsx/`; 12.1.0 targets CLI 1.8.0 which drops them.
  Follow-up: `openspec update` after the CLI is bumped.

## Loose ends

- `.claude/wong-sync-verdicts.md` records every verdict; unticking `wiki-root-migration` there
  would tell a future run to keep `docs/` instead.
- Remaining `wiki/stack/*` links in `staging-walkthrough.md` / `required-tools.md` are the
  manifest's sanctioned "(stack-pack repos)" **conditional** links — not defects.
- Repo product is still undefined (CLAUDE.md "What this is: not yet defined"); this change is
  process-only.
