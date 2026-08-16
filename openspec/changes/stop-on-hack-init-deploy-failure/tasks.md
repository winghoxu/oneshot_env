# Tasks

> **Executor instructions:** Follow this plan step by step. Run each verification command and confirm the expected result before moving on. If a STOP condition occurs, stop and report it instead of improvising.
>
> **Drift check (run first):** `git diff --stat eba17a8..HEAD -- .claude/skills/hack-init package.json package-lock.json test openspec/specs/hack-init-skill/spec.md`
> If in-scope files changed since this plan was written, compare the current state below against the live files before proceeding.

## Current state

- `hack-init.sh:48-54` runs `URL="$(deploy_worker || true)"` and then calls `sync_worker_secrets "$NAME"`.
- `lib.sh:134-137` makes `deploy_worker` return non-zero when `wrangler deploy` fails, but that signal is discarded by the caller.
- `hack-init-skill` spec lines 9-18 says success includes a live `workers.dev` URL.
- This plan depends on `add-hack-init-test-baseline`; do not start unless `npm test` exists and passes.

## Commands you will need

| Purpose | Command | Expected on success |
|---|---|---|
| Tests | `npm test` | exit 0 |
| Shell syntax | `bash -n .claude/skills/hack-init/scripts/hack-init.sh .claude/skills/hack-init/scripts/lib.sh .claude/skills/hack-init/scripts/preflight.sh` | exit 0 |
| Specs | `openspec validate stop-on-hack-init-deploy-failure --strict` | exit 0 |

## Scope

**In scope:**
- `.claude/skills/hack-init/scripts/hack-init.sh`
- `.claude/skills/hack-init/scripts/lib.sh`
- Existing `hack-init` tests
- `openspec/changes/stop-on-hack-init-deploy-failure/specs/hack-init-skill/spec.md`

**Out of scope:**
- Changing provision order before deploy.
- Adding rollback or teardown.
- Changing Worker runtime secret semantics except for not syncing when deploy failed.

## Steps

- [x] 1. Remove `|| true` from the `deploy_worker` assignment in `hack-init.sh` so a non-zero deploy stops the script under `set -e`. Verify with `bash -n ...`.
- [x] 2. Harden `deploy_worker` so it fails if `wrangler deploy` exits 0 but no `https://*.workers.dev` URL can be parsed. If there is an existing Wrangler command in this repo or installed version that can retrieve the deployed URL by Worker name, use it as a fallback; otherwise print an actionable error and return non-zero. Verify with tests for deploy output containing a URL, deploy command failure, and deploy success without a URL.
- [x] 3. Add an integration-style shell test with stubbed `deploy_worker`, `sync_worker_secrets`, and `create_and_push_repo` or stubbed commands. Assert that when deploy fails, secret sync and repo creation are not called. Verify with `npm test`.
- [x] 4. Add the delta spec in this change folder and validate it. Verify with `openspec validate stop-on-hack-init-deploy-failure --strict`.
- [x] 5. Run final verification: `bash -n ...`, `npm test`, and `openspec validate stop-on-hack-init-deploy-failure --strict`.

## Done Criteria

- [x] A failing deploy stops `hack-init`.
- [x] A deploy output with no recoverable `workers.dev` URL stops `hack-init`.
- [x] Runtime secret sync and GitHub repo push are not attempted after deploy failure.
- [x] Regression tests cover these cases.

## STOP Conditions

- The current Wrangler output format cannot provide a URL and no reliable lookup command is available.
- The test baseline from `add-hack-init-test-baseline` is absent.
- Fixing deploy failure handling requires changing unrelated provisioning order or resource creation semantics.

## Maintenance Notes

This plan intentionally does not roll back resources created before deploy. It only prevents later steps from making the state look successful. A future teardown plan can address cleanup if repeated partial bootstraps become common.
