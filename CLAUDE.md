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

The repo is the shared memory for humans and agents. `wiki/` is the source of truth for
**how we do things** — reusable process and conventions alike. Before any non-trivial change,
**find and read the owning doc** rather than guessing from code or memory. Start at
[`wiki/README.md`](wiki/README.md) and drill down: index → section README → the specific page.
The philosophy is [`wiki/agent-knowledge-center.md`](wiki/agent-knowledge-center.md); how the
wiki is organized is [`wiki/wiki-style.md`](wiki/wiki-style.md).

The plan for **what we're changing** lives in **[OpenSpec](https://github.com/Fission-AI/OpenSpec)** —
each change is a folder under `openspec/changes/<name>/` (proposal, delta specs, design, tasks).
Run `openspec list` to see active changes from any clone; `openspec show <name>` to read one.
The record of **what shipped** is the **archived change** in `openspec/changes/archive/`, with the
synced result in `openspec/specs/`. No GitHub planning or summary issues — the change *is* the plan
and its archive *is* the record.

The raw record of **what a session figured out** is [`notes/`](notes/) — one note per line of work at
`notes/<slug>.md`, keyed by the same slug as the branch and the change. `/save` writes it (it's the
only skill that reads the conversation); `/dream` consolidates it into `wiki/` from *any* machine,
because it reads committed notes rather than scrollback. Four surfaces, one job each:

| Surface | Holds | Lifecycle |
|---|---|---|
| `openspec/changes/<slug>/` | the plan, and why this change is shaped this way | ships, then archives |
| `notes/<slug>.md` | everything else the session produced | permanent, mutable |
| `wiki/` | what survived consolidation — how we do things | canonical, curated |
| `openspec/specs/` + archive | what shipped | immutable record |

Don't duplicate across them: a fact about why the change is shaped that way lives in its Decision
log, not the note. The convention is [`notes/README.md`](notes/README.md).

**Credentials and config already live in the repo's environment files** — don't ask for a token or
stub a call out when a task needs one. `.env.example` is the committed, values-blank map: every
variable the project reads, each with a comment on what it is and where it comes from. Read that to
learn what a task needs. Real values sit in the git-ignored `.env` at the **primary Git worktree**
(or your stack's dotenv equivalent), so a linked worktree never becomes the only copy. When adding
a variable, save its real value there and add the blank documented declaration to the active
branch's example; a value-only rotation changes no example. `/save` is the universal checkpoint and
must exclude credential values from notes, plans, commits, PR bodies, and output. The full rule,
including worktree resolution and duplicate reconciliation, is
[`wiki/development/secrets.md`](wiki/development/secrets.md).

## Rules

- **Always use ASD-STE100 Simplified Technical English** for user-facing prose and documentation.
  Best-effort compliance is sufficient when the full standard or its controlled vocabulary is not
  available. Keep code, commands, identifiers, quotations, and prescribed text exact.
- **CI is the gate when present, else PR review; nothing builds locally as a prerequisite.** The
  ladder and what an unverifiable check means are stated in
  [the change loop](wiki/development/the-change-loop.md#the-gate) — the one place that owns them.
  Nothing else gates a merge; the staging walkthrough is `/verify`'s job and gates nothing.
- **Use the WongStack skills** — a thin verb over each OpenSpec step, so the OpenSpec layer is
  something you drive through these verbs rather than invoke directly. (`openspec init` generates
  six `openspec-*` skills, which the verbs below call; it generates no `/opsx:*` slash commands, so
  don't reach for one.)
  `/explore` (think it through — `openspec-explore`), `/plan` (draft the change — `openspec-propose`),
  `/apply` (ensure an apply-ready change, invoking `/plan` when needed; implement the tasks, then hand completed work to `/save` — `openspec-apply-change`), `/save` (sync specs + maintain the Status header +
  append to the Decision log + push + PR-body mirror + preview — `openspec-sync-specs`),
  `/continue [name]` (resume the branch cold, then hand off to `/apply`), `/ship` (archive —
  `openspec-archive-change` — then invoke ordinary `/save` once and merge), `/dream`
  (consolidate `notes/` into the wiki + garden it), `/improve` (read-only advisor; `/improve docs`
  for the wiki). Full loop: `/explore → /plan → /apply → /save → /continue → /ship`.
  In a live session `/explore → /apply` is also valid: `/apply` performs the `/plan` stage first when needed.
  Beside the loop: `/verify` (invoke `/save`, then exercise the change's scenarios end to end
  against the deployed preview — a browser for UI journeys, direct requests and existing commands
  for the rest — and post the evidence to the PR — gates nothing, run it whenever).
  Branch name = change name = note name ties a branch to its plan and its session context.
- **Prose goes straight to `main`.** A `/save` whose entire diff sits inside the prose allowlist —
  `notes/**` + `wiki/**` — commits to the default branch with no branch, PR, or `/ship`. Routing is
  **by path prefix, never by file extension**, and the allowlist is closed: markdown under
  `.claude/**` or `openspec/**`, and the repo-root files, keep the full gate. Scope, rationale, and
  the exactness rule: [the change loop](wiki/development/the-change-loop.md#the-prose-allowlist).
- **Stay in sync with WongStack** — `/wong-sync` reads upstream's own latest instructions before it
  decides anything (so the run uses upstream's logic, not the installed copy, without rewriting
  itself to do it), then *analyses instead of overwriting*: it reads what upstream lets you do
  against what this repo already does, asks only what the repo itself cannot answer, and proposes
  the worthwhile gap — when in doubt, it proposes. **The run changes no file.** Copies, updates and
  grafts all become tasks in **one** OpenSpec change whose proposal is an *after-picture*: how this
  repo works once it lands, what you gain, and what you lose. Nothing happens until you review it
  and `/apply` — the only exception is a fresh install, where the copy is the install. It **never
  modifies a file with local authorship** — one edited byte defeats the proof — so local
  customization is safe and a capability you already solve your own
  way, deliberately, is left alone. Everything it writes lands uncommitted; checkpoint
  it with `/save`. Sending an improvement the other way is a manual pull request — the bar and the
  route: [contributing](wiki/contributing.md).
- **Don't edit `wiki/` mid-task** unless it's explicitly the task — reach for `/dream` when a
  reusable process is worth capturing, with the change and diff in hand.
- **Document general, reusable processes only.** The specifics of a given change live in its
  proposal and specs (and its archive), not the wiki.

<!-- WONG-STACK:END -->
