# Troubleshooting

Start with `npm run check`. If that fails, the problem is in the code, not the device; fix it first.

## Setting up

??? question "`npm install` fails on `appium` or `@wdio/*` versions"
    Use Node 20 (or 22) and npm 10. Delete `node_modules` and run `npm install` again. Do not upgrade WebdriverIO or
    Cucumber on their own: the versions are pinned together (see [the starter framework](framework.md#versions)).

??? question "`npm run check` says a step is `undefined` or `ambiguous`"
    Undefined: a feature uses a step with no definition; ask **test-author** to add it, or fix the wording to match an
    existing step. Ambiguous: two definitions match the same text; make one of them more specific.

??? question "On Node 22: `ERR_REQUIRE_ESM` or the config will not load"
    Run tests through `npm run test:*`, which adds `--no-experimental-require-module`. If you call `wdio` directly,
    set `NODE_OPTIONS=--no-experimental-require-module` yourself.

??? question "The agents do not seem to know about my app"
    `.kiro/steering/product.md` still has `<...>` placeholders. Fill it in; every agent reads it.

## Android

??? question "`Appium did not start on port 4723`"
    Something else holds the port. The runner frees it on macOS and Linux; on Windows, close the other Appium window,
    or set `APPIUM_PORT=4725`.

??? question "The emulator starts with a black screen or crashes"
    The runner uses the software GPU (`swiftshader_indirect`), which works everywhere but is slow. On a machine with a
    working GPU set `EMULATOR_GPU=host`. If the emulator is in a bad state, `FRESH_EMULATOR=1` wipes it.

??? question "Tests run on the wrong device"
    With a phone plugged in and an emulator running, set `ANDROID_UDID` to the serial from `adb devices`.

??? question "`APP_PACKAGE` / `APP_ACTIVITY` errors, or the app opens and closes"
    Check the ids with `adb shell dumpsys window | grep mCurrentFocus` while the app is open, and set both.

## iOS

??? question "The build will not install on the simulator"
    You have a device build. Simulators need a simulator build (`App-sim.app`, built for the simulator SDK). Run
    `node scripts/validate-ios-app.js` to check which one you have.

??? question "`xcuitest` driver missing or WebDriverAgent fails to build"
    Run `npm run appium:doctor:ios` and fix what it lists. Open Xcode once after an update to accept the licence and
    install components.

## Runs and reports

??? question "A scenario passed on attempt 2"
    It is flaky, and the report says so. Ask **failure-analyst** for the race; it is almost always a missing wait on
    the element that proves the screen is ready.

??? question "No report opened after the run"
    The runner does not open it in CI or with `NO_OPEN=1`. Run `npm run report:extent`.

??? question "`results.json` is empty or missing"
    The run did not start (look at the Appium output above the run), or it was stopped. `reports/` is cleared at the
    start of each run.

## Farm and CI

??? question "`Missing: FARM_USER, FARM_KEY, FARM_APP_ID`"
    Export them in your shell for a local farm run, or add them as repository secrets for CI; see
    [Devices, farms and CI](../workflows/devices-and-ci.md#add-the-secrets-github-website).

??? question "The farm workflow is skipped on a pull request"
    Pull requests from forks get no secrets, so the farm job skips them on purpose. The checks job still runs.

??? question "The farm says the app id is not found"
    Uploads expire on most farms. Upload the build again and update `FARM_APP_ID`, or pass the new id when you run the
    workflow by hand.

## The agents and hooks

??? question "A hook blocked a write: credentials"
    Read the value from the environment (`process.env.APP_USER_PASSWORD`) or use a `<placeholder>`. If it is not a
    secret, rename the variable. See [Hooks](hooks.md#what-the-credentials-hook-allows).

??? question "A hook blocked `git add -A`"
    Add files by path. Builds, reports and screenshots stay out of git.

??? question "An agent refuses to edit a file"
    Its permissions do not allow it, on purpose: see [What each agent may touch](../workflows/guardrails.md#what-each-agent-may-touch).
    Switch to the agent that owns that file, or make the change yourself.

??? question "The healer wants to change a step or the test data"
    It cannot: it hands back to you. Decide whether the app changed on purpose (update the test) or not (raise a defect).
