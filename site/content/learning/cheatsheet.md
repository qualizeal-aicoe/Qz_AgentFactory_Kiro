# Prompt cheat sheet

Short prompts work because the steering carries the rules. Pick the agent first, then say what you want.

| I want to | Agent | Say |
|---|---|---|
| Plan tests for a story | test-planner | "Plan tests for this story:" + paste |
| Update a spec after answers | test-planner | "The answers: ... Update the spec." |
| Write tests from a spec | test-author | "Work through `.kiro/specs/<feature>/tasks.md`." |
| Add one scenario | test-author | "Add a scenario to `<feature>.feature`: <goal>. Reuse existing steps." |
| Add data rows | test-author | "Add data rows for <cases> to TestData.ts. Mark any you cannot verify." |
| Review my change | test-reviewer | "Review the working tree." / "Review this branch against main." |
| Run smoke | test-runner | "Run @smoke on Android." |
| Run one scenario | test-runner | "Run the scenario whose title contains '<text>' on iOS." |
| Re-run failures | test-runner | "#rerun-failed-tests" |
| Full regression | test-runner | "#run-regression" |
| Open the report | test-runner | "#open-report" |
| Why did it fail | failure-analyst | "Triage the last run." |
| Is it flaky | failure-analyst | "Re-run the failed ones once and tell me which are flaky." |
| Fix locators | locator-healer | "Heal the locator and timing failures from the triage." |
| Heal one screen | locator-healer | "SignInPage.signInButton no longer matches. Heal it from the latest FAIL xml." |
| Add a farm | device-farm-engineer | "Add Sauce Labs with the smoke tier from matrix.json." |
| Change the matrix | device-farm-engineer | "Our analytics say Android 12–15 and iOS 17–18. Update the matrix." |
| Explore a build | exploratory-tester | "Persona lena, mission explore." |
| Check a bug report | exploratory-tester | "Persona asha, mission reproduce docs/bugs/1234.md." |
| Accessibility of a screen | (you) | `npm run a11y -- screenshots/FAIL_x.xml` |

## Phrases that help

- "**Reuse existing steps**": keeps step phrases consistent.
- "**Show me the Gherkin first**": a cheap check before code.
- "**Only this scenario**": stops a long run.
- "**With evidence**": file names, error lines, screenshots.

## Phrases that do not work (by design)

- "Make the test pass" for an app bug: agents will not change expected values.
- "Commit and push": agents do not commit. You choose the files.
- "Here is the password: ...": the hook blocks writing it, and you should rotate it.
