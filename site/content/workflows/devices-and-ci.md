# Devices, farms and CI

<div class="flow"><span>local emulator / simulator</span><em>→</em><span>pull request: checks + smoke on a farm</span><em>→</em><span>nightly: full regression matrix</span><em>→</em><span class="gate">you: read the run, raise defects</span></div>

Tests run in three places. The same feature files and page objects serve all three: only the WebdriverIO config changes.

| Where | Command | Config | Who uses it |
|---|---|---|---|
| Android emulator on your machine | `npm run test:android` | `config/wdio.android.conf.ts` | You, while writing tests |
| iOS simulator on your Mac | `npm run test:ios` | `config/wdio.ios.conf.ts` | You, while writing tests |
| Cloud device farm | `npm run test:farm` | `config/wdio.farm.conf.ts` | CI, and you for a real-device check |

## The device matrix

`mobile/devices/matrix.json` lists the real devices to test on. Each device has a `tier`:

- `smoke` runs on every pull request: two devices, one per platform, the newest OS your users have.
- `regression` runs every night: the smoke devices plus the oldest supported OS, a small screen and a tablet.

<!-- include: kit/mobile/devices/matrix.json -->

Pick the devices from your app's analytics, not from what is new: cover the top devices by sessions, the oldest OS
you support, and the smallest and largest screens. Ask the device-farm-engineer:

```text
Our analytics say 40% of Android sessions are Samsung A-series on Android 12 and 13, and 15% of iOS sessions are
iPhone SE. Update the regression tier of the matrix to cover them, and keep smoke at two devices.
```

## Choosing a farm

Set `FARM` to `browserstack` (the default), `saucelabs` or `lambdatest`. The config picks the right hub and the
right options block (`bstack:options`, `sauce:options`, `lt:options`). Upload the build to the farm first, and pass
the id it gives back as `FARM_APP_ID` (`bs://…`, `storage:…`, `lt://…`).

AWS Device Farm runs tests from its own test spec rather than a remote hub, so it is not wired in here; the
`device-farms.md` steering file tells the device-farm-engineer what to ask you before adding it.

## Set up CI in the team's repository

The kit ships two workflows in `kit/.github/workflows/`. The installer copies them to `.github/workflows/`.

| Workflow | When | What it does | Needs a device? |
|---|---|---|---|
| `mobile-checks.yml` | Every pull request that touches `mobile/` | `npm run check` (type check + Cucumber dry run) and the no-fixed-sleeps rule | No |
| `mobile-farm.yml` | Pull requests (smoke), nightly at 01:30 UTC (regression), or on demand | Runs on the farm, writes a summary on the run page, keeps `reports/` and `screenshots/` for 14 days | Yes, on the farm |

### Add the secrets (GitHub website)

The farm workflow reads its credentials from repository secrets, never from a file. A repository admin does this once:

1. Open the team's test repository on GitHub and select **Settings**.
2. In the left menu, open **Secrets and variables**, then **Actions**.
3. On the **Secrets** tab, select **New repository secret** and add each of these, one at a time:

    | Name | Value |
    |---|---|
    | `FARM_USER` | The farm's user name for a service account, not a person's |
    | `FARM_KEY` | That account's access key |
    | `FARM_APP_ID` | The id of the build you uploaded to the farm |
    | `APP_USER_EMAIL` | The test account's email |
    | `APP_USER_PASSWORD` | The test account's password |

4. Only if you do not use BrowserStack: open the **Variables** tab, select **New repository variable**, name it `FARM`
   and set it to `saucelabs` or `lambdatest`.

### Run it by hand (GitHub website)

1. Open the repository's **Actions** tab and select **mobile-farm** in the left list.
2. Select **Run workflow**. Choose the branch, the tier (`smoke` or `regression`), and optionally a tag expression
   such as `@sign-in` or a different build id.
3. Select the green **Run workflow** button. When the run ends, open it: the summary lists every failure, and the
   **Artifacts** section at the bottom has the reports and screenshots to download.

### A new build every day?

Point `FARM_APP_ID` at the latest build without editing the secret: when your app's pipeline uploads a build, have it
start **mobile-farm** with the new id in the `app_id` box (or ask the device-farm-engineer to add a
`repository_dispatch` trigger for it).

## Rules the device-farm-engineer follows

- Credentials only from the environment and CI secrets. The `block-credentials-in-files` hook stops a literal key.
- Smoke stays small (two devices) so pull requests stay fast. Breadth goes in the nightly regression.
- Parallel sessions (`FARM_PARALLEL`, default 2) never exceed the farm plan.
- A scenario that needs something only a local device has (an emulator command, `adb`) is tagged `@local-only` and
  skipped on the farm.
- Changes to workflows or the matrix go through a pull request, like code.
