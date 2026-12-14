---
inclusion: always
---
# Tech stack and commands

Work from `mobile/`.

## Stack
- Appium 2 (`uiautomator2` for Android, `xcuitest` for iOS), WebdriverIO 8, TypeScript (strict, CommonJS).
- **Cucumber** via `@wdio/cucumber-framework` and `@cucumber/cucumber`, pinned together in `package.json`. Upgrade them as a pair.
- Reports: Extent-style HTML (`npm run report:extent`) and Allure (`npm run report:allure`, the Allure CLI needs Java 11+).
- Node 20 or 22 (LTS).

## Commands
```bash
npm run test:android                       # all features (starts emulator + Appium)
npm run test:ios
npm run test:android -- --tags "@smoke"    # any Cucumber tag expression
npm run test:android -- --name "login"     # regex on the scenario name
npm run test:android -- --spec src/features/login.feature
npm run test:farm -- --tags "@smoke"       # on the device farm (see device-farms.md)
npm run check                              # type check + Cucumber dry run, no device needed
npm run report:extent | report:allure
npm run clean                              # wipe reports and screenshots
```

Do not run test commands as blocking foreground commands in a chat session. Start them as background processes or
ask the user to run them.

## Outputs
- `reports/results/results.json` (one record per scenario), `reports/results/steps/*.json` (validations per scenario),
  `reports/results/run-meta.json` (device, OS, app version)
- `reports/allure-results/`, `reports/extent/report.html`
- `screenshots/` (`FAIL_<scenario>_<time>.png` + `.xml` page source, `STEPFAIL_<scenario>_<n>_<time>.png`)
- Appium server logs print to the terminal with the prefix `[Appium]`.

## Environment variables
`APP_DIR`, `ANDROID_APP_PATH`, `IOS_APP_PATH`, `AVD_NAME`, `ANDROID_UDID`, `IOS_DEVICE`, `FRESH_EMULATOR=1`,
`EMULATOR_GPU`, `CUCUMBER_TAGS`, `CUCUMBER_NAME`, `FARM`, `FARM_USER`, `FARM_KEY`, `FARM_APP_ID`, plus the account
variables in `credentials-and-secrets.md`.

## Working rules
- **Never edit an expected value, text or assertion to make a failing test pass.** If the app differs from the
  expectation, report it as a suspected app bug and let the test fail. Never skip or delete a failing scenario.
- Do not commit unless the user asks. The user chooses which files go into each commit.
- Do not add features, scenarios or refactors that were not requested.
- Scenarios must be independent and re-runnable, in any order.
