# How the factory works

The kit uses the five building blocks Kiro offers. Each does one thing, and knowing which is which is most of what you
need to use and extend it.

| Building block | Where | What it does here |
|---|---|---|
| **Steering** | `.kiro/steering/*.md` | The team's standards, written once: how we write Gherkin, the locator policy, how we triage. Agents read them instead of being told each time. |
| **Custom agents** | `.kiro/agents/*.md` | A role with a prompt, the tools it may use, the steering it reads, and permission rules on what it may write and run. |
| **Hooks** | `.kiro/hooks/*.kiro.hook` | Automatic checks: on save (type check, dry run, fixed sleeps), before a tool runs (secrets, app builds), after a run (summary), and an audit of every prompt, write and command. |
| **Specs** | `.kiro/specs/<feature>/` | `requirements.md`, `design.md`, `tasks.md`: the plan a person approves before test code is written. |
| **MCP servers** | `.kiro/settings/mcp.json` | Extra tools. Here: the Appium MCP server, so an agent can read a live page source while authoring or healing. |

## Why seven agents and not one

One agent that can do everything can also break everything. Splitting by job gives three things:

1. **Least privilege.** The failure-analyst cannot write a file at all. The locator-healer can write only page objects,
   shared flows and its heal log. The test-author cannot touch configs or `.env`. A mistake stays small.
2. **Focused context.** Each agent loads only the steering for its job, so its instructions stay short and sharp, and
   it costs fewer tokens.
3. **Natural gates.** Hand-offs are where a person looks: the spec before authoring, the review before merge, the
   triage before a defect is raised.

## The rules every agent follows

These are in `tech.md` and repeated in each agent where they matter:

- Never edit an expected value, text or assertion to make a failing test pass. A difference is a suspected app bug.
- Never skip or delete a failing scenario.
- No credentials in any file, log, report or chat. Placeholders only.
- No fixed sleeps. Wait for the element that proves the screen is ready.
- Do not commit or push. The person chooses what goes into each commit.
- Run only what was asked, and prove a fix by re-running it.

## How the steering reaches the agents

Steering files with `inclusion: always` load in every chat. Files with `fileMatch` load when you work on matching files
(Gherkin rules when you open a feature file). `auto` files load when the request matches their description (triage
when you ask why something failed). `manual` files load when you reference them with `#` in chat, or as a slash
command. Custom agents also list their steering explicitly in `resources`, so they always have what their job needs.
See [Steering files](../reference/steering.md).

## What the person does

| Gate | You |
|---|---|
| Spec | Read `requirements.md` and `design.md`; answer the open questions; approve or ask for changes |
| Locators the author could not verify | Confirm them on a device, or let the healer verify them on the first run |
| Review | Read the test-reviewer's verdict and the diff; merge yourself |
| Triage | Decide on every class that is not locator, timing or flaky; raise defects for suspected app bugs |
| Farm and CI | Store secrets in the repository's settings; approve the device matrix and its cost |
