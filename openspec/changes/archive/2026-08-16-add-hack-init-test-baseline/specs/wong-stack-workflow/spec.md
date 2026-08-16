## MODIFIED Requirements

### Requirement: Merges are gated by CI when present, else by review
A default test workflow (`.github/workflows/test.yml`) SHALL run the repo's own `npm test`,
reporting green with an explanation where no suite exists. Where a behavior-bearing template
script exists, the repo SHOULD provide a real `npm test` script that exercises its pure logic
without external credentials, so CI can catch regressions before provisioning commands run.

#### Scenario: Template behavior has local coverage
- **WHEN** a repo contains behavior-bearing bootstrap scripts
- **THEN** `npm test` SHOULD run local tests for script logic that can be exercised without
  creating external resources
- **AND** CI SHALL run that suite through the default test workflow

