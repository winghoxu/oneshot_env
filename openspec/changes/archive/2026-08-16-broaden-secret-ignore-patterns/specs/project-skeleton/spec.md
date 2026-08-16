## MODIFIED Requirements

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

