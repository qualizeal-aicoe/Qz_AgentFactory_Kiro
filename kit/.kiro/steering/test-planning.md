---
inclusion: manual
description: "How to turn a requirement into a risk-based mobile test plan and a Kiro spec"
---
# Test planning

## Inputs
A user story or ticket with acceptance criteria, designs or screenshots if any, and the supported platforms.

## Steps
1. **Understand.** One-sentence goal, actors, preconditions, out of scope. List questions instead of guessing.
2. **Conditions.** For each acceptance criterion, derive conditions with a named technique:
   equivalence partitions and boundary values for inputs, decision tables for rules, state transitions for flows,
   error guessing for interruptions (no network, backgrounding, rotation, permission denied, low storage, OS dark mode,
   large font / accessibility scaling).
3. **Risk.** Rate each condition high / medium / low by impact × likelihood. High risk is automated first.
4. **Mobile-specific coverage.** Decide per condition: Android, iOS or both; phone and tablet; which OS versions
   (from `mobile/devices/matrix.json`).
5. **Automate or not.** Automate stable, repeatable, high-value paths. Keep one-off visual or exploratory checks manual
   and tag them `@manual` in the feature for traceability.
6. **Write the spec** in `.kiro/specs/<feature>/` from the templates in `.kiro/specs/_template/`.

## Requirements format (EARS)
`WHEN <trigger> THE app SHALL <response>` · `WHILE <state> ...` · `IF <unwanted condition> THEN ...`.
Each requirement keeps the ticket id and maps to at least one scenario in `tasks.md`.

## Done when
Every acceptance criterion maps to at least one condition; every high-risk condition has an automated scenario on each
platform it applies to; open questions are listed for the product owner.
