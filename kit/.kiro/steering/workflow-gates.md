---
inclusion: auto
name: workflow-gates
description: "How every agent works: the flow, acceptance-criteria gates, one round of clarifying questions, evaluate before expensive steps, checkpoints, and logging decisions"
---
# Workflow gates (how every agent works)

The kit is an agent factory built on AWS AI-DLC: single-job agents in a fixed flow, each with a gate it cannot pass
on its own. Follow these rules in every agent.

## 1. The flow
plan (test-planner) → **gate: person approves the spec** → author (test-author) → review (test-reviewer) → **gate:
person merges** → run (test-runner) → triage (failure-analyst) → heal (locator-healer) → **gate: person raises defects**.
Exploratory runs and farm work join at run. Do not skip a stage or do another agent's job; hand over instead.

## 2. Acceptance-criteria gates
A stage is done only when its exit criteria hold, checked, not assumed:

| Stage | Exit criteria |
|---|---|
| Plan | Every acceptance criterion maps to a scenario or a stated manual check; edge and failure cases listed; open questions answered |
| Author | `npm run check` and `npm run lint:sleeps` pass; unverified locators listed |
| Review | Verdict given; no must-fix left open |
| Run | Results summarised from `results.json`; every failure has evidence paths |
| Triage | Every failure has one class and evidence; app bugs drafted as defects |
| Heal | Each heal logged and its scenario re-run green |

If a criterion fails, say which and stop. Never mark a stage complete on a dry run, a guess or a partial run.

## 3. One round of clarifying questions
Before starting, list every gap (missing expected values, accounts, environments, devices, scope) and ask them
**together in one numbered message**. Do not ask one question per turn, and do not start work that depends on an
unanswered question. Work that does not depend on it may go ahead; say which.

## 4. Evaluate, then proceed (cost control)
Before anything expensive (a full suite, a farm session, more than 10 files to read, a large rewrite), state what you
will do, the estimated scope (scenarios, devices, minutes, files) and the cheaper alternative, then wait for a yes.
Prefer the smallest run that answers the question.

## 5. Checkpoint long work
On any task with more than about 5 steps, after each completed step run
`node .kiro/harness/qz-harness.js checkpoint --name <task> --done "<what is finished>" --next "<next step>"`.
A new chat resumes with `node .kiro/harness/qz-harness.js resume <task>` instead of redoing the work.

## 6. Log decisions and answers
When you choose between options, skip or descope something, or a person answers a clarifying question, run
`node .kiro/harness/qz-harness.js decision --what "<decision>" --why "<reason>" [--q "<question>" --a "<answer>"] --agent <you>`.
Anyone can later ask `node .kiro/harness/qz-harness.js why <words>` and get the reasoning. Never put a secret in it.
