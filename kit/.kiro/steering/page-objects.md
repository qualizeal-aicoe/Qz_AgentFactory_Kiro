---
inclusion: fileMatch
fileMatchPattern: ["mobile/src/pageobjects/**", "mobile/src/helpers/**", "mobile/src/support/flows.ts"]
---
# Page objects, locators and waits

## Structure
- One page object per screen in `mobile/src/pageobjects/`, `PascalCasePage.ts`, extending `BasePage`, default export.
- Getters for elements, `isXDisplayed()` booleans, `tapX()` actions and `waitForPageLoaded()`.
- Do not rename or remove page object methods unless asked. Other features depend on them.
- Platform-only pages say so in their doc comment.

## Locator policy (in this order)
1. Accessibility id (`content-desc` on Android, `name` on iOS) via `this.byA11y(id)`.
2. resource-id (Android) / `name` or `label` (iOS).
3. `-android uiautomator` / `-ios predicate string` or `-ios class chain`.
4. XPath last, via `this.selector(androidXPath, iosXPath)`, anchored on stable text or id and scoped to a container.
- No index-based XPath or coordinate taps unless the app exposes nothing better; add a `// why:` comment.
- Verify every new or changed locator against the running app (page source or a saved `FAIL_*.xml`). It must match
  exactly one element unless it is used as a list.
- Web content in a web view or the system browser shows in the native tree and changes shape between versions. Prefer
  resource-id, and accept `@text` or `@content-desc` alternatives in one XPath when both have been seen.
- If a locator is unstable, say so and suggest an accessibility id the app team could add.

## Waiting
- Explicit waits only (`waitForDisplayed`, `browser.waitUntil` with a `timeoutMsg`) on the element that proves the screen is ready.
- No `browser.pause()` / `driver.pause()` or fixed sleeps. If one is unavoidable (a swipe settling), add a `// why:` comment
  on the same line; the `no-fixed-sleeps-on-save` hook flags any without one.
- `waitForPageLoaded()` carries its own timeout. The Cucumber step timeout is 120 s, with one retry per scenario.

## Cross-platform notes
- `getValue()` reads `text` on Android and `value` on iOS (`BasePage` does this).
- `waitForClickable` is web-only in WebdriverIO; `BasePage.waitForReady` waits for displayed and enabled instead.
- iOS: hide the keyboard after typing; system alerts are handled by `autoAcceptAlerts` only where the spec says so.
