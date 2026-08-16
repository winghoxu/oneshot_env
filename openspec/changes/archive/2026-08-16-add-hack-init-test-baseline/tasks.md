# Tasks

> **Executor instructions:** Follow this plan step by step. Run each verification command and confirm the expected result before moving on. If a STOP condition occurs, stop and report it instead of improvising.
>
> **Drift check (run first):** `git diff --stat eba17a8..HEAD -- package.json package-lock.json .github/workflows/test.yml .claude/skills/hack-init/scripts`
> If any listed in-scope file changed since this plan was written, compare the current state below against the live files before proceeding. Treat a mismatch that changes the intended work as a STOP condition.

## Current state

- `package.json:5-11` defines only `dev` and `deploy`; `npm test` currently exits with `Missing script: "test"`.
- `.github/workflows/test.yml:89-97` runs `npm ci` and then `npm test` only when a package has a `test` script.
- There is no committed `package-lock.json`; `npm audit --omit=dev` currently exits with `ENOLOCK`.
- `.claude/skills/hack-init/scripts/lib.sh` has pure functions worth testing without real credentials: `env_example_vars`, `resolve_name`, `apply_wrangler_ids`, and the secret sync loop's filtering.
- Current cheap checks that passed during audit: `bash -n .claude/skills/hack-init/scripts/hack-init.sh .claude/skills/hack-init/scripts/lib.sh .claude/skills/hack-init/scripts/preflight.sh` and `openspec validate --specs --strict`.

## Commands you will need

| Purpose | Command | Expected on success |
|---|---|---|
| Syntax | `bash -n .claude/skills/hack-init/scripts/hack-init.sh .claude/skills/hack-init/scripts/lib.sh .claude/skills/hack-init/scripts/preflight.sh` | exit 0 |
| Tests | `npm test` | exit 0; all tests pass |
| CI parity | `npm ci && npm test` | exit 0 from a clean checkout with the new lockfile |
| Specs | `openspec validate add-hack-init-test-baseline --strict` | exit 0 |

## Scope

**In scope:**
- `package.json`
- `package-lock.json`
- New root test files, preferably under `test/`
- Test-only helper fixtures under `test/`

**Out of scope:**
- Real `hack-init` behavior changes
- Changes to `.claude/skills/hack-init/scripts/*.sh` except if a tiny testability seam is unavoidable
- Any command that provisions Cloudflare, mutates Doppler, creates a GitHub repo, pushes git, or writes a real `.env`

## Steps

- [x] 1. Add a root `test` script and a small dependency-free or lightweight test harness. Prefer Node's built-in `node:test` plus temporary directories and shell subprocesses so this template stays small. If you add a dev dependency, explain why in the proposal Decision log and keep it minimal. Verify with `npm test`; at this step it may pass with a placeholder test only.
- [x] 2. Generate and commit `package-lock.json` using the package manager already implied by CI: `npm install --package-lock-only`. Verify with `npm ci --ignore-scripts`; it exits 0 and leaves no source changes beyond npm's normal install artifacts.
- [x] 3. Add tests for `env_example_vars`. Create a temporary `.env.example` containing commented and uncommented variables, duplicates, lowercase names, and prose comments. Source `lib.sh` in a subshell and assert only uppercase variable names are emitted once, in first-seen order. Verify with `npm test`; tests pass.
- [x] 4. Add tests for `resolve_name` using stubbed `gh` behavior or an overridden `repo_exists` function in the test subshell. Cover no collision, one collision suffixing to `-2`, and `--reuse` returning the base name. Verify with `npm test`; tests pass.
- [x] 5. Add tests for `apply_wrangler_ids` in a temporary directory with a copied `wrangler.jsonc`. Assert `hack-app`, `__KV_NAMESPACE_ID__`, and `__D1_DATABASE_ID__` are replaced and no `.bak` file remains. Verify with `npm test`; tests pass.
- [x] 6. Add a guard test proving the suite never calls real external CLIs. Put stub `doppler`, `gh`, `wrangler`, and `git` commands first on `PATH` for tests that need command names, and fail the test if any unstubbed external command is reached. Verify with `npm test`; tests pass.
- [x] 7. Run the full verification set: `bash -n .claude/skills/hack-init/scripts/hack-init.sh .claude/skills/hack-init/scripts/lib.sh .claude/skills/hack-init/scripts/preflight.sh`, `npm ci`, `npm test`, and `openspec validate add-hack-init-test-baseline --strict`.

## Done Criteria

- [x] `package.json` has a real `test` script.
- [x] `package-lock.json` is committed.
- [x] `npm ci && npm test` exits 0.
- [x] Tests cover `env_example_vars`, `resolve_name`, and `apply_wrangler_ids`.
- [x] Tests do not require real Doppler, GitHub, Wrangler, Cloudflare, or network access.
- [x] No files outside the in-scope list are modified.

## STOP Conditions

- `npm ci` cannot run without introducing a new package manager or replacing the workflow's `npm ci` contract.
- Testing a helper requires changing production script behavior in a way not listed above.
- Any test attempts to contact real Doppler, GitHub, Cloudflare, or a git remote.
- The current `hack-init` scripts have drifted so the cited functions no longer exist.

## Maintenance Notes

Future `hack-init` changes should add or update tests in this suite before changing provisioning flow. Keep end-to-end cloud provisioning as a separate manual or staged verification path; the value here is fast local regression coverage for logic that should not need credentials.
