## 1. Project skeleton

- [x] 1.1 Add a Worker API entry point (minimal, returns JSON) under the repo root
- [x] 1.2 Add a static frontend that calls the Worker API
- [x] 1.3 Add `wrangler.jsonc` declaring the Worker plus KV, D1, and R2 bindings with placeholders
- [x] 1.4 Add a committed `doppler.yaml` binding the repo to the shared Doppler project/config
- [x] 1.5 Keep `.env.example` as the variable-name checklist and ensure `.gitignore` excludes `.env`

## 2. hack-init skill scaffold

- [x] 2.1 Create `.claude/skills/hack-init/SKILL.md` describing invocation, inputs, and step order
- [x] 2.2 Implement a preflight check: `doppler`, `gh`, `wrangler` installed + authenticated, Doppler project reachable
- [x] 2.3 Fail fast with actionable guidance when a prerequisite or Doppler session is missing

## 3. Secret resolution

- [x] 3.1 Create the `hack-<name>` Doppler project + `dev` config; write `doppler.yaml`
- [x] 3.2 Seed the config: cross-reference `${shared-keys.prod.<NAME>}` for names present in `shared-keys`, leave the rest as local slots
- [x] 3.3 `doppler secrets get --plain` the Cloudflare API token and export it for `wrangler`
- [x] 3.4 Run `doppler secrets download --no-file --format env > .env` for the git-ignored local `.env`
- [x] 3.5 Loop `wrangler secret put` over the variables pulled from Doppler to sync Worker runtime

## 4. Cloudflare provisioning

- [x] 4.1 Create KV namespace, D1 database, and R2 bucket, capturing their IDs
- [x] 4.2 Write the captured IDs into `wrangler.jsonc` so bindings resolve
- [x] 4.3 Deploy the Worker and create the Pages project on `workers.dev`
- [x] 4.4 Capture and surface the live `<name>.<account>.workers.dev` URL

## 5. GitHub repo + collision handling

- [x] 5.1 Resolve the final project name, detecting existing repo/Worker name collisions
- [x] 5.2 Reuse or numeric-suffix on collision, keeping repo and Worker names aligned
- [x] 5.3 `gh repo create` and push the scaffolded skeleton
- [x] 5.4 Print the final summary: repo URL + live workers.dev URL + which names were used

## 6. Docs

- [x] 6.1 Add a `docs/` page describing the bootstrap flow, prerequisites, and the shared Doppler project convention
- [x] 6.2 Update the docs index to link the new page
