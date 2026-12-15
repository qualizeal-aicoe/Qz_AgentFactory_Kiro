# The eight agents

Each agent has one job, reads only the steering for that job, and may write only where that job lives. Pick it in
Kiro's agent picker (or `/agent` in the CLI). The files themselves are on [The agent files, as shipped](source.md).

| Agent | Job | May write | May run | Hands off to |
|---|---|---|---|---|
| [test-planner](#test-planner) | Story → test plan → spec | `.kiro/specs/**`, `docs/test-plans/**` | nothing | test-author |
| [test-author](#test-author) | Spec → Gherkin, steps, page objects, data | `mobile/src/**` (never `.env`) | `npm run check`, `tsc` | test-reviewer, test-runner |
| [test-reviewer](#test-reviewer) | Review a change against steering | nothing | `git diff/status/log`, `npm run check` | you (merge) |
| [test-runner](#test-runner) | Run and summarise | nothing | `npm run test:*`, `report:*`, `adb`, `simctl`; `git` asks | failure-analyst |
| [failure-analyst](#failure-analyst) | Classify failures with evidence | nothing | re-run failed scenarios | locator-healer, you |
| [locator-healer](#locator-healer) | Fix locators and waits, prove it | page objects, `flows.ts`, heal log | `npm run test:*`, `check` | test-runner |
| [device-farm-engineer](#device-farm-engineer) | Device matrix, farm configs, CI | `mobile/config/**`, `mobile/devices/**`, `.github/workflows/mobile-*.yml` | `check`, device lists | you (secrets, cost) |
| [exploratory-tester](#exploratory-tester) | Explore as a persona, reproduce a bug, follow a feature | `mobile/reports/exploratory/**` | `adb` input, screenshots and page dumps; `simctl` screenshots | test-author (regression candidates), you (defects) |

No agent may commit or push, delete files, or write a real secret (the [hooks](../reference/hooks.md) block it too).

## test-planner

**Use it when** a story, ticket or acceptance criteria arrive and nobody has decided what to test yet.

It restates the goal, derives conditions with named techniques (partitions, boundaries, decision tables, state
transitions, error guessing for interruptions like no network or backgrounding), rates risk, decides Android/iOS and
automate-or-manual per condition, and writes `requirements.md` (EARS), `design.md` and `tasks.md`. Then it **stops**.

**Try:** "Plan tests for this story:" and paste it.

## test-author

**Use it when** a spec is approved, or a small, clear scenario is needed.

Works through `tasks.md` in order: Gherkin first, reusing step phrases; data rows by id; steps that record every check
with `steps.check` and end with `steps.assertAllPassed()`; page objects by the locator policy, verified against a page
source (live through the Appium MCP server, or a saved `FAIL_*.xml`). Lists every locator it could not verify.

**Try:** "Work through `.kiro/specs/sample-sign-in/tasks.md`, task 6."

## test-reviewer

**Use it when** a change is ready for a pull request. Read-only.

Checks Gherkin, steps, page objects and data against the steering, runs `npm run check`, and returns a table of
findings (blocker, should-fix, nit) and a verdict.

**Try:** "Review this branch against main."

## test-runner

**Use it when** you want something run and summarised: a tag, a name, a feature, a suite, locally or on a farm.

Checks the build and the account variables (without printing them), runs in the background, reads
`reports/results/results.json`, and reports totals, flaky scenarios and each failure's first failed step.

**Try:** "Run @smoke on iOS." or "#rerun-failed-tests".

## failure-analyst

**Use it when** a run is red. It cannot write files.

Reads results, screenshots and page sources, starts from the first failed step, classifies each failure (locator,
timing, navigation/state, test data, suspected app bug, environment, flaky), groups shared causes, and says who fixes
each. For a suspected app bug it drafts the defect with expected and actual values.

**Try:** "Triage the last run."

## locator-healer

**Use it when** the triage says *locator changed*, *timing* or *flaky*.

Reads the failing page source, scores candidate locators (unique match, stable attribute, both platforms, no index),
changes only the locator or adds an explicit wait, logs each heal in `mobile/reports/heal-log.md`, runs the checks and
re-runs the affected scenarios. It cannot touch features, data, assertions or configs. Replaces the `maintainer`
agent teams may already have.

**Try:** "Heal the locator failures from the triage."

## device-farm-engineer

**Use it when** you add devices, a cloud farm, or CI.

Keeps `mobile/devices/matrix.json`, generates farm configs from the shared config, and writes CI workflows that run
`@smoke` on pull requests and `@regression` nightly. Credentials only as `process.env.X` and CI secrets. It does not
start paid farm sessions; you run the first one.

**Try:** "Set up LambdaTest with the smoke tier and a nightly regression workflow."

## exploratory-tester

**Use it when** a build is ready for a human look and you want what no scripted scenario checks: a confusing screen,
text cut off at a large font size, a mirrored layout in Arabic, a button the screen reader cannot name.

It plays one persona from `mobile/devices/personas.json` (locale, text size, theme, goal) on one device with the app
already open, takes a screenshot after every action, stops at about 30 actions, and writes `report.md` and
`findings.json` to `mobile/reports/exploratory/<persona>/`. Missions: **explore** (default), **feature** (one feature
end to end), **reproduce** (a bug report: yes, no or unclear), **improve** (UX suggestions). It cannot clear app data,
reinstall, touch test code or use git. Each confirmed major or blocker finding goes to test-author as a regression
candidate. See [Explore with personas](../workflows/exploratory.md).

**Try:** "Persona omar, mission explore." or "Persona asha, mission reproduce `docs/bugs/1234.md`."

## Accessibility scaffolds

Three agents give accessibility testing the same flow and gates as functional testing. They are scaffolds: the
structure, outputs, permissions and gates are fixed; the accessibility practice extends their checklists and the
defect-to-guideline map in `accessibility-testing.md`.

| Agent | Job | Writes |
|---|---|---|
| a11y-requirement-analyzer | Story or design → testable WCAG 2.2 AA requirements, with ids | `docs/accessibility/<feature>/requirements.md` |
| a11y-scenario-generator | Approved requirements → `@a11y` Gherkin drafts and TalkBack / VoiceOver checks | `mobile/src/features/a11y/**`, `docs/accessibility/**` |
| wcag-mapper | Defect or `npm run a11y` finding → WCAG criterion, plain explanation, severity, fix | `docs/accessibility/<feature>/defects.md` |

None of them can run commands; a person approves the requirements and raises the defects.

## The AI-DLC agent (qz-mobile-test-agent)

The plugin in `kit/aidlc-plugin/qz-mobile-test/` brings one more agent, used only inside AWS AI-DLC. It is a generic
mobile QA agent: it does what the agents above do, as steps of AI-DLC's Build and Test stage, and adds proven mobile
benchmarks from earlier engagements (edge-case coverage, device matrix, evidence rules). It does not change your stack
or your tests; it widens what gets checked. Outside AI-DLC, use the agents above.
