## Context

The repo contained a single README holding one newline byte, on a branch with one commit, with a GitHub remote already configured. The WongStack payload has since been installed on disk — skills, `openspec/`, `CLAUDE.md`, `docs/`, `.gitignore`, `.env.example`, and the manifest — but none of it is committed.

That ordering matters for this design: the install already happened, interactively and with the installer's questions answered. What remains is to review the result and make it durable. This document therefore records decisions already taken during that install, so the reasoning survives in the archive rather than only in a chat log.

Constraint worth naming: the repo's *product* is undefined. The workflow is being fixed before there is anything to apply it to, which is deliberate — the cost of agreeing conventions rises once code exists to retrofit.

## Goals / Non-Goals

**Goals:**

- Make the workflow decision durable — a fresh clone gets the full loop.
- Keep the generic payload separable from repo-specific content, so future WongStack updates re-merge cleanly.
- Leave an honest record of what was installed, what was skipped, and why.

**Non-Goals:**

- Defining what the product is. The `CLAUDE.md` "What this is" placeholder is knowingly left open.
- Setting up CI or preview deploys. Both are optional accelerators; PR review is a sufficient gate today.
- Vendoring or modifying WongStack itself. Improvements to a skill flow back upstream via `/contribute-wong-stack`, not by forking here.

## Decisions

**Copy the payload into the repo rather than referencing a shared clone.** WongStack is distributed as a template, not a plugin, so the skills land in `.claude/skills/` and are versioned alongside the code they govern. A contributor cloning the repo gets the exact workflow that produced its history. The alternative — symlinking a machine-local clone — was rejected because it makes the loop depend on unversioned state outside the repo, which contradicts the "plans live in the repo" requirement.

**Exclude the meta-skills `install-wong-stack` and `contribute-wong-stack`.** These are source-only tooling: one installs the payload, the other pushes local improvements upstream. Neither is part of *this* repo's workflow, and the installer's own rules forbid copying them into a target. They stay available from a WongStack clone, optionally symlinked into `~/.claude/skills/`.

**Generate the OpenSpec layer with `openspec init` rather than copying it.** The `openspec/` scaffold, `/opsx:*` commands, and `openspec-*` skills are outputs of the installed CLI. Copying them from the WongStack clone would pin this repo to whatever CLI version that clone was built against; generating them guarantees they match the CLI actually installed. This is visible in the result — the generated set includes an `openspec-update-change` skill the clone's payload did not carry.

**Rewrite the seeded `docs/` hubs instead of taking them verbatim.** The payload's `docs/README.md` describes working on WongStack itself and links a `development/README.md` that is not part of the payload. Taken as-is it would have shipped a broken link and a false description on day one. Both hubs were rewritten for this repo, with the development section explicitly marked a stub.

**State the stack as settled and the product as open, in separate places.** `CLAUDE.md` asserts the workflow as a decision, then scopes a narrower placeholder to the product description. Collapsing these into one TODO would have implied the workflow was also provisional; dropping the placeholder entirely would have let a future session invent a purpose.

**Adopt the secrets convention now, before any secret exists.** Creating `.gitignore` and `.env.example` in an empty repo costs nothing and removes the moment of judgement where someone commits a credential because the ignore rules were not yet in place.

## Risks / Trade-offs

**The payload can drift from upstream once skills are edited here** → The manifest pins the installed version and `/contribute-wong-stack` exists to push local improvements back up. Edits to a skill should go upstream rather than accumulating as a silent fork.

**The workflow depends on tooling not guaranteed on another machine** — `gh`, `jq`, Node, and the `openspec` CLI are all present here, but a fresh clone elsewhere may have none of them → The dependency is stated as a requirement in the spec so it fails loudly rather than mysteriously. Documenting the setup in `docs/development/` is the natural follow-up once someone hits it.

**PR review as the only gate depends on a reviewer** — on a solo repo, self-approval makes the gate nominal → Accepted for now. The gate tightens automatically if Actions are added later; the spec already covers both cases.

**Committing scaffolding as the first real change gives the loop an atypical trial run** — this change's "implementation" is review and commit, not building software, so it exercises `/save` and `/ship` but barely exercises `/apply` → Accepted; the loop still gets validated end to end, and the first product change gets a working setup rather than a cold start.

## Migration Plan

No migration. There is no prior workflow, no legacy manifest, and no `daily/` folder or retired plugin to clean up — the installer's Step 5 migration path found nothing to do. Rollback is `git checkout` of the untracked paths, since nothing is committed yet.

## Open Questions

- What is this repo for? Until answered, `CLAUDE.md`'s "What this is" stays a placeholder.
- Will CI be added? If so, `/save` and `/ship` begin waiting on checks with no further configuration, and the gate requirement shifts from review to green.
