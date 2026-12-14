---
inclusion: auto
name: test-execution
description: How to run mobile tests (Android/iOS, local or farm, by tag, name or feature), emulator options, and the rules for runs and reporting. Use when asked to run, execute or re-run tests or scenarios.
---
# Test execution
Run every command from `mobile/`.

## Before a run
- Android: the runner starts the AVD named by `AVD_NAME` (visible window). `ANDROID_UDID=<serial>` picks a running
  device; `FRESH_EMULATOR=1` restarts it. Software rendering (`-gpu swiftshader_indirect`) is the default.
- iOS: the runner boots `IOS_DEVICE` (a simulator name). It refuses a device-only build.
- The app build must be in `apps/` (or `APP_DIR` / `ANDROID_APP_PATH` / `IOS_APP_PATH`).
- `@signed-in` scenarios need the account variables exported (see `credentials-and-secrets.md`).

## Commands
- All: `npm run test:android` / `npm run test:ios`
- By tag: `npm run test:android -- --tags "@smoke and not @signed-in"`
- By name (regex): `npm run test:android -- --name "<part of the title>"`. Combine with `|`; escape `[ ] ( ) . * + ? ^ $ { } \ |`.
- One feature: `npm run test:android -- --spec src/features/<name>.feature`
- Farm: `FARM=browserstack npm run test:farm -- --tags "@smoke"`
- No device: `npm run check`
- Each failed scenario is retried once (`cucumberOpts.retry: 1`).

## Rules
- Run only what was asked. To fix one scenario, run only that scenario.
- After a run, report from `reports/results/results.json` and look at the failure screenshot and `.xml` before changing code.
- Before reporting a scenario as fixed, re-run it and confirm it passes.
