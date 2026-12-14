# Harness: orchestration, observability, governance

The agents do the work; the **harness** is everything around them that makes the work safe, visible and accountable.
It is configuration and a small script, not a platform: it lives in the repo, it is reviewed like code, and it runs on
every machine and in CI the same way.

| Concern | What the harness does | Where |
|---|---|---|
| Orchestration | One job per agent, handed over at fixed points; a person passes each gate | Agents, [workflows](story-to-tests.md), specs |
| Observability | Every prompt, write, command and result recorded; a usage report on demand | Audit hooks, `qz-harness.js report` |
| Safety | Each agent may write and run only what its job needs; secrets and builds are blocked | Permission rules, blocking hooks |
| Governance | Rules in steering, changed only by pull request; CI checks the kit and the tests | Steering, `mobile-checks`, `check_kit.py` |
| Accountability | Each event names the person, branch and session; heals and triage keep their evidence | Audit log, `heal-log.md`, triage table |
| Cost | A context budget checked in CI; credit discipline in every agent's context | `qz-harness.js budget`, `credit-discipline.md` |

## Orchestration

<div class="flow"><span>test-planner</span><em>→</em><span class="gate">you approve the spec</span><em>→</em><span>test-author</span><em>→</em><span>test-reviewer</span><em>→</em><span class="gate">you merge</span><em>→</em><span>test-runner</span><em>→</em><span>failure-analyst</span><em>→</em><span>locator-healer</span></div>

The hand-offs are written into each agent's prompt and into the spec's `tasks.md`, so the next agent starts from a
file, not from a long chat. Agents never call each other: you switch agent at each step, which is also the gate.
Teams running AI-DLC get the same flow under AI-DLC's conductor; see [Use with AI-DLC 2.12](../reference/aidlc.md).

## Observability

Four hooks write one JSON line per event to `.kiro/harness/audit/YYYY-MM-DD.jsonl`:

| Event | Recorded |
|---|---|
| `session-start` | Session id, person (`git config user.name`), branch |
| `human-turn` | That a person sent a prompt: its length and SHA-256, **never the text** |
| `tool-call` | Tool (`write`, `shell`) and target (path or command, secrets masked) |
| `tool-result` | Whether it succeeded |
| `agent-stop` | Turns, tool calls and minutes in the session: the drivers of credit use |

```text
$ node .kiro/harness/qz-harness.js report --days 7      # example output
Agent Factory usage, last 7 days: 23 sessions, 1418 events
  Human turns by person: {"Asha":61,"Ravi":44}
  Tool calls by tool:    {"write":212,"shell":389}
  Test runs: 74   Failed tool results: 58
  Per session: 4.6 turns, 26.1 tool calls (each turn and tool call spends credits)
```

`--json` gives the same for a dashboard. The audit folder is gitignored; to keep it, have CI or a scheduled job copy
it to your log store. The hash lets you prove a prompt was sent at a time, if someone shares the text, without
storing what people typed.

## Safety and governance

See [Guardrails and governance](guardrails.md): what each agent may write and run, what the hooks block, and the
gates only a person passes. In short, guidance lives in steering, enforcement lives in permission rules and hooks,
and changes to either go through a pull request.

## Accountability

| Question | Answer from |
|---|---|
| Who asked for this change, and when? | Audit `human-turn` and `session-start`: person, branch, time |
| What did the agent do? | Audit `tool-call` and `tool-result`, and the git diff |
| Why was this locator changed? | `mobile/reports/heal-log.md`: old and new locator, evidence, score |
| Why did we call this an app bug? | The triage table, with the screenshot and page source it cites |
| Who approved the plan and merged the tests? | The spec's pull request and the test pull request |

## Running the checks

```bash
node .kiro/harness/qz-harness.js budget        # fails if any agent starts with more than 6,000 tokens of context
node .kiro/harness/qz-harness.js report        # usage in the last 7 days
```

Both are plain Node, no packages. The kit's own CI runs `budget` on every pull request through `tests/check_kit.py`.
