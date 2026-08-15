# wong-stack-workflow

## MODIFIED Requirements

### Requirement: The change loop is the way work happens

The repo SHALL follow the WongStack loop — `/explore → /plan → /apply → /save → /continue → /ship` — for every non-trivial change. Each loop verb fronts one OpenSpec step, so contributors SHALL NOT need to invoke the generated `openspec-*` skills directly. `openspec init` generates no `/opsx:*` slash commands, so contributors SHALL NOT reach for one. Beside the loop, `/verify` SHALL exercise a change's scenarios against the deployed preview for evidence and `/dream` SHALL consolidate captured sessions into the wiki; neither gates a merge.

#### Scenario: Starting new work

- **WHEN** a contributor begins a non-trivial change
- **THEN** a change folder exists under `openspec/changes/<name>/` before implementation starts
- **AND** the git branch carrying the work is named identically to the change

#### Scenario: Trivial work needs no plan

- **WHEN** the work is a typo fix or similar one-liner with no spec-level consequence
- **THEN** the loop MAY be skipped
- **AND** `/save` SHALL author the change folder as a fallback if the work is later checkpointed

#### Scenario: Evidence and consolidation sit beside the loop

- **WHEN** a contributor runs `/verify` or `/dream`
- **THEN** the verb runs on demand without being a merge gate
- **AND** `/verify` posts evidence to the PR while `/dream` writes only to `notes/` consolidation and `wiki/`

### Requirement: Merges are gated by CI when present, else by review

A default test workflow (`.github/workflows/test.yml`) SHALL run the repo's own `npm test`, reporting green with an explanation where no suite exists. Where checks are configured, CI SHALL be the merge gate and `/ship` SHALL merge only on green; where none are configured, pull-request review SHALL be the gate. No change SHALL require a local build as a prerequisite to merge.

#### Scenario: Shipping with the default check

- **WHEN** `/ship` runs and the PR has checks configured
- **THEN** it waits for them and attempts to fix failures
- **AND** it squash-merges only on green

#### Scenario: Shipping without checks

- **WHEN** `/ship` runs and the PR has no checks configured
- **THEN** it does not wait for checks
- **AND** it squash-merges only after the PR is approved

### Requirement: Reusable process is consolidated into the wiki

Reusable processes SHALL be captured in the `wiki/` progressive-disclosure tree via `/dream`, which reads committed `notes/` rather than the conversation and so runs from any machine. `/dream` SHALL be the single wiki-write path. The specifics of an individual change SHALL live in its proposal and archived spec, not the wiki.

#### Scenario: Distinguishing process from change detail

- **WHEN** a change establishes a process that future changes will repeat
- **THEN** that process is written as an atomic `wiki/` page linked from its section hub
- **AND** details particular to the one change remain in its proposal and archive

### Requirement: The install is versioned and updatable

The repo SHALL record its installed WongStack version, upstream, and components in `.claude/.wong-stack.json`. `/wong-sync` SHALL bring the repo up to date by reading upstream's own latest instructions, then proposing the gap as one OpenSpec change rather than overwriting — and it SHALL NOT modify any file with local authorship. Generic conventions in `CLAUDE.md` SHALL stay between `WONG-STACK:BEGIN/END` markers so a sync can re-merge that block without touching repo-specific content.

#### Scenario: Updating to a newer WongStack

- **WHEN** `/wong-sync` runs against a newer release
- **THEN** it reads the manifest version and proposes only the gap as one reviewable change
- **AND** content outside the markers, including the repo's "What this is", and any locally authored file, is left untouched

## ADDED Requirements

### Requirement: Sessions are captured to notes

Each line of work SHALL be captured to `notes/<slug>.md`, keyed by the same slug as the branch and the change. `/save` SHALL write the note (it is the only skill that reads the conversation) and SHALL exclude credential values from it. `/dream` SHALL later consolidate the durable facts into `wiki/` and mark the note consolidated.

#### Scenario: A session is checkpointed

- **WHEN** `/save` runs on a branch named `<slug>`
- **THEN** a note exists at `notes/<slug>.md` with the session's durable facts and no credential values
- **AND** `/dream` can consolidate it into `wiki/` from any machine because it reads the committed note, not the scrollback

### Requirement: Prose-only changes route straight to main

A `/save` whose entire diff sits inside the prose allowlist — `notes/**` plus `wiki/**` — SHALL commit to the default branch with no branch, PR, or `/ship`. Routing SHALL be by path prefix, never by file extension; markdown under `.claude/**` or `openspec/**`, and the repo-root files, SHALL keep the full gate.

#### Scenario: A wiki-only change is checkpointed

- **WHEN** `/save` runs and every changed path is under `notes/` or `wiki/`
- **THEN** the change commits directly to the default branch
- **AND** no branch, pull request, or `/ship` is required

#### Scenario: A mixed change keeps the gate

- **WHEN** a change touches a `wiki/` page and also a skill under `.claude/`
- **THEN** the prose routing does not apply
- **AND** the change goes through the normal branch → PR → merge gate
