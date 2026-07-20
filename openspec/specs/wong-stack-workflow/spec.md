# wong-stack-workflow

## Purpose

How changes are planned, implemented, checkpointed, and shipped in this repo — the loop's stages, where plans and records live, what gates a merge, and which tooling must be present.

This capability governs process, not product. It was fixed before the repo had any product code, deliberately: the cost of agreeing conventions rises once there is code to retrofit.

## Requirements

### Requirement: The change loop is the way work happens

The repo SHALL follow the WongStack loop — `/explore → /plan → /apply → /save → /continue → /ship` — for every non-trivial change. Each verb fronts one OpenSpec step, so contributors SHALL NOT need to invoke `/opsx:*` commands directly, though those remain available.

#### Scenario: Starting new work

- **WHEN** a contributor begins a non-trivial change
- **THEN** a change folder exists under `openspec/changes/<name>/` before implementation starts
- **AND** the git branch carrying the work is named identically to the change

#### Scenario: Trivial work needs no plan

- **WHEN** the work is a typo fix or similar one-liner with no spec-level consequence
- **THEN** the loop MAY be skipped
- **AND** `/save` SHALL author the change folder as a fallback if the work is later checkpointed

### Requirement: Plans and records live in the repo

The plan for in-flight work SHALL live in `openspec/changes/<name>/` and the record of shipped work SHALL live in `openspec/changes/archive/`, with synced results in `openspec/specs/`. Neither SHALL depend on a chat transcript, an issue tracker, or a single machine.

#### Scenario: Resuming from a cold clone

- **WHEN** a contributor clones the repo fresh and runs `openspec list`
- **THEN** every active change is listed with its status
- **AND** `/continue <name>` restores the branch and recaps the plan without prior session context

#### Scenario: Work ships

- **WHEN** `/ship` merges a change
- **THEN** the change folder is moved into `openspec/changes/archive/`
- **AND** its delta specs are folded into `openspec/specs/`

### Requirement: Merges are gated by review

Because no CI is configured, pull-request review SHALL be the merge gate. If GitHub Actions are added later, CI SHALL become the gate and `/ship` SHALL merge only on green. No change SHALL require a local build as a prerequisite to merge.

#### Scenario: Shipping without CI

- **WHEN** `/ship` runs and the PR has no checks configured
- **THEN** it does not wait for checks
- **AND** it squash-merges only after the PR is approved

#### Scenario: Shipping once CI exists

- **WHEN** `/ship` runs and the PR has checks configured
- **THEN** it waits for them and attempts to fix failures
- **AND** it squash-merges only on green

### Requirement: Secrets stay out of version control

Real secrets files SHALL be git-ignored, and a committed `.env.example` SHALL document required variables by name with no filled-in values.

#### Scenario: A contributor adds a credential

- **WHEN** a new secret is introduced
- **THEN** its name and purpose are added to `.env.example`
- **AND** the real value is written only to a git-ignored file such as `.env` or `.env.local`

### Requirement: Reusable process is documented in the wiki

Reusable processes SHALL be captured in the `docs/` progressive-disclosure tree via `/document`. The specifics of an individual change SHALL live in its proposal and archived spec, not the wiki.

#### Scenario: Distinguishing process from change detail

- **WHEN** a change establishes a process that future changes will repeat
- **THEN** that process is written as an atomic `docs/` page linked from its section hub
- **AND** details particular to the one change remain in its proposal and archive

### Requirement: Required tooling is present

The workflow SHALL depend on `gh` (authenticated), `jq`, Node.js, and the `openspec` CLI. A contributor's machine missing any of these SHALL be unable to complete `/save` or `/ship`.

#### Scenario: Tooling is missing on a new machine

- **WHEN** a contributor runs `/save` without `gh` authenticated
- **THEN** the push and PR steps fail
- **AND** the missing prerequisite is reported rather than silently skipped

### Requirement: The install is versioned and updatable

The repo SHALL record its installed WongStack version in `.claude/.wong-stack.json`. Generic conventions in `CLAUDE.md` SHALL stay between `WONG-STACK:BEGIN/END` markers so updates can re-merge that block without touching repo-specific content.

#### Scenario: Updating to a newer WongStack

- **WHEN** the installer re-runs against a newer release
- **THEN** it reads the manifest version and applies only approved changes
- **AND** content outside the markers, including the repo's "What this is", is left untouched
