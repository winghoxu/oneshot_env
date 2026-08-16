# hack-init-skill

## Purpose

The one-command hackathon bootstrap: how a single invocation turns a cloned copy of this template into a live project — its inputs and prerequisites, the fixed order it runs (resolve secrets → provision Cloudflare → create/push the repo), how it composes a per-hackathon Doppler project from a shared base, how it syncs secrets to the Worker, its collision handling, and its fail-fast behavior.

## Requirements

### Requirement: One-command bootstrap
The skill SHALL bootstrap a complete hackathon project from a single invocation that takes a
project name, running its steps in the fixed order: resolve secrets → provision Cloudflare →
create and push the GitHub repo. It SHALL validate the requested project name before running
prerequisite checks or creating resources. Valid project names SHALL be lowercase kebab-case
identifiers suitable for GitHub repo names, Worker names, and generated Cloudflare resource names.
On success it SHALL report the new repo URL and the live `workers.dev` URL. Worker deployment and
discovery of that live URL are required parts of a successful bootstrap; if deployment fails, or if
the live URL cannot be determined after a successful deploy, the skill SHALL stop before syncing
Worker runtime secrets or pushing the GitHub repo.

#### Scenario: Fresh bootstrap succeeds
- **WHEN** the user invokes the skill with a new project name and all prerequisites are met
- **THEN** a GitHub repo is created and pushed, Cloudflare resources are provisioned, secrets are
  synced, and the skill prints the repo URL and the `<name>.<account>.workers.dev` URL

#### Scenario: Missing prerequisite CLI
- **WHEN** any of `doppler`, `gh`, or `wrangler` is not installed or not authenticated
- **THEN** the skill SHALL stop before making any changes and report which prerequisite is missing
  and how to satisfy it

#### Scenario: Invalid project name
- **WHEN** the user invokes the skill with a project name containing uppercase letters, spaces,
  path separators, dots, underscores, leading/trailing hyphens, repeated hyphens, or an empty value
- **THEN** the skill SHALL stop before running preflight or creating resources
- **AND** it SHALL report the accepted kebab-case format

#### Scenario: Worker deploy fails
- **WHEN** `wrangler deploy` fails during bootstrap
- **THEN** the skill SHALL stop and report the deploy failure
- **AND** it SHALL NOT attempt Worker runtime secret sync or GitHub repo creation

#### Scenario: Worker URL cannot be determined
- **WHEN** deployment returns success but the skill cannot determine the live `workers.dev` URL
- **THEN** the skill SHALL stop with an actionable error instead of printing a successful bootstrap
  summary

### Requirement: Secrets resolved from Doppler before provisioning
The skill SHALL read the Cloudflare API token from the bound Doppler project (via
`doppler secrets get --plain`) before any Cloudflare operation, and use it to authenticate
`wrangler`. It SHALL resolve the project's secrets by running
`doppler secrets download --no-file --format env > .env` against the project/config bound by the
committed `doppler.yaml`.

#### Scenario: Cloudflare token pulled first
- **WHEN** the skill begins provisioning
- **THEN** it SHALL have already obtained the Cloudflare API token from Doppler and authenticated
  `wrangler` with it, without requiring the token to be pasted manually

#### Scenario: Not authenticated to Doppler
- **WHEN** `doppler` is installed but no session is active and `DOPPLER_TOKEN` is unset
- **THEN** the skill SHALL stop and instruct the user to run `doppler login` or set `DOPPLER_TOKEN`

### Requirement: Per-hackathon project referencing a shared base
The skill SHALL create a per-hackathon Doppler project (`hack-<name>`, config `dev`) and bind the
repo to it via the committed `doppler.yaml`. For each variable in `.env.example` that exists in the
durable `shared-keys` project, the skill SHALL seed the new config with a cross-reference
(`${shared-keys.prod.<NAME>}`) rather than copying the value; remaining variables SHALL be left as
project-local slots.

#### Scenario: Common keys are referenced, not copied
- **WHEN** the skill provisions the Doppler project for a new hackathon
- **THEN** each common variable resolves via a reference to `shared-keys`, so rotating that key in
  `shared-keys` propagates to the hackathon without editing the hackathon's project

#### Scenario: Project-local variable
- **WHEN** a variable in `.env.example` does not exist in `shared-keys`
- **THEN** the skill SHALL leave it as a local slot in the hackathon's `dev` config for the user to
  fill, without failing

### Requirement: Runtime secret sync to the Worker
After producing the local `.env`, the skill SHALL push each resolved secret to the Worker runtime
by looping `wrangler secret put` for every variable pulled from Doppler.

#### Scenario: Secrets reach the Worker
- **WHEN** `.env` has been produced from the template
- **THEN** each declared variable is set as a Worker secret via `wrangler secret put`, and the
  local `.env` remains git-ignored

### Requirement: Idempotent reruns
The skill SHALL detect existing GitHub repo and Cloudflare Worker names that collide with the
requested project name, and either reuse the existing resources when `--reuse` is explicitly
requested and the resources are consistent, or apply a numeric suffix before provisioning.

#### Scenario: Repo name already taken
- **WHEN** the requested project name already exists as a GitHub repo owned by the user
- **THEN** the skill SHALL reuse it only when `--reuse` was requested and the matching Worker state
  is consistent
- **AND** otherwise it SHALL create a suffixed name (e.g. `my-project-2`) and report which choice it
  made

#### Scenario: Worker name already exists
- **WHEN** a Worker with the requested name already exists in the account
- **THEN** the skill SHALL reuse it only when `--reuse` was requested and the matching repo state is
  consistent
- **AND** otherwise it SHALL choose a suffixed name consistently for the repo and Worker

#### Scenario: Reuse state is inconsistent
- **WHEN** `--reuse` is requested and only one of the GitHub repo or Cloudflare Worker exists
- **THEN** the skill SHALL stop and report the mismatch instead of binding the project to unrelated
  resources
