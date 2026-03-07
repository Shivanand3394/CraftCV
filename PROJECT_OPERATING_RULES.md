# CraftCV Operating Rules

## Source of truth
This repository (CraftCV) is the single source of truth for the project.

## Product
CraftCV is an Application Process Optimiser with:
- Resume builder like EnhanceCV/Kickresume
- Application tracker
- Job intake from Gmail and manual URL
- AI job detail extraction
- AI scoring of jobs
- Resume tailoring based on user profile + job profile
- ATS scoring and Job Match %

## Workflow rules
1. No direct edits to main.
2. Every task gets its own branch.
3. One active implementation task at a time.
4. Every task must have:
   - problem
   - expected outcome
   - likely files affected
   - acceptance criteria
   - test steps
5. AI should be used in one mode at a time:
   - planner
   - coder
   - debugger
   - reviewer
6. Prefer minimal, scoped fixes over broad rewrites.
7. Bugs must be logged with reproduction steps and observed result before attempting fixes.
8. Schema, auth, deployment, and env changes require extra caution.
9. Do not let AI drift into unrelated improvements.
10. Every completed task should leave behind a short record of what changed and why.
