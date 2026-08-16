# Tasks

> **Executor instructions:** Follow this plan step by step. Run each verification command and confirm the expected result before moving on. If a STOP condition occurs, stop and report it instead of improvising.
>
> **Drift check (run first):** `git diff --stat eba17a8..HEAD -- wiki .claude/skills/plan/SKILL.md .claude/skills/verify .claude/skills/wong-sync/references`
> If in-scope docs changed since this plan was written, re-run the link check first and update the target list before editing.

## Current state

- `.claude/wong-sync-verdicts.md:35-40` records that `ux-principles`, `stack-pack`, and `app-scaffold` were declined.
- `.claude/skills/plan/SKILL.md:27-30` links to `../../../wiki/ux-principles.md`, which is absent.
- `wiki/agent-knowledge-center.md:30` links to `stack/README.md` and `stack/d1-pipeline.md`, which are absent.
- `wiki/agent-knowledge-center.md:51` links to `stack/cloudflare-access.md`, which is absent.
- `wiki/development/required-tools.md:34` and `:60` link to `.claude/skills/wong-cloudflare/SKILL.md`, which is absent.
- `wiki/development/staging-walkthrough.md` has several stack-pack links; many are labeled as stack-pack-only, but they still resolve to absent local files in this repo.
- `wiki/wiki-style.md:40` uses `contributing.md#the-bar` as an example, but `wiki/contributing.md` has `## The bar: does this belong in *every* WongStack repo?`, so that exact anchor is absent.

## Commands you will need

| Purpose | Command | Expected on success |
|---|---|---|
| Find stack links | `rg -n "wiki/stack|\\.\\./stack|stack/|wong-cloudflare|ux-principles|contributing\\.md#the-bar" wiki .claude/skills` | only intentionally guarded examples or no matches |
| Specs | `openspec validate repair-wiki-payload-links --strict` | exit 0 |
| Markdown links | use the repo's chosen link-check command | no broken local links, excluding literal examples inside code fences |

## Scope

**In scope:**
- `wiki/agent-knowledge-center.md`
- `wiki/development/required-tools.md`
- `wiki/development/staging-walkthrough.md`
- `wiki/wiki-style.md`
- `.claude/skills/plan/SKILL.md`
- `.claude/skills/verify/SKILL.md` and `.claude/skills/verify/references/walkthrough.md` if they contain unguarded missing links
- `.claude/skills/wong-sync/references/*.md` only for links that should resolve in a declined-pack repo
- An optional small docs link-check script or npm script

**Out of scope:**
- Installing the full Cloudflare stack pack.
- Creating placeholder `wiki/stack/*` docs that pretend the pack exists.
- Changing executable skill behavior except for clearer missing-doc instructions.

## Steps

- [x] 1. Add or choose a Markdown link checker that ignores code fences and placeholder examples such as `path.md` or `<url-or-path>`. This can be a small local Node script if no dependency is needed. Verify it reports the current broken local links listed above before edits.
- [x] 2. Fix `wiki/agent-knowledge-center.md` by replacing missing stack links with plain-text optional-stack mentions, external upstream links, or links to existing local docs that explain the pack was declined. Keep the page useful for a repo without `wiki/stack/`. Verify with the link checker.
- [x] 3. Fix `wiki/development/required-tools.md` and `wiki/development/staging-walkthrough.md` so stack-pack-only references either do not link to absent local files or clearly point to an installed-pack-only path without producing broken local links. Verify with the link checker.
- [x] 4. Resolve `.claude/skills/plan/SKILL.md`'s missing `wiki/ux-principles.md` reference. Preferred options: install the upstream `wiki/ux-principles.md` page if UI work is expected soon, or change the UX stage to STOP with a clear instruction when the page is absent. Do not leave a broken link. Verify with `test -f wiki/ux-principles.md || ! rg -n "wiki/ux-principles.md" .claude/skills/plan/SKILL.md`.
- [x] 5. Fix `wiki/wiki-style.md:40` by making the example anchor match the real heading, or by changing the example to a non-local illustrative path that the link checker ignores as an example. Verify with the link checker.
- [x] 6. Run final verification: the link checker, `rg -n "wiki/stack|\\.\\./stack|stack/|wong-cloudflare|ux-principles|contributing\\.md#the-bar" wiki .claude/skills`, and `openspec validate repair-wiki-payload-links --strict`.

## Done Criteria

- [x] Local Markdown links in real prose resolve.
- [x] Declined stack-pack docs are not represented by broken local links.
- [x] The plan skill no longer points at a missing `wiki/ux-principles.md`.
- [x] The wiki-style anchor example no longer fails the link check.
- [x] No optional stack pack is installed by accident.

## STOP Conditions

- The only way to fix links appears to be installing the full stack pack.
- A link target is intentionally absent by upstream design and cannot be locally guarded without forking payload semantics; report it instead.
- The link checker reports many generated/example links that cannot be distinguished from real links without broad rewrites.

## Maintenance Notes

After this lands, `/wong-sync` may reintroduce upstream payload links. Keep the link-check command available so future syncs can decide whether a missing link is a sanctioned optional-pack reference or a real local docs break.
