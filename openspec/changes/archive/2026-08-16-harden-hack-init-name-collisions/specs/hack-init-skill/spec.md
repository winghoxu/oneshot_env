## MODIFIED Requirements

### Requirement: One-command bootstrap
The skill SHALL validate the requested project name before running prerequisite checks or creating
resources. Valid project names SHALL be lowercase kebab-case identifiers suitable for GitHub repo
names, Worker names, and generated Cloudflare resource names.

#### Scenario: Invalid project name
- **WHEN** the user invokes the skill with a project name containing uppercase letters, spaces,
  path separators, dots, underscores, leading/trailing hyphens, repeated hyphens, or an empty value
- **THEN** the skill SHALL stop before running preflight or creating resources
- **AND** it SHALL report the accepted kebab-case format

### Requirement: Idempotent reruns
The skill SHALL detect existing GitHub repo and Cloudflare Worker names that collide with the
requested project name, and either reuse the existing resources when `--reuse` is explicitly
requested and the resources are consistent, or apply a numeric suffix before provisioning.

#### Scenario: Worker name already exists
- **WHEN** a Worker with the requested name already exists in the account
- **THEN** the skill SHALL reuse it only when `--reuse` was requested and the matching repo state is
  consistent
- **AND** otherwise it SHALL choose a suffixed name consistently for the repo and Worker

#### Scenario: Reuse state is inconsistent
- **WHEN** `--reuse` is requested and only one of the GitHub repo or Cloudflare Worker exists
- **THEN** the skill SHALL stop and report the mismatch instead of binding the project to unrelated
  resources

