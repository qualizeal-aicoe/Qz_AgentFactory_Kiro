---
inclusion: auto
name: failure-triage
description: How to analyse failed mobile test runs. Use when the user asks why a scenario failed, to triage or analyse failures, or to review reports, screenshots, page sources or Appium logs.
---
# Failure triage

## 1. Gather evidence (read, do not guess)
All paths are under `mobile/`. Reports are overwritten each run: read them before starting a new run.

| Evidence | Path |
|---|---|
| Per-scenario results (`status`, `attempts`, `error`, `steps[]`, `screenshot`) | `reports/results/results.json` |
| Validations per scenario | `reports/results/steps/<scenario>.json` |
| Device, OS and app version | `reports/results/run-meta.json` |
| Screen when a check failed / at the end | `screenshots/STEPFAIL_*.png` / `screenshots/FAIL_*.png` |
| Page source of the failing screen | `screenshots/FAIL_*.xml` |
| WebDriver detail | `reports/allure-results/*.json` |
| Appium server log | terminal output, lines prefixed `[Appium]` |

Start from the **first** failed step. Later failures are usually consequences of it.

## 2. Classify each failure
| Class | Evidence | Typical fix | Who fixes |
|---|---|---|---|
| **Locator changed** | "element not found" and the screenshot shows the right screen with the element present or renamed | Update the locator | locator-healer |
| **Timing** | Screenshot shows a spinner, loading state or the previous screen | Explicit wait on the ready element | locator-healer |
| **Navigation / state** | Unexpected screen: sign-in, permission dialog, OS prompt, keyboard open, onboarding | Handle the interruption in the flow, or fix the starting state | person approves |
| **Test data** | Empty results, option missing, wrong expected text | Fix the row in `TestData.ts`, after checking the live app | person approves |
| **App bug (suspected)** | Stable, clear screen; the app's value differs from the expected one | Do **not** change the assertion. Raise a defect with evidence | person |
| **Environment** | Appium or session errors, emulator offline, blank web pages, no network, missing variables, farm quota | Fix the environment, not the test | person / device-farm-engineer |
| **Test bug** | The test expects something the requirement does not say, or its data is stale | Ask a person; fix the test only with their approval | person approves |
| **Flaky** | Passed on retry (`attempts` is 2) | Find the race (usually a missing wait) | locator-healer |

## 3. Known failure modes (keep adding yours)
- **Blank or black web pages** in an emulator while the URL shows: GPU rendering. Start the emulator with
  `-gpu swiftshader_indirect` (the runner's default). Environment.
- **A second emulator** started by Appium's `avd` capability has unreliable networking. Pin `ANDROID_UDID`.
- **Identity providers skip screens** they remember (email, MFA method, trusted device). The sign-in flow must act on the
  detected screen; a failure there usually means a new or changed screen. Read the `FAIL_*.xml`.
- **Cookie banners and browser promos** cover web content. Dismiss them in the page object with a guarded `ifShown()` method.
- **Allure worker crash `currentTest.endTest is not a function`**: keep `disableWebdriverStepsReporting: true`.
- **Device `.ipa` on a simulator** fails fast in the `run-ios.js` pre-flight. Build problem, not a test problem.
- **Failure at the very start of a scenario** after a `@signed-in` one may come from the `After` reset.
- **Node 22+ and Cucumber `ERR_REQUIRE_ESM`**: the runner sets `--no-experimental-require-module`.

## 4. Report format
For each failed scenario: title, first failed step, class, evidence (screenshot name, error text, log line), proposed fix,
who fixes it. Group repeated failures with the same cause. End with a one-line verdict for the run.

## 5. Fixing rules
- Confirm a fix by re-running only the failed scenarios (`--name`). A pass on the automatic retry still counts as flaky.
- Agents apply fixes only for **Locator changed**, **Timing** and **Flaky**, only in page objects or flows.
- For every other class, propose the change and wait for the user.
- Never edit expected values or assertions to turn a run green. Never skip or delete a failing scenario.
