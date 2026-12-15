# Make every agent 10x more effective

Adding agents adds hands. These tools make each agent cheaper and faster on the same work: it reads less, runs less
and diagnoses sooner. Each gain is measured by `npm run bench` on your own repository, not estimated.

| Tool (in `mobile/`) | What it does | Who uses it | What it saves |
|---|---|---|---|
| `npm run index` | Writes `reports/.qz/index.md`: every step phrase, page object, locator and scenario, with file and line | test-author, locator-healer, test-reviewer | Reading the whole source to find a phrase or locator; duplicate steps |
| `npm run impact` | From the git diff, the scenarios the change touches and the exact run command | test-runner, CI | Running the full suite for a one-screen change |
| `npm run flaky -- --record` | Keeps each run's results; shows each scenario's pass/fail history and flip rate | failure-analyst | Triaging a known flaky scenario as a new failure |
| `npm run bench` | Measures the context and run reductions on this repository | you | Claims without evidence |

The `credit-discipline.md` steering (always loaded) tells every agent to use these first.

## Measured on the starter

`npm run bench` on the kit's own starter (4 scenarios, 16 source files):

| Measure | Before | After | Gain |
|---|---:|---:|---:|
| Tokens an agent reads to learn steps, page objects and scenarios | 7,499 | 370 | 20.3x less |
| Scenarios a one-file change runs (average over 16 simulated changes) | 4 | 3.9 | 1x |

The context gain holds from day one. The run gain grows with the suite: the starter has one feature and a shared
flow that every scenario imports, so almost every change touches everything. On a suite with many features and
screens, a page-object change selects only the scenarios that use that page. Run `npm run bench` on your own suite
for your number; the value report (`qz-harness.js value`) includes the latest bench.

## Impact selection rules

- A change to a feature file selects its scenarios.
- A change to a step file, page object, flow, helper or data file selects the scenarios whose steps reach it through imports.
- A change to config, `package.json`, hooks or the reporter selects everything (it can affect any run).
- Pass `--files a,b` to check a hypothetical change, or `--base <branch>` to compare with another branch.

Impact selection is for pull requests and local work. The nightly regression still runs everything.
