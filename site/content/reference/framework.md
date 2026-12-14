# The starter framework

`kit/mobile/` is a small, working Appium 2 + WebdriverIO 8 + Cucumber + TypeScript project with one feature (sign-in)
written the way the agents write tests. Copy it as the start of a new suite, or read it for the patterns and keep
your own framework.

## Layout

```text
mobile/
├── apps/                    builds go here (gitignored): App.apk, App-sim.app
├── config/
│   ├── wdio.shared.conf.ts  timeouts, retries, Cucumber options, reporters, results.json hooks
│   ├── wdio.android.conf.ts local emulator, UiAutomator2
│   ├── wdio.ios.conf.ts     local simulator, XCUITest
│   └── wdio.farm.conf.ts    BrowserStack / Sauce Labs / LambdaTest, from devices/matrix.json
├── devices/matrix.json      farm devices, smoke and regression tiers
├── scripts/                 runners (start emulator + Appium + WDIO), results summary, lint, report
├── src/
│   ├── features/            Gherkin, one file per feature, tagged
│   ├── steps/               step definitions, thin: call flows and page objects, record checks
│   ├── support/             flows.ts (multi-screen journeys), scenarioContext.ts
│   ├── pageobjects/         one class per screen, extends BasePage
│   ├── helpers/             app reset/launch/network, credentials, evidence
│   ├── data/TestData.ts     named test data sets, no secrets
│   └── reporter/            StepLogger, ResultsWriter, HtmlReport
├── reports/                 run output (gitignored): results/, extent/, allure-results/
└── screenshots/             FAIL_ and STEPFAIL_ evidence (gitignored)
```

## Commands

| Command | Does |
|---|---|
| `npm run check` | Type check, then Cucumber dry run (every step defined once). Needs no device |
| `npm run test:android -- --tags @smoke` | Starts the emulator if needed, Appium, then the run; opens the report |
| `npm run test:ios -- --name "Sign-in"` | Same on the iOS simulator (macOS) |
| `npm run test:farm` | Runs on the farm in `FARM`, tier `FARM_TIER` |
| `npm run results` | Prints the last run: totals, failures, flaky scenarios |
| `npm run report:extent` / `report:allure` | Opens the HTML report |
| `npm run lint:sleeps` | Finds fixed sleeps in page objects, steps and support |
| `npm run a11y -- <page-source.xml>` | Flags controls with no accessible name and touch targets under 48 dp / 44 pt in a saved page source |
| `npm run clean` | Deletes `reports/` and `screenshots/` |

`--tags` takes a Cucumber tag expression, `--name` a regular expression on the scenario name. `@manual` is always
excluded, and the other platform's tag (`@ios` on Android, `@android` on iOS) too.

## Settings

Set these in your shell, in `mobile/.env` (gitignored, read by the runners; a shell value wins), or as CI secrets.

| Variable | Used by | Example |
|---|---|---|
| `APP_PACKAGE`, `APP_ACTIVITY` | Android | `com.example.app`, `com.example.app.MainActivity` |
| `APP_BUNDLE_ID` | iOS | `com.example.app` |
| `ANDROID_APP_PATH`, `IOS_APP_PATH` | Local runs | Defaults: `apps/App.apk`, `apps/App-sim.app` |
| `AVD_NAME`, `ANDROID_UDID` | Android | `Pixel_8_API_34`; pin a serial when several devices are connected |
| `FRESH_EMULATOR`, `EMULATOR_GPU` | Android | `1` to wipe; `host` for a hardware GPU (default `swiftshader_indirect`) |
| `IOS_DEVICE`, `IOS_VERSION`, `IOS_HEADLESS` | iOS | `iPhone 15`, `17.5`, `0` to show the simulator |
| `APP_<ROLE>_EMAIL`, `APP_<ROLE>_PASSWORD` | Sign-in | `APP_USER_EMAIL`; `APP_ADMIN_EMAIL` for role `admin` |
| `FARM`, `FARM_TIER`, `FARM_PARALLEL` | Farm | `browserstack`, `regression`, `2` |
| `FARM_USER`, `FARM_KEY`, `FARM_APP_ID` | Farm | Secrets only |
| `MASK_SCREENSHOTS` | Evidence | `1` on screens with personal data: no screenshot, only the page source with input values masked |
| `NO_OPEN` | Runners | `1` to not open the report after a run |

## Patterns the agents follow

**Steps record every check, then fail once.** A scenario lists everything that was wrong, not only the first thing:

```typescript
Then('the home screen is shown', async () => {
    const { steps } = scenario();
    await steps.check('Home greeting is shown', () => home.isGreetingDisplayed());
    await steps.check('Greeting names the user', async () => (await home.greetingText()).includes('Hello'));
    steps.assertAllPassed();
});
```

A failed check takes a `STEPFAIL_` screenshot on the spot; a failed scenario adds a `FAIL_` screenshot and the page
source (`FAIL_*.xml`), which is what the failure-analyst and locator-healer read.

**Page objects own locators and waits; steps own assertions.** `BasePage` gives `byA11y`, `byId`, `byText`, `waitForDisplayed`,
`waitForReady`, `tap`, `typeText` and `scrollTo`; prefer accessibility ids, which are the same on both platforms.

**No fixed sleeps.** Wait for the element that proves the screen is ready. The `no-fixed-sleeps-on-save` hook and CI
both check.

**Test data by name.** Scenarios say `I use test data "wrong-password"`; the data lives in `src/data/TestData.ts`,
and real passwords come from `credentialsFor(role)`, which reads the environment.

**Results in one file.** Every run writes `reports/results/results.json` (scenarios, attempts, checks, evidence),
then the Extent-style HTML report and Allure results from it. Retries are recorded, so a pass on attempt 2 shows as
flaky.

## The sample feature

<!-- include: kit/mobile/src/features/sign-in.feature -->

## Versions

WebdriverIO and `@wdio/cucumber-framework` are pinned to 8.29.1 with `@cucumber/cucumber` 9.5.1: newer Cucumber
releases break that framework adapter. Upgrade them together, on a branch, and run `npm run check` and a smoke run
before merging. On Node 22, the runners add `--no-experimental-require-module` so `ts-node` keeps loading the configs.
