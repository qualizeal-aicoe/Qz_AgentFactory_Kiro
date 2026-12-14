---
inclusion: fileMatch
fileMatchPattern: ["mobile/config/**", "mobile/devices/**", ".github/workflows/mobile-*.yml"]
---
# Devices and cloud farms

## Where tests run
| Target | Config | Use for |
|---|---|---|
| Local Android emulator | `wdio.android.conf.ts` | Authoring, debugging, healing |
| Local iOS simulator (macOS) | `wdio.ios.conf.ts` | Authoring, debugging, healing |
| Cloud farm (BrowserStack, Sauce Labs, LambdaTest, AWS Device Farm) | `wdio.farm.conf.ts` + `FARM=<name>` | Real devices, the full matrix, CI |

## Device matrix (`mobile/devices/matrix.json`)
- Tiers: `smoke` (1 Android + 1 iOS, run on every pull request), `regression` (the full matrix, nightly).
- Default when no usage data: newest and oldest supported OS per platform, one small-screen phone, one tablet if supported.
- Each entry: `platform`, `osVersion`, `deviceName`, `tier`, `farm`.

## Farm rules
- Credentials only from `FARM_USER` / `FARM_KEY` (CI secrets). Never in configs, logs or reports.
- Upload the build once per run and pass its id as `FARM_APP_ID`. Never commit the build.
- Name each session `<branch> · <scenario>` so farm dashboards link back to the report.
- Keep `maxInstances` at or below the farm plan's parallel limit.
- Farm sessions cost money: run `@smoke` on pull requests and the full matrix nightly, not on every push.
- An "environment" class failure on a farm device (session not created, device busy, quota) is re-run once, then
  reported; never treated as a test failure.
