---
inclusion: fileMatch
fileMatchPattern: ["mobile/src/features/**", "mobile/src/steps/**", "mobile/src/support/**", "mobile/src/data/**"]
---
# Gherkin, step definitions and test data

## Feature files (`mobile/src/features/`)
- One feature per file, kebab-case (`sign-in.feature`).
- Steps in business language. No selectors, XPath, resource ids or timeouts in Gherkin.
- One user goal per scenario. Each scenario starts from a known state: `the app is launched as a new user`,
  `the app data is cleared`, or `I am signed in as "<role>"`.
- Use `Scenario Outline` with `Examples` of **data ids** from `TestData.ts`. Put the id in the title (`[<dataId>]`):
  the title keys the step log and the report, so it must be unique.
- Reuse existing step phrases before writing new ones. Check `src/steps/*.steps.ts` first.

## Tags
- Feature level: the feature name (`@sign-in`) and `@regression`.
- `@smoke`: a small, fast subset that needs no account.
- `@signed-in`: needs account variables. The `After` hook resets the app so the device ends signed out.
- `@android` / `@ios`: one platform only. The other platform's config skips them.
- `@manual`: documented but not automated (kept for traceability). Excluded from every run.
- Personal or temporary tags (`@wip`, `@<name>`) are fine locally; remove them before merging.

## Step definitions (`mobile/src/steps/*.steps.ts`)
- `camelCase.steps.ts`, one file per feature area.
- Get state with `const { steps, data } = scenario();`. No module-level state.
- Record each validation with `await steps.check('<what the user sees>', () => page.isX())` and each action with
  `steps.info('Tapped ...')`. `check` never throws, so every validation shows in the report.
- End every step definition with `steps.assertAllPassed()`.
- Step definitions call page objects or flows. They never hold raw selectors.
- Multi-action flows used by more than one step go in `src/support/flows.ts`.
- No assertions about the app's behaviour in `hooks.ts`.

## Test data (`mobile/src/data/TestData.ts`)
- Inputs and expected UI text go here, never in steps or feature files. Each data set has a unique `id`.
- Check a row against the live app before adding it. Mark unverified rows `// TODO verify`.
- Credentials never go in test data.
