# Active Task

## Title
Fix resume editor persistence and save/reload stability

## Module
Resume Builder

## Problem
Resume data is not reliably persisting through edit, save, reopen, and refresh flows.

## Expected Outcome
A resume retains all edited content after save, refresh, and reopening from the list page.

## Likely Files Affected
- client resume editor page
- client hooks for resume fetching/updating
- shared API contracts
- server update route / storage mapping

## Constraints
- minimal fix first
- no broad refactor unless root cause requires it

## Acceptance Criteria
- title persists
- all edited sections persist
- reopening a saved resume shows latest content
- refreshing the page preserves saved content
- no blank reset after returning from edit view

## Test Steps
1. create resume
2. edit multiple fields
3. save
4. return to list
5. reopen
6. refresh browser
7. verify fields remain intact

## Definition of Done
Persistence works reliably through the basic resume lifecycle.
