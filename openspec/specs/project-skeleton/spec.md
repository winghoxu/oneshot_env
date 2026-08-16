# project-skeleton

## Purpose

The scaffolded starter that lands in every new hackathon repo: a single repository holding a Cloudflare Worker API plus a static frontend, a `wrangler.jsonc` with KV/D1/R2 bindings, a committed `doppler.yaml` binding, and an `.env.example` variable checklist — arranged so it deploys through `wrangler` and its bindings resolve once `hack-init` fills in the provisioned identifiers.

## Requirements

### Requirement: Full-stack starter layout
The scaffolded repo SHALL contain, in a single repository, a Cloudflare Worker API and a static
frontend, arranged so both can be developed and deployed with `wrangler`.

#### Scenario: Skeleton contents
- **WHEN** a new repo is created by the skill
- **THEN** it contains a Worker entry point serving an API, a static frontend, and a
  `wrangler.jsonc`, and the Worker responds successfully once deployed

### Requirement: Storage bindings preconfigured
The scaffolded `wrangler.jsonc` SHALL declare KV, D1, and R2 bindings, and the skill SHALL create
the corresponding namespaces/database/bucket and fill in their identifiers so the bindings resolve.

#### Scenario: Bindings resolve after provisioning
- **WHEN** the skill provisions Cloudflare resources for a new project
- **THEN** the KV namespace, D1 database, and R2 bucket exist and their IDs are written into
  `wrangler.jsonc` so the Worker can access all three without further edits

### Requirement: Committed Doppler binding and env checklist
The repo SHALL commit a `doppler.yaml` binding it to the shared Doppler project/config, and an
`.env.example` documenting the variable names. It SHALL NOT commit real secret files. Real secret
file variants such as `.env`, `.env.local`, `.env.production`, `.dev.vars`, and `.dev.vars.local`
SHALL be git-ignored, while `.env.example` SHALL remain committed.

#### Scenario: Binding is safe to commit
- **WHEN** inspecting the committed repo
- **THEN** `doppler.yaml` names only the Doppler project/config with no secret values
- **AND** `.env.example` lists variable names with documentation and is not ignored
- **AND** common real secret-file variants are ignored by git

#### Scenario: Doppler is the source of secret values
- **WHEN** the skill resolves secrets
- **THEN** the variable values come from the bound Doppler project, are written to the git-ignored
  `.env`, and are pushed to the Worker — so Doppler is the single source of truth for values while
  `.env.example` documents the expected set
