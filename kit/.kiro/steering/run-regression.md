---
inclusion: manual
description: "Runs the full mobile regression (all @regression scenarios)"
---
# Run regression
1. Check the app build (or `FARM_APP_ID` for a farm run) and the account variables. Never ask for values in chat.
2. Run `npm run test:android -- --tags "@regression"` (or `test:ios`, or `test:farm`).
3. Summarise from `reports/results/results.json`: totals, each failed scenario with its first failed step and error,
   and every scenario that passed only on attempt 2.
4. Point to `npm run report:extent` and `npm run report:allure`, and suggest the failure-analyst for any failure.
