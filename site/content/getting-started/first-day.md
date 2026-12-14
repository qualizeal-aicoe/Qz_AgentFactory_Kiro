# Your first day

## The shape of a working day

| When | Agent | You type | What you get |
|---|---|---|---|
| Morning | test-runner | "Summarise last night's regression" | Totals, each failure with its first failed step, flaky scenarios |
| | failure-analyst | "Triage the failures" | Each failure classified with evidence and who fixes it |
| | locator-healer | "Heal the locator and timing failures from the triage" | Changed page objects, a heal-log entry each, re-run results |
| Midday | test-planner | (paste a new story) | A spec to approve |
| Afternoon | test-author | "Work through `.kiro/specs/<feature>/tasks.md`" | Feature, steps, page objects, data; `npm run check` green |
| | test-reviewer | "Review the working tree" | Findings table and a verdict |
| | test-runner | "Run `@<feature>` on Android" | Results and the report |

## When the agent asks you

Agents stop and ask when they reach a gate or a limit. Expect these:

- **"Is this the right scope?"** from the planner and author when a story is vague. Answer in one line; they continue.
- **"These locators are not verified."** from the author. Either confirm them on a device, or run and let the healer fix them.
- **"This is a suspected app bug."** from the analyst. Look at the screenshot and expected and actual values, then raise
  the defect. The test stays red until the app is fixed.
- **"Export these variables in your shell."** from the runner. Never paste the values into chat.
- **Permission prompts** for commands marked `ask` (for example `git` from the test-runner). Read the command first.

## Three habits that pay off

1. **Write facts into steering, not into chat.** If you correct an agent twice about the same thing, add a line to
   the right steering file. Every agent benefits from then on.
2. **Run one scenario, not the suite.** `--name "<part of the title>"`. Faster for you, cheaper for the farm.
3. **Read the first failed step.** Everything after it is usually a consequence.
