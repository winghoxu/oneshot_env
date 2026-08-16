## MODIFIED Requirements

### Requirement: One-command bootstrap
The skill SHALL treat Worker deployment and discovery of the live `workers.dev` URL as required
parts of a successful bootstrap. If deployment fails, or if the live URL cannot be determined after
a successful deploy, the skill SHALL stop before syncing Worker runtime secrets or pushing the
GitHub repo.

#### Scenario: Worker deploy fails
- **WHEN** `wrangler deploy` fails during bootstrap
- **THEN** the skill SHALL stop and report the deploy failure
- **AND** it SHALL NOT attempt Worker runtime secret sync or GitHub repo creation

#### Scenario: Worker URL cannot be determined
- **WHEN** deployment returns success but the skill cannot determine the live `workers.dev` URL
- **THEN** the skill SHALL stop with an actionable error instead of printing a successful bootstrap
  summary

