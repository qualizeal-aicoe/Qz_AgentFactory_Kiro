<div class="hero" markdown="1">

# Agents write, run and heal the tests. You decide what ships.

For testers, test automation engineers and QA engineers: eight Kiro agents, the steering that teaches them a proven
mobile QA standard, hooks that guard every save, write and command, spec templates with the edge cases built in, and a
starter Appium framework for Android and iOS. Copy it into a test repository and the agents work to that standard from
day one, and the harness measures what they saved.

<a class="btn" href="getting-started/quickstart.html">Start in 30 minutes</a><a class="btn ghost" href="learning/learning-path.html">Follow the learning path</a><a class="btn ghost" href="agents/catalogue.html">Meet the agents</a>

</div>

## The life of a test, with the agents

<div class="flow"><span>test-planner</span><em>→</em><span class="gate">you approve the spec</span><em>→</em><span>test-author</span><em>→</em><span>test-reviewer</span><em>→</em><span class="gate">you merge</span><em>→</em><span>test-runner</span><em>→</em><span>failure-analyst</span><em>→</em><span>locator-healer</span><em>→</em><span class="gate">you raise the defect</span></div>

Each agent does one job, reads only the steering it needs, and can write only where its job lives. A person decides at
every gate: the spec, the merge and the defect. No agent commits, pushes, edits an expected value or skips a failing
scenario. Read [How the factory works](getting-started/concepts.md) for the reasons.

<div class="cards">
<a class="card" href="agents/catalogue.html#test-planner"><i>Plan</i><b>test-planner</b><span>A story or ticket to a risk-based test plan and a Kiro spec.</span></a>
<a class="card" href="agents/catalogue.html#test-author"><i>Build</i><b>test-author</b><span>Gherkin, steps, page objects and data from the approved spec.</span></a>
<a class="card" href="agents/catalogue.html#test-reviewer"><i>Review</i><b>test-reviewer</b><span>Checks a change against the project's steering before merge. Read-only.</span></a>
<a class="card" href="agents/catalogue.html#test-runner"><i>Run</i><b>test-runner</b><span>Runs by tag, name or feature, locally or on a farm, and summarises.</span></a>
<a class="card" href="agents/catalogue.html#failure-analyst"><i>Triage</i><b>failure-analyst</b><span>Classifies each failure from evidence. Never edits.</span></a>
<a class="card" href="agents/catalogue.html#locator-healer"><i>Heal</i><b>locator-healer</b><span>Fixes locators and waits with evidence, logs every heal, proves it.</span></a>
<a class="card" href="agents/catalogue.html#device-farm-engineer"><i>Scale</i><b>device-farm-engineer</b><span>Device matrix, cloud farm configs and CI workflows.</span></a>
<a class="card" href="agents/catalogue.html#exploratory-tester"><i>Explore</i><b>exploratory-tester</b><span>Plays a persona on a device, finds what no script checks, turns bugs into regression candidates.</span></a>
</div>

## What is in the kit

| Folder | What it holds |
|---|---|
| `kit/.kiro/agents/` | The eight agents: prompt, tools, the steering each reads, and what each may write and run |
| `kit/.kiro/steering/` | 18 steering files: product, tech, structure, secrets, credit discipline, Gherkin, page objects, triage, healing, planning, devices, exploratory testing, workflow gates, accessibility, and run procedures |
| `kit/.kiro/hooks/` | Type check and Cucumber dry run on save, a fixed-sleep check, a secret guard, an app-binary guard, a post-run summary, and four audit hooks (Kiro IDE / CLI v3 format; Kiro CLI V2 copies in `kit/compat/`) |
| `kit/.kiro/harness/` | The harness: audit trail, usage report and context budget (`qz-harness.js`) |
| `kit/aidlc-plugin/qz-mobile-test/` | The same practice as an AI-DLC 2.12 plugin, for teams running AI-DLC |
| `kit/.kiro/specs/` | A spec template (requirements, design, tasks) and a worked sample |
| `kit/.kiro/settings/mcp.json` | The Appium MCP server, off until you turn it on |
| `kit/mobile/` | The starter framework: Appium 2, WebdriverIO 8, Cucumber, TypeScript, an HTML report and Allure, local and farm runners |
| `kit/.github/workflows/` | CI for your test repository: checks on every pull request, smoke on a farm, nightly regression |

## Measured, not claimed

| What you need | Where the kit delivers it |
|---|---|
| **An organised flow** | Plan, author, review, run, triage, heal, with a gate only a person passes: [Workflow gates](workflows/harness.md#orchestration) |
| **Acceptance-criteria gates** | Each stage has exit criteria the agent checks before handing over; a dry run never counts as a pass |
| **One round of questions** | Agents list every gap and ask once, then work; answers go into the decision log |
| **Evaluate, then proceed** | Agents state scope and cost before a full suite, a farm session or a large change, and wait for a yes |
| **Checkpoint and resume** | Long runs save where they are; a new chat resumes without redoing work: [Harness](workflows/harness.md#checkpoint-and-resume) |
| **Two-layer observability** | The audit trail says what happened; the decision log says why, with every question and answer: [Harness](workflows/harness.md#decision-log-why-was-this-done) |
| **10x per agent** | A code map instead of reading the source (20x fewer tokens on the starter), impact-selected runs, flaky history: [10x effectiveness](workflows/effectiveness.md) |
| **Proof of productivity** | `qz-harness.js value` turns the audit log into work produced, hours saved against your baselines, credits per unit of work and run quality: [Harness](workflows/harness.md#value-report) |
| **Fewer credits for the same work** | Lean always-on context with a CI-checked budget, digests instead of raw logs, the smallest run first: [Credit optimisation](workflows/credit-optimization.md) |
| **Orchestration** | Eight single-job agents handing over at human gates, or AWS AI-DLC's conductor with the `qz-mobile-test` plugin: [AI-DLC](reference/aidlc.md) |
| **Observability** | An audit trail of every prompt, write and command, and a usage report per person, agent and tool: [Harness](workflows/harness.md#observability) |
| **Safety and governance** | Permission rules per agent, blocking hooks, gates only a person passes: [Guardrails](workflows/guardrails.md) |
| **Accountability** | Each event names the person and branch; each heal and triage is logged with its evidence |

## Where to go next

<div class="cards">
<a class="card" href="getting-started/quickstart.html"><i>15–30 min</i><b>Quickstart</b><span>Copy the kit into a repo, open it in Kiro, run your first agent.</span></a>
<a class="card" href="getting-started/adopt-existing.html"><i>An hour</i><b>Bring an existing project</b><span>Already have tests and a .kiro folder? Map them onto the kit.</span></a>
<a class="card" href="learning/exercises.html"><i>Labs</i><b>Hands-on labs</b><span>Eight exercises, each with a clear "you are done when".</span></a>
<a class="card" href="reference/troubleshooting.html"><i>Help</i><b>Troubleshooting</b><span>Emulators, simulators, Appium, farms and Kiro itself.</span></a>
</div>
