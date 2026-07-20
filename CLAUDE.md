# oneshot_env

## What this is

This repo works with **[WongStack](https://github.com/matthewwong525/WongStack)** — the plan →
build → checkpoint → ship loop described below is how changes get made here, and it applies to
every change regardless of what gets built. Planning lives in `openspec/`, delivery rides on
pull requests.

> **What the app is: not yet defined.** The workflow above is settled; the product isn't.
> When it is, describe it here — purpose, stack, how it deploys — so a fresh session doesn't
> have to infer it from code.

<!-- WONG-STACK:BEGIN — generic WongStack conventions. The installer lifts this block verbatim into a target repo's CLAUDE.md, so keep it free of repo-specifics. Edit freely between the markers. -->

## Where context lives

`docs/` is the source of truth for **how we do things** — process and conventions alike.
Before any non-trivial change, **find and read the owning doc** rather than guessing from
code or memory. Start at [`docs/README.md`](docs/README.md) and drill down: index →
section README → the specific page. How the wiki is organized: [`docs/wiki-style.md`](docs/wiki-style.md).

The plan for **what we're building** lives in **[OpenSpec](https://github.com/Fission-AI/OpenSpec)** —
each change is a folder under `openspec/changes/<name>/` (proposal, delta specs, design, tasks).
Run `openspec list` to see active changes from any clone; `openspec show <name>` to read one.
The record of **what shipped** is the **archived change** in `openspec/changes/archive/`, with the
synced result in `openspec/specs/`. No GitHub planning or summary issues — the change *is* the plan
and its archive *is* the record.

## Rules

- **CI is the gate when present, else PR review.** The durable system is pull requests (any
  forge), version control, OpenSpec, and everything-lives-in-the-repo; GitHub Actions is an
  optional accelerator, honored when configured. Where checks exist, push and let CI run — the
  skills wait and fix failures; where they don't, the PR (plus the OpenSpec change and its
  archive) is the record a human reviews. Either way, nothing builds locally as a prerequisite.
- **Use the WongStack skills** — a thin verb over each OpenSpec step, so you never type `/opsx:*`
  by hand (though it's there if you want it):
  `/explore` (think it through — `/opsx:explore`), `/plan` (draft the change — `/opsx:propose`),
  `/apply` (implement the tasks — `/opsx:apply`), `/save` (sync specs + maintain the Status header +
  append to the Decision log + push + PR-body mirror + preview — `/opsx:sync`),
  `/continue [name]` (resume the branch cold, then hand off to `/apply`), `/ship` (merge + archive —
  `/opsx:archive`), `/document` (write a process doc), `/improve` (read-only advisor; `/improve docs`
  for the wiki). Full loop: `/explore → /plan → /apply → /save → /continue → /ship`.
  Branch name = change name ties a branch to its plan.
- **Improved a WongStack skill or convention here?** `/contribute-wong-stack` pushes that change back
  up into a WongStack clone — the upstream inverse of `/install-wong-stack`. It diffs only the payload
  files, confirms each one, and copies the approved ones up (nothing app-specific ever leaks), then
  leaves the clone ready for `/save`.
- **Don't edit `docs/` mid-task** unless it's explicitly the task — reach for `/document` when a
  reusable process is worth capturing, with the change and diff in hand.
- **Document general, reusable processes only.** The specifics of a given change live in its
  proposal and specs (and its archive), not the wiki.

<!-- WONG-STACK:END -->
