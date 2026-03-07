# CraftCV Repo Map

## Purpose
This file tells AI and developers where key logic lives in the CraftCV repo.
Update this file whenever important folders, files, or responsibilities move.

---

## Root-level guidance
Use this repo as the single source of truth.
Before changing code, identify which layer is involved:
- frontend
- backend
- shared contracts/schema
- persistence
- AI layer

Read these files first:
- PROJECT_OPERATING_RULES.md
- project-control/MASTER_CONTEXT.md
- project-control/ACTIVE_TASK.md
- project-control/ARCHITECTURE.md
- project-control/HANDOFF_PROMPT.md

---

## Expected key areas

### Frontend
Likely location:
- client/
Purpose:
- UI
- pages
- components
- hooks
- resume editor
- tracker UI
- job intake UI
- preview/export views

Common places to inspect:
- client/src/pages/
- client/src/components/
- client/src/hooks/
- client/src/lib/

Questions this area answers:
- Where is form state managed?
- Where is resume editor hydration happening?
- Where are save/update calls triggered?
- Where is preview rendering done?

---

### Backend
Likely location:
- server/
Purpose:
- API routes
- validation
- storage/service logic
- AI orchestration
- job extraction endpoints
- scoring/tailoring endpoints

Common places to inspect:
- server/routes.*
- server/storage.*
- server/db.*
- server/services/
- server/lib/

Questions this area answers:
- How are resume create/get/update requests handled?
- Where does mapping from request to stored object happen?
- Where are AI calls made?
- Where are ingestion/scoring flows triggered?

---

### Shared contracts / schema
Likely location:
- shared/
Purpose:
- request/response types
- validation schemas
- shared route contracts
- entity shapes

Common places to inspect:
- shared/schema.*
- shared/routes.*
- shared/types.*

Questions this area answers:
- What payload shape does frontend send?
- What response shape does backend return?
- Are nested resume fields defined consistently?

---

### Persistence layer
Likely locations:
- server/db.*
- server/storage.*
- shared/schema.*
Purpose:
- database access
- serialization/deserialization
- entity persistence
- updates and reads

Questions this area answers:
- Is nested content being overwritten?
- Are partial updates wiping fields?
- Is fetched data stale or incomplete?

---

### AI layer
Likely locations:
- server/routes.*
- server/services/
- server/lib/
- prompts/config files if present
Purpose:
- job extraction
- ATS scoring
- job match %
- tailoring
- keyword gap analysis

Questions this area answers:
- Where are prompts defined?
- What model/provider is used?
- Is AI output validated before save?

---

## Current active task
See:
- project-control/ACTIVE_TASK.md

For the current active task, likely investigation areas are:
- frontend resume editor page
- frontend resume hooks
- backend resume update route
- shared resume contract/schema
- persistence for nested resume content

---

## How AI should use this file
1. Identify the affected layer.
2. Inspect only the most relevant directories/files first.
3. Avoid broad repo-wide guesses.
4. Prefer minimal, scoped changes.
5. Report exact files changed and why.

---

## To be updated manually
Replace this starter map with the actual important file paths from the repo after inspection.
Recommended final sections:
- actual resume editor files
- actual resume API files
- actual schema files
- actual tracker files
- actual job ingestion files
- actual scoring/tailoring files
