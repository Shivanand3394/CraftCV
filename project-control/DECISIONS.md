# CraftCV Decisions Log

## Decision
CraftCV repo is the single source of truth.

## Why
To reduce context loss, tool switching, AI drift, and debugging loops.

## Consequence
All planning, implementation, debugging, and review should map back to this repo and its project-control files.

---

## Decision
Development will follow a controlled AI workflow.

## Why
Unstructured conversational debugging has caused repeated loops and incomplete work.

## Consequence
AI must be used in one mode at a time:
- planner
- coder
- debugger
- reviewer
