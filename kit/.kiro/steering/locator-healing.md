---
inclusion: manual
description: "Procedure for healing broken locators with evidence, scoring candidates and logging each heal"
---
# Locator healing

1. **Evidence first.** Open the failure's `FAIL_*.xml` (or fetch the live page source through the Appium MCP server).
   Confirm on the screenshot that the screen is the right one. If not, it is not a locator problem: stop.
2. **Find the element** by what the user sees: its text, its role, its position in a named container.
3. **List candidates** in policy order (`page-objects.md`) and score each:
   | Check | Points |
   |---|---|
   | Matches exactly one element on this screen | 3 |
   | Uses an accessibility id or resource-id | 2 |
   | Same strategy works on Android and iOS | 1 |
   | No index, no coordinates, no full absolute path | 1 |
   Use the highest score. Below 4, heal it but flag it as fragile and propose an accessibility id to the app team.
4. **Change only the locator** (or add an explicit wait). Keep the getter and method names.
5. **Log it** in `mobile/reports/heal-log.md`:
   ```
   ## <date> <PageObject>.<getter>
   - old: `<old locator>`  new: `<new locator>`  score: <n>/7
   - evidence: screenshots/FAIL_<...>.xml
   - scenarios re-run: <titles> → passed
   ```
6. **Prove it**: `npm run check`, then re-run the affected scenarios by `--name` on the platform that failed, and on the
   other platform when the locator is shared.
