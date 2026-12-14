# Glossary

Accessibility id
:   A stable name a developer gives a control (`contentDescription` on Android, `accessibilityIdentifier` on iOS). The
    best locator: the same on both platforms and not tied to layout. Written `~name` in WebdriverIO.

Agent (Kiro custom agent)
:   A Markdown file in `.kiro/agents/` with a prompt, the tools it may use, the steering it loads, and permission
    rules. Pick one in Kiro's chat to work as that role.

Appium
:   The server that drives the app on a device, through a driver per platform: UiAutomator2 (Android), XCUITest (iOS).

Device farm
:   A cloud service with real phones and tablets, reached over the network: BrowserStack, Sauce Labs, LambdaTest.

Dry run
:   Cucumber reading every feature and matching every step to a definition without running anything. `npm run check`
    does one. It finds undefined and ambiguous steps in seconds.

EARS
:   Easy Approach to Requirements Syntax: acceptance criteria written as "WHEN … THE app SHALL …". Kiro specs use it,
    and the test-planner writes criteria in it.

Evidence
:   What a failure leaves behind: the `FAIL_` and `STEPFAIL_` screenshots, the `FAIL_*.xml` page source, the entry in
    `results.json`, the Appium log.

Flaky
:   A scenario that fails and then passes on a retry with no change. Reported separately; treated as a bug to fix.

Heal
:   Replacing a broken locator with a working one, backed by evidence and logged in `reports/heal-log.md`.

Hook (Kiro hook)
:   A JSON file in `.kiro/hooks/` that runs a command before or after an agent's action, or when a file is saved.

Page object
:   A class for one screen that holds its locators and the actions on it, so steps read like the user's actions.

Page source
:   The XML of the screen's element tree at a moment, saved next to a failure screenshot. The healer finds new
    locators in it.

Spec (Kiro spec)
:   A folder in `.kiro/specs/` with `requirements.md`, `design.md` and `tasks.md`. The test plan for a feature, and the
    to-do list the test-author works through.

Steering
:   Markdown files in `.kiro/steering/` that Kiro adds to an agent's context: always, for matching files, when the
    request fits, or when you ask.

StepLogger
:   The kit's helper that records every check in a scenario, screenshots a failed check immediately, and fails the
    step once at the end with the full list.

Tag
:   A Cucumber label on a feature or scenario (`@smoke`, `@regression`, `@sign-in`, `@android`). Runs select by tag.

Tier
:   A slice of the device matrix: `smoke` for pull requests, `regression` for nightly runs.
