# Quickstart: 30 minutes

By the end you will have the kit in a test repository, open in Kiro, with the checks passing and a first agent
conversation done. No device is needed until step 5.

## What you need

| Need | Version | Check |
|---|---|---|
| Kiro (IDE or CLI) | a recent version with custom agents and hooks | the agent picker lists custom agents |
| Node.js | 20 or 22 LTS | `node -v` |
| Android Studio with an emulator (AVD) | any recent | `emulator -list-avds` lists one |
| Xcode with a simulator (macOS, for iOS) | 15 or later | `xcrun simctl list devices` |
| A build of the app | `.apk`, and a simulator `.app` for iOS | from your app team |

## 1. Get the kit

=== "From the GitHub website"

    1. Open the repository page on GitHub, select **Code**, then **Download ZIP**.
    2. Unzip it. You need two folders from inside `kit/`: `.kiro` and `mobile` (and `.github` if your repo has no CI yet).
    3. Copy them to the root of your test repository. On macOS, press **Cmd + Shift + .** in Finder to see `.kiro`.

=== "With git"

    ```bash
    git clone https://github.com/qualizeal-aicoe/Qz_AgentFactory_Kiro.git
    sh Qz_AgentFactory_Kiro/setup/install-kit.sh /path/to/your-test-repo
    ```

    On Windows: `powershell -File Qz_AgentFactory_Kiro\setup\install-kit.ps1 C:\path\to\your-test-repo`.
    The script copies `.kiro`, `mobile` and the CI workflows, and never overwrites a file that already exists.

## 2. Tell the agents about your app

Open `.kiro/steering/product.md` and replace every `<...>`: the app name, Android package and activity, iOS bundle id,
where the builds live, how users sign in, and which features are in scope. Every agent reads this file, so ten
minutes here saves hours later.

Then set the same ids for the runners, in your shell or `mobile/.env` (gitignored):

```bash
export APP_PACKAGE=com.example.app
export APP_ACTIVITY=com.example.app.MainActivity
export APP_BUNDLE_ID=com.example.app
```

## 3. Install and check, with no device

```bash
cd mobile
npm install
npm run check
```

You should see the type check pass silently and the Cucumber dry run list every scenario as skipped, with no
`undefined` or `ambiguous` steps:

```text
7 scenarios (7 skipped)
22 steps (22 skipped)
```

## 4. Open the repo in Kiro and talk to an agent

1. Open the repository folder in Kiro. The hooks and steering load on their own.
2. Open the agent picker and choose **test-planner**.
3. Paste a small story from your backlog, with its acceptance criteria.

The planner writes `.kiro/specs/<feature>/requirements.md`, `design.md` and `tasks.md`, lists its open questions, and
stops. Read the spec. That is your first gate.

## 5. Run the sample on a device

Put your build in `mobile/apps/` and run the smoke scenarios:

```bash
npm run test:android -- --tags "@smoke"
```

The runner starts the emulator, Appium and the tests, then opens the report. The sample's locators
(`email-input`, `sign-in-button`, ...) belong to the sample, so against your app they will fail: that is expected, and
it is exactly what [lab 4](../learning/exercises.md#lab-4-triage-and-heal-a-broken-run) practises. Ask
**failure-analyst** to triage the run, then **locator-healer** to fix what it classifies as locator changes.

!!! success "You are done when"
    `npm run check` passes, a spec exists under `.kiro/specs/`, and you have one run's `reports/results/results.json`
    triaged by the failure-analyst.

Next: [Your first day](first-day.md), or [Bring an existing project](adopt-existing.md) if your team already has tests.
