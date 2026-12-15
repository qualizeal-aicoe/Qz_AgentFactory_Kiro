---
target: build-and-test
plugin: qz-mobile-test
adds:
  produces:
    - qz-mobile-test-plan
    - qz-mobile-test-results
fragments:
  - anchor: after-step:8
    order: 200
  - anchor: after-step:9
    order: 210
---

## fragment: after-step:8

### Step 8m (qz-mobile-test): Mobile end-to-end test plan

When the unit has an Android or iOS app (or changes an API one calls), work with `qz-mobile-test-agent` to write
`qz-mobile-test-plan.md`: the journeys at risk, the scenarios and their tags (`@smoke`, `@regression`, `@android`,
`@ios`), the devices from `mobile/devices/matrix.json`, the acceptance criteria each scenario covers, and the edge
and failure cases (interruptions, device state, data limits, platform differences) with the scenario or manual
check that covers each. If the unit
has no mobile surface, write one line saying so and skip Step 9m.

## fragment: after-step:9

### Step 9m (qz-mobile-test): Run the mobile tests

Run `cd mobile && npm run check`, then the planned scenarios: `npm run test:android -- --tags "<tags>"` (and
`test:ios` on macOS), or `npm run test:farm` when a farm is set up. Write `qz-mobile-test-results.md` from
`npm run results`: totals per platform, flaky scenarios, and one triage line per failure (class, evidence file,
proposed fix, owner). A suspected app bug is reported to the person, never fixed by changing the test. If no device or farm is
available, record the run as **not executed** with the reason; never mark the step complete on a dry run alone.
Append the output of `node .kiro/harness/qz-harness.js value --days 1` so the unit records the effort it saved.
