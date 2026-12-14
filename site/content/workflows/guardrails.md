# Guardrails and governance

The agents write and run test code on your machine, so the kit puts limits around them in three layers. Each layer
catches what the one before it can miss.

| Layer | Where | What it does | Can the agent get around it? |
|---|---|---|---|
| Steering | `.kiro/steering/*.md` | Tells the agents the rules: no credentials in files, no fixed sleeps, evidence before a heal | Yes: it is guidance |
| Permissions | `permissions.rules` in each agent file | Allows, asks about or denies each write and command, per agent | No: Kiro enforces it |
| Hooks | `.kiro/hooks/*.kiro.hook` | Checks every write, command or save, and blocks or reports | No: Kiro runs it |

And one more, outside Kiro: **CI** runs `npm run check` on every pull request, so nothing that breaks the suite merges.

## What each agent may touch

| Agent | May write | May run without asking | Never |
|---|---|---|---|
| test-planner | `.kiro/specs/**`, `docs/test-plans/**` | Nothing | Any command |
| test-author | `mobile/src/**` | `npx tsc`, `npm run check`, `npm run dry-run` | Write `.env`; `git commit`, `git push`, `rm` |
| test-reviewer | Nothing | `git diff`, `git status`, `git log`, `npm run check` | `git commit`, `git push`, `git reset`, `rm` |
| test-runner | Nothing | `npm run test:*`, `npm run report:*`, `npm run check`, `adb devices`, `xcrun simctl list` | (asks first for `git`, `rm`, `npm install`, `adb emu kill`) |
| failure-analyst | Nothing | `npm run test:*` (single-scenario re-runs), `adb` | `git`, `rm` |
| locator-healer | Page objects, `support/flows.ts`, `reports/heal-log.md` | `npm run check`, `npm run test:*` | Write steps, features or test data; `git commit`, `git push`, `rm` |
| device-farm-engineer | `mobile/config/**`, `mobile/devices/**`, `.github/workflows/mobile-*.yml` | `npm run check`, device listing | Write `.env`; `curl`, `git commit`, `git push`, `rm` |
| exploratory-tester | `mobile/reports/exploratory/**` | `adb devices`, `adb -s * shell input *`, screencap, `uiautomator dump`, crash logcat, `xcrun simctl io * screenshot`, `xcrun simctl list` | `pm clear`, `install`, `uninstall`, `simctl erase`/`uninstall`, `rm`, `git`, `curl` |

For a command the rules do not mention, Kiro falls back to its normal approval settings, so keep auto-approve off for these agents.

See each file in [The agent files, as shipped](../agents/source.md).

## What the hooks stop

| Hook | Stops or reports |
|---|---|
| `block-credentials-in-files` | Blocks a write that puts a literal password, secret, token or key into a file, a private key block, or an AWS access key id |
| `block-app-binaries-in-git` | Blocks `git add` / `git commit` of `.apk`, `.aab`, `.ipa`, `.app`, `apps/`, `reports/`, `screenshots/`, and `git add -A` / `.` |
| `typecheck-on-save` | Reports TypeScript errors when a `.ts` file under `mobile/src` or `mobile/config` is saved |
| `cucumber-dry-run-on-save` | Reports undefined or ambiguous steps when a feature, step or support file is saved |
| `no-fixed-sleeps-on-save` | Reports `browser.pause` and `setTimeout` waits in page objects, steps and support code |
| `triage-after-run` | After `npm run test:*`, adds one line per failure to the agent's context |
| `qz-audit-*` (four) | Record every prompt, write and command, and each session's size, in the audit log; never block |

Details and the exact commands are in [Hooks](../reference/hooks.md).

## Why there is no "confirm the environment" hook

An earlier setup used a pre-run hook to ask "are you sure?" before a run against a shared environment. A hook cannot
make that decision reliably: in Kiro, a `PreToolUse` hook blocks with a non-zero exit, and anything it prints is
information for the agent, not an approval prompt. The kit uses the agent's permission rules instead: the
test-runner may run the test, report and device-listing commands, and Kiro asks you before `git`, `rm`,
`npm install`, and its normal approval settings cover anything else. Which environment a run targets is set by the build and the
variables you export, not by the agent.

## Human gates

The agents stop and hand back to you at four points. These are on purpose; do not prompt around them.

1. **The test plan.** You approve `requirements.md` and `design.md` before any code is written.
2. **A suspected app bug.** The analyst says so and stops; you raise the defect. No agent changes an expected value
   to make a test pass.
3. **Test data and flows.** Changing what a scenario tests, or the data it uses, needs your yes.
4. **The pull request.** A person reviews and merges. The reviewer agent's findings are input, not approval.

## For leads: governance checklist

- [ ] `product.md` names the app and the environments the team may run against, and nothing else.
- [ ] Test accounts are dedicated test accounts, and their passwords live only in CI secrets and people's shells.
- [ ] Farm credentials belong to a service account.
- [ ] Branch protection on `main` requires the `mobile-checks` workflow and one human review.
- [ ] Someone reads `mobile/reports/heal-log.md` each sprint: many heals on one screen means the app needs stable
      accessibility ids, which is a conversation with the developers, not more healing.
- [ ] Changes to `.kiro/` go through a pull request like any other code.
