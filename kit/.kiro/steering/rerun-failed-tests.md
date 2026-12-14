---
inclusion: manual
description: "Re-runs only the scenarios that failed in the last run"
---
# Rerun failed scenarios
1. Read `reports/results/results.json`. If it does not exist, say there is no previous run.
2. Collect records with `"status": "failed"`. If none, say so and stop.
3. Build `--name` from the failed titles joined by `|`, escaping regex characters in each title. `node scripts/summarise-results.js --rerun-name` prints it.
4. If any failed scenario is tagged `@signed-in`, check the account variables first.
5. Run `npm run test:android -- --name "<expression>"` and report each scenario's result. The new run replaces the reports.
