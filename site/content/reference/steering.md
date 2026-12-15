# Steering files

Steering files are Markdown files in `.kiro/steering/` that Kiro adds to an agent's context. The front matter at the
top says **when** a file is included:

| `inclusion` | Included when | Use it for |
|---|---|---|
| `always` | Every conversation | Facts every agent needs: the app, the stack, the layout, the secrets rule |
| `fileMatch` | A file matching `fileMatchPattern` is in context | Rules for one kind of file: features, page objects, farm config |
| `auto` | The request matches the file's `description` | Procedures Kiro should find on its own: running, triage |
| `manual` | You type `#name` in chat, or an agent lists it in `resources` | Playbooks you call on purpose: regression, rerun, healing |

The agents also load the files they depend on through `resources: file://.kiro/steering/...` in their front matter,
so a healer always has `locator-healing.md` whatever you type.

## The eighteen files

| File | Inclusion | What it says |
|---|---|---|
| `product.md` | always | **Fill this in.** Your app: name, ids, builds, sign-in, environments, features in scope |
| `tech.md` | always | The stack and pinned versions, the commands, Node 22 notes |
| `structure.md` | always | Where every kind of file lives, and naming rules |
| `credit-discipline.md` | always | Digests not raw output, search before reading, smallest run, one task per chat |
| `credentials-and-secrets.md` | always | `APP_<ROLE>_EMAIL` / `_PASSWORD`, `FARM_USER` / `FARM_KEY`; never a literal in a file |
| `gherkin-and-steps.md` | fileMatch: features, steps, support, data | Declarative scenarios, tags, one step per behaviour, `StepLogger` |
| `page-objects.md` | fileMatch: page objects, helpers, flows | Locator order (accessibility id first), waits, no sleeps, no assertions in pages |
| `device-farms.md` | fileMatch: config, devices, mobile workflows | Where tests run, the matrix, farm rules |
| `test-execution.md` | auto | How to run by platform, tag, name or feature; emulator options; reporting |
| `failure-triage.md` | auto | The failure classes, the evidence to read, the triage table |
| `test-planning.md` | manual | Requirement to risk-based plan to EARS acceptance criteria to a Kiro spec |
| `locator-healing.md` | manual | Evidence first, score candidates out of 7, change only the locator, log the heal |
| `run-regression.md` | manual | Run all `@regression` scenarios and report |
| `rerun-failed-tests.md` | manual | Re-run only what failed last time |
| `open-report.md` | manual | Open the latest Extent-style or Allure report |
| `workflow-gates.md` | auto, and in every agent | The flow, exit criteria per stage, one round of questions, evaluate before expensive steps, checkpoints, the decision log |
| `accessibility-testing.md` | manual | WCAG 2.2 AA scope, the accessibility flow and outputs, the defect-to-guideline map (scaffold) |
| `exploratory-testing.md` | manual | Persona missions (explore, feature, reproduce, improve), the 30-action budget, the report and findings format, every bug becomes a test |

## The file you must edit: product.md

<!-- include: kit/.kiro/steering/product.md -->

## Writing your own

Add a steering file when you find yourself telling the agents the same thing twice. Keep each file to one subject,
short enough to read in two minutes, with the rule first and the reason after.

```markdown
---
inclusion: fileMatch
fileMatchPattern: ["mobile/src/pageobjects/Payment*.ts"]
---
# Payment screens

- The card number field is a secure text field: read its value from the masked label, never the field.
- Use the test cards in `mobile/src/data/TestData.ts` only; never type a real card number.
```

[Lab 7](../learning/exercises.md#lab-7-teach-the-kit) teaches the kit something new the same way, by extending `failure-triage.md`.
