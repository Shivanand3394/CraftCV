# CraftCV Architecture

## Project purpose
CraftCV is an Application Process Optimiser that combines:
- Resume builder like EnhanceCV/Kickresume
- Application tracker
- Job intake from Gmail and manual URL
- AI job detail extraction
- AI scoring of jobs
- Resume tailoring based on user profile + job profile
- ATS score and Job Match %

## Core product modules
1. Resume Builder
2. Application Tracker
3. Job Intake
4. Scoring Engine
5. Tailoring Engine

---

## High-level system shape
The application is a web app with:
- frontend UI
- backend/API
- shared contracts/schema
- persistence layer
- AI service layer

All changes should be understood in terms of which layer they affect.

---

## Layer 1: Frontend
Responsible for:
- resume editor UI
- application tracker UI
- job import UI
- score/tailoring views
- form state
- loading/error states
- preview and export flows

Typical concerns:
- state reset bugs
- stale data after save
- incorrect hydration of fetched data
- preview mismatch
- bad request payloads
- rendering inconsistencies

Likely frontend areas:
- resume editor page/components
- resume hooks
- form mapping utilities
- application tracker pages
- job import pages
- preview/template components

---

## Layer 2: Backend / API
Responsible for:
- CRUD routes
- validation
- data transformation
- AI request orchestration
- persistence calls
- extraction/scoring/tailoring endpoints

Typical concerns:
- request/response shape mismatch
- contentJson mapping errors
- partial updates wiping fields
- invalid defaults
- endpoint contract drift
- unhandled null/undefined cases

Likely backend areas:
- resume create/get/update routes
- application CRUD routes
- job intake/extraction routes
- scoring routes
- tailoring routes
- storage/service layer

---

## Layer 3: Shared contracts / schema
Responsible for:
- request/response contracts
- shared types
- resume structure definitions
- application/job entity shapes
- validation models

Typical concerns:
- frontend expects one shape, backend returns another
- schema changed but mapping not updated
- optional vs required field mismatch
- nested content shape drift

This layer is high-risk because small mismatches can create major bugs.

---

## Layer 4: Persistence layer
Responsible for:
- database reads/writes
- serialization/deserialization
- storing resume content
- storing applications/jobs/scores
- loading existing records consistently

Typical concerns:
- update logic overwriting nested fields
- stale records returned after save
- partial persistence of contentJson
- field defaulting that wipes user-entered values

---

## Layer 5: AI service layer
Responsible for:
- job extraction from URL/email/text
- ATS score / Job Match %
- tailoring suggestions
- rewrite logic
- keyword gap analysis

Typical concerns:
- inconsistent output shape
- prompt drift
- missing validation after AI output
- AI output not normalized before saving
- confidence not tracked

Important rule:
AI should help with extraction, scoring, rewriting, and recommendations.
AI should not be trusted for core state management without validation.

---

## Main data flows

### Resume Builder flow
User edits resume
-> frontend form state updates
-> save/update request sent
-> backend validates and maps payload
-> persistence layer stores content
-> get request rehydrates saved content
-> frontend loads existing content into editor and preview

Failure points:
- frontend reset overwrites fetched data
- backend update stores incomplete nested object
- shared contract mismatch
- stale fetch after save

### Application Tracker flow
User creates/updates application
-> frontend sends structured application payload
-> backend validates and persists
-> tracker UI reloads latest status/metadata

Failure points:
- status transitions not normalized
- missing linked entities
- inconsistent dates/notes fields

### Manual Job URL intake flow
User submits job URL
-> backend fetches/parses source content
-> AI extraction produces structured job details
-> normalized job record saved
-> UI displays parsed result and confidence

Failure points:
- URL fetch/parsing failure
- extraction output shape mismatch
- missing normalization
- duplicate jobs not detected

### Gmail job intake flow
System reads emails/job alerts
-> extracts potential jobs
-> normalizes and deduplicates
-> stores job records
-> links source and confidence

Failure points:
- parser inconsistency
- duplicate jobs
- noisy extraction
- missing field validation

### Scoring flow
User profile + resume + job
-> backend prepares scoring input
-> AI/deterministic logic computes ATS score and Job Match %
-> explanation and keyword gap returned
-> UI displays score and recommendations

Failure points:
- score not explainable
- inconsistent scoring inputs
- missing resume/job normalization
- frontend assumes unavailable fields

### Tailoring flow
Base resume + user profile + job details
-> backend prepares tailoring request
-> AI generates targeted suggestions or tailored content
-> result is validated
-> user previews and optionally saves tailored variant

Failure points:
- AI output shape mismatch
- overwriting base resume accidentally
- no distinction between suggestion and applied change

---

## Current development priority
1. Resume Builder stability
2. Application Tracker core stability
3. Manual job URL intake
4. Scoring engine
5. Tailoring engine
6. Gmail polling later

---

## Reliability rules for implementation
1. One scoped task at a time
2. Always identify the affected layer first:
   - frontend
   - backend
   - shared contracts/schema
   - persistence
   - AI layer
3. Prefer minimal fixes over rewrites
4. Validate all AI output before saving
5. Do not combine schema changes with unrelated UI fixes unless necessary
6. Every task must have acceptance criteria and validation steps
7. Use branch-per-task workflow

---

## Current active stability concern
Resume editor persistence and save/reload stability.

Primary suspected layers:
- frontend hydration/reset logic
- backend update mapping
- shared contract mismatch
- persistence of nested resume content
