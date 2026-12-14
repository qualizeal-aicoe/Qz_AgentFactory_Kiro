---
inclusion: always
---
# Project structure

All test code lives in `mobile/`. Run every command from `mobile/`.

```
<repo>/
├── .kiro/
│   ├── agents/       test-planner, test-author, test-reviewer, test-runner, failure-analyst, locator-healer, device-farm-engineer
│   ├── steering/     these instructions
│   ├── hooks/        save-time checks and secret / binary guards
│   ├── specs/        one folder per feature: requirements.md, design.md, tasks.md
│   └── settings/     mcp.json (Appium MCP server; secrets only as ${VAR})
└── mobile/
    ├── config/        wdio.shared.conf.ts, wdio.android.conf.ts, wdio.ios.conf.ts, wdio.farm.conf.ts
    ├── devices/       matrix.json (device matrix per tier and farm), personas.json (exploratory personas)
    ├── scripts/       run-android.js / run-ios.js / run-farm.js, cli-args.js, app-paths.js, summarise-results.js, lint-sleeps.js, a11y-check.js
    ├── src/
    │   ├── features/*.feature            Gherkin scenarios
    │   ├── steps/*.steps.ts              step definitions
    │   ├── steps/hooks.ts                Before/After: StepLogger, failure screenshot + page source, clean-up
    │   ├── support/scenarioContext.ts    per-scenario state
    │   ├── support/flows.ts              shared multi-action flows + page object instances
    │   ├── pageobjects/                  BasePage + one page object per screen
    │   ├── data/TestData.ts              data sets (by id) + expected UI text
    │   ├── helpers/                      gestures, app reset, credentials (env vars only)
    │   └── reporter/                     StepLogger, results writer, HTML report
    ├── apps/          app builds under test (gitignored)
    ├── reports/       gitignored
    └── screenshots/   gitignored
```

Do not move or rename folders without asking.
