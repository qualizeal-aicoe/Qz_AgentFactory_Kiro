# Run, triage, heal

<div class="flow"><span>test-runner</span><em>→</em><span>triage-after-run hook</span><em>→</em><span>failure-analyst</span><em>→</em><span>locator-healer</span><em>→</em><span>re-run</span><em>→</em><span class="gate">you: defects and data</span></div>

## Run

```text
Run @regression on Android.
```

The runner starts in the background and, when the run ends, the `triage-after-run` hook prints a one-line summary per
failure into the agent's context. The runner then reports totals, flaky scenarios and first failed steps.

## Triage

```text
Triage the last run.
```

The analyst reads `reports/results/results.json`, the `STEPFAIL_` and `FAIL_` screenshots and the `FAIL_*.xml` page
sources, and returns one entry per failure:

| Field | Example |
|---|---|
| Scenario | Sign-in is refused for wrong credentials [wrong-password] |
| First failed step | Sign-in error is shown |
| Class | Locator changed |
| Evidence | `screenshots/FAIL_Sign-in_is_refused..._2026-12-14.png`, error "element ('~sign-in-error') still not displayed" |
| Proposed fix | `SignInPage.errorMessage`: `~sign-in-error` → `~login-error-text` (seen in the page source) |
| Who | locator-healer |

## Heal

```text
Heal the locator and timing failures from that triage.
```

The healer follows `locator-healing.md`: evidence first, candidates scored out of 7, only the locator changed, an entry
in `mobile/reports/heal-log.md`, `npm run check`, then a re-run of just the affected scenarios.

## What the agents will not do

| Class | Who decides | Why |
|---|---|---|
| Suspected app bug | You raise the defect | Changing the expected value would hide the bug |
| Test data | You approve the change | The data must be checked against the live app first |
| Navigation / state | You approve the flow change | It changes what the scenario tests |
| Environment | You, or the device-farm-engineer | Test code is not the problem |

## Flaky is a bug too

A scenario that passed on attempt 2 is reported as flaky, not passed. Ask the analyst to find the race (usually a
missing wait on the element that proves the screen is ready), and the healer to add the wait.
