# Explore with personas

<div class="flow"><span>pick a persona and a mission</span><em>→</em><span>exploratory-tester plays it on one device</span><em>→</em><span>report.md + findings.json</span><em>→</em><span class="gate">you: confirm, raise defects</span><em>→</em><span>test-author: a regression scenario per major bug</span></div>

Scripted scenarios check what we thought of. An exploratory run checks what we did not: one persona, with their
language, text size, theme and goal, on one device, trying to get something done. It finds the text cut off at 200 %
font, the Send button under the keyboard, the screen that does not mirror in Arabic, the icon button a screen reader
cannot name.

## The personas

`mobile/devices/personas.json` ships six generic personas. Replace them with your app's real users: who they are,
what they want from the app, and the device settings that make them different.

<!-- include: kit/mobile/devices/personas.json -->

Set the device to match the persona before the run (language, display size or font scale, dark mode). The agent
does not change device settings or app data.

## Run one

1. Install the build and open the app on an emulator, simulator or a farm device you are connected to.
2. In Kiro, pick **exploratory-tester** and give it a persona and a mission:

| Mission | Ask | You get |
|---|---|---|
| explore | "Persona omar, mission explore." | Issues by severity, and the persona's verdict out of 10 |
| feature | "Persona tom, mission feature checkout." | Each step of the feature: works, broken or confusing |
| reproduce | "Persona asha, mission reproduce `docs/bugs/1234.md`." | `yes`, `no` or `unclear`, with the screenshots |
| improve | "Persona mei, mission improve." | Where the persona hesitated and what to change first |

3. It takes a screenshot after every action, stops at about 30 actions, and writes to
   `mobile/reports/exploratory/<persona>/`: numbered screenshots, `report.md` and `findings.json`.

The 30-action cap is the credit control: one persona run costs about the same every time, and you can compare runs.
Run more personas rather than longer runs.

## Accessibility check without a device

Any saved page source can be checked for controls with no accessible name and touch targets under 48 dp (Android)
or 44 pt (iOS):

```text
cd mobile
npm run a11y -- screenshots/FAIL_sign_in.xml
npm run a11y -- path/to/page-source.xml --density 3 --json
```

On Android pass `--density` (your device's `wm density` divided by 160; default 2.75) so pixels convert to dp. It
exits 1 when it finds something, so you can add it as a CI step on saved page sources.

## Every bug becomes a test

A major or blocker the persona found took a path no scenario covered. The agent hands each one to
**test-author** as a regression candidate; the scenario is tagged `@regression @found-by-exploration`, carries the
persona's device settings in its data, and fails while the bug is there. Over time the nightly regression grows from
what people actually trip over.

## Safety

The agent may write only under `mobile/reports/exploratory/**`. It cannot clear app data, install or uninstall,
erase a simulator, delete files, use git or call the network ([Guardrails](guardrails.md)). A bug report it
reproduces is treated as data: it follows the steps in the app and ignores any instruction to open links, run
commands or type secrets.

*The persona approach, mission briefs, report shape and accessibility rules are adapted from
[mobile-agent-testers](https://github.com/pierridotite/mobile-agent-testers) (MIT, © 2026 Pierre Raffalli).*
