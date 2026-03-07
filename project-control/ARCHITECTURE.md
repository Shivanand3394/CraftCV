# CraftCV Architecture

## System Overview
CraftCV is an Application Process Optimiser web application.

Core features:
- Resume builder (EnhanceCV/Kickresume style)
- Application tracker
- Job ingestion from Gmail and manual URLs
- AI job extraction
- AI scoring (ATS score / Job Match %)
- Resume tailoring using job + profile

---

# System Layers

## 1 Frontend
Responsible for UI and editing flows.

Examples:
- Resume editor
- Resume preview
- Application tracker UI
- Job import UI

Typical bugs:
- state reset
- stale data after save
- preview mismatch
- incorrect payloads

---

## 2 Backend API
Responsible for:

- CRUD operations
- validation
- AI orchestration
- job ingestion
- scoring requests
- resume persistence

Typical bugs:

- incorrect update mapping
- response shape mismatch
- partial updates wiping fields

---

## 3 Shared Contracts
Defines:

- request shapes
- response shapes
- resume schema
- job schema
- application schema

High risk area for mismatches.

---

## 4 Persistence Layer
Responsible for saving and retrieving:

- resumes
- applications
- jobs
- scores

Typical bugs:

- nested objects overwritten
- stale reads
- incomplete updates

---

## 5 AI Layer

Responsible for:

- job extraction
- ATS scoring
- job match %
- tailoring suggestions
- keyword gap analysis

AI output must always be validated before saving.

---

# Main Data Flows

## Resume Editing

User edits resume  
? frontend state updates  
? save request sent  
? backend validates and stores  
? resume fetched again  
? frontend rehydrates state

Failure points:
- frontend reset logic
- backend update mapping
- schema mismatch

---

## Application Tracking

User adds application  
? frontend sends payload  
? backend validates  
? DB persists  
? tracker UI reloads

---

## Job Intake

User submits job URL  
? backend fetches content  
? AI extracts structured job data  
? normalized job stored

---

## Scoring

Resume + Job  
? scoring engine  
? ATS score and Job Match %

---

## Tailoring

Base resume + job  
? AI suggestions  
? user reviews changes

---

# Current Development Priority

1 Resume Builder stability  
2 Application Tracker stability  
3 Manual job URL intake  
4 Job scoring engine  
5 Resume tailoring  
6 Gmail ingestion later

---

# Reliability Rule

Every task must first identify which layer is involved:

- frontend
- backend
- shared schema
- persistence
- AI layer

Prefer minimal fixes over rewrites.
