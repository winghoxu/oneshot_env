## MODIFIED Requirements

### Requirement: Secrets stay out of version control
Real secret files and environment-specific secret variants SHALL be git-ignored, and a committed
`.env.example` SHALL document required variables by name with no filled-in values.

#### Scenario: A contributor adds a credential
- **WHEN** a new secret is introduced
- **THEN** its name and purpose are added to `.env.example`
- **AND** the real value is written only to a git-ignored file such as `.env`, `.env.local`,
  `.env.production`, `.dev.vars`, or `.dev.vars.local`

