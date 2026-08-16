# Tasks

> **Executor instructions:** Follow this plan step by step. Run each verification command and confirm the expected result before moving on. If a STOP condition occurs, stop and report it instead of improvising.
>
> **Drift check (run first):** `git diff --stat eba17a8..HEAD -- .claude/skills/hack-init package.json package-lock.json test openspec/specs/hack-init-skill/spec.md`
> If in-scope files changed since this plan was written, compare the current state below against the live files before proceeding.

## Current state

- `hack-init.sh:16-24` reads `BASE_NAME` directly and calls `resolve_name "$BASE_NAME" "$MODE"` after preflight.
- `lib.sh:29-37` implements `resolve_name` by checking `repo_exists "$candidate"` only.
- `lib.sh:99-106` uses the final name in `sed -i.bak -e "s/hack-app/$name/g"`, so characters outside simple kebab-case can affect replacement.
- `hack-init-skill` spec lines 67-80 require repo and Worker collisions to reuse or suffix consistently.
- This plan depends on `add-hack-init-test-baseline`; do not start unless `npm test` exists and passes.

## Commands you will need

| Purpose | Command | Expected on success |
|---|---|---|
| Tests | `npm test` | exit 0 |
| Shell syntax | `bash -n .claude/skills/hack-init/scripts/hack-init.sh .claude/skills/hack-init/scripts/lib.sh .claude/skills/hack-init/scripts/preflight.sh` | exit 0 |
| Specs | `openspec validate harden-hack-init-name-collisions --strict` | exit 0 |
| All specs | `openspec validate --specs --strict` | exit 0 |

## Scope

**In scope:**
- `.claude/skills/hack-init/scripts/hack-init.sh`
- `.claude/skills/hack-init/scripts/lib.sh`
- `.claude/skills/hack-init/SKILL.md`
- Existing `hack-init` tests from `add-hack-init-test-baseline`
- `openspec/changes/harden-hack-init-name-collisions/specs/hack-init-skill/spec.md`

**Out of scope:**
- Changing resource naming conventions beyond validating kebab-case and suffixing.
- Adding teardown.
- Replacing `wrangler` with direct Cloudflare API calls unless Worker existence cannot be checked reliably with the installed CLI.

## Steps

- [x] 1. Add a `validate_project_name` helper in `lib.sh`. Accept only lowercase kebab-case names such as `my-hack-2`: start with a lowercase letter or digit, continue with lowercase letters, digits, and single hyphen-separated segments, and reject empty strings, uppercase, spaces, slashes, dots, underscores, leading/trailing hyphens, and repeated hyphens. Verify with targeted tests in `npm test`.
- [x] 2. Call `validate_project_name "$BASE_NAME"` in `hack-init.sh` before `preflight.sh`. Print a short actionable error and exit non-zero on invalid input. Verify with a test that invalid names fail before stubbed `doppler`, `gh`, or `wrangler` commands are called.
- [x] 3. Add a `worker_exists` helper in `lib.sh` using the repo's existing dependency on `wrangler`. Prefer a command that can check a Worker by exact name without deploying it. If the installed/current Wrangler version cannot provide a stable exact-name check, STOP and report which command was unavailable instead of guessing. Verify with tests that stub `wrangler` output for exists and missing cases.
- [x] 4. Update `resolve_name` so suffix mode loops while either `repo_exists "$candidate"` or `worker_exists "$candidate"` is true. `--reuse` may return the base name, but add a preflight check that reports the existing repo/Worker state clearly; if only one of repo or Worker exists on `--reuse`, STOP with guidance rather than binding a repo to the wrong Worker. Verify with tests for repo-only collision, Worker-only collision, both collision, and inconsistent `--reuse`.
- [x] 5. Update `.claude/skills/hack-init/SKILL.md` to state the validation rule and the repo+Worker collision behavior in the invocation or judgment-calls section. Verify with `rg -n "kebab|Worker.*collision|--reuse" .claude/skills/hack-init/SKILL.md`.
- [x] 6. Add the delta spec in this change folder and validate it. Verify with `openspec validate harden-hack-init-name-collisions --strict`.
- [x] 7. Run final verification: `bash -n ...`, `npm test`, `openspec validate harden-hack-init-name-collisions --strict`, and `openspec validate --specs --strict`.

## Done Criteria

- [x] Invalid project names fail before any external preflight or provisioning command.
- [x] Suffix mode avoids both repo and Worker name collisions.
- [x] `--reuse` does not silently pair a repo with an unrelated Worker or vice versa.
- [x] Regression tests cover validation and collision cases.
- [x] OpenSpec validation passes.

## STOP Conditions

- There is no reliable read-only way to check Worker existence with the available `wrangler` version.
- Supporting safe reuse requires account/project metadata that the current scripts do not store.
- Tests need real Cloudflare, Doppler, or GitHub credentials.

## Maintenance Notes

Keep repo and Worker name resolution centralized. Future resource types may add collision checks, but they should not each choose their own suffix independently because the repo, Worker, KV, D1, and R2 names are meant to stay aligned.
