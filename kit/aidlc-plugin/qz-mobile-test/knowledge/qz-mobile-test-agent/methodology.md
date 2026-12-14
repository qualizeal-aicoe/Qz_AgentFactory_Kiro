# Mobile end-to-end testing methodology (QualiZeal)

## Plan from risk
1. List the user journeys the stories touch. For each: impact if broken (money, data, sign-in, legal) and
   likelihood (new code, changed screens, platform differences).
2. High impact or high likelihood: automate, `@smoke` if it gates release. Medium: `@regression`. Low: `@manual`
   or not at all, with the reason written down.
3. Write acceptance criteria in EARS form ("WHEN ... THE app SHALL ...") and map each to at least one scenario.

## Write tests that last
- Locators: accessibility id, then resource id / name, then text; never XPath by position.
- Waits: wait for the element that proves the screen is ready; never `browser.pause`.
- One behaviour per step; assertions in steps, never in page objects; test data by name, secrets from the
  environment (`APP_<ROLE>_EMAIL`, `APP_<ROLE>_PASSWORD`).

## Run small, then wide
`npm run check` → one platform, affected tags, locally → smoke tier on the farm → regression nightly.

## Triage from evidence
| Class | Evidence | Owner |
|---|---|---|
| Locator changed | Element missing, a near match in the page source | Heal the page object |
| Timing | Passes on retry; element appears late | Add the right wait |
| Test data | Account state or data differs | Person approves the change |
| Environment | Device, network, farm or build problem | Fix the setup |
| Suspected app bug | Screen shows wrong behaviour against the criteria | Person raises the defect |

A pass on attempt 2 is flaky, not passed.
