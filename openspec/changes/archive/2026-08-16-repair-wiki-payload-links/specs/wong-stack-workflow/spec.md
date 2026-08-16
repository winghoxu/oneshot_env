## MODIFIED Requirements

### Requirement: Reusable process is consolidated into the wiki
Reusable processes SHALL be captured in the `wiki/` progressive-disclosure tree via `/dream`,
which reads committed `notes/` rather than the conversation and so runs from any machine. Local
wiki and payload links SHOULD resolve in the repo that installed them; optional pack references
SHOULD be guarded or omitted when the pack was declined.

#### Scenario: Optional pack docs are absent
- **WHEN** a repo declines an optional WongStack pack
- **THEN** the wiki and installed skill docs SHALL NOT send readers through unguarded broken local
  links to that absent pack
- **AND** any remaining pack-only references SHALL be clearly marked as conditional or point to an
  available source

