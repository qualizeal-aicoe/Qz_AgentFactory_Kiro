# Credit optimisation

Kiro spends credits on what the model reads and writes. In a test team, most of it goes on three things: context that
loads before you type, raw output read whole (logs, page sources, reports), and runs bigger than needed. The kit cuts
all three by design.

## 1. Pay for less context before the first message

Every chat loads the `always` steering and the agent's own resources. The kit keeps that small and checks it:

- Four short `always` files (product, tech, structure, secrets) plus `credit-discipline.md`, about 1,700 tokens.
- Everything else loads only when it applies: `fileMatch` files for the kind of file you are editing, `auto` files
  when the request needs them, `manual` playbooks when you call them.
- `node .kiro/harness/qz-harness.js budget` prints each agent's starting context and fails above 6,000 tokens, in
  CI too, so the kit cannot quietly grow.

```text
Always-included steering: ~1800 tokens   (example output) (credentials-and-secrets.md, credit-discipline.md, product.md, ...)
  failure-analyst.md         ~ 3900 tokens before the first message
  locator-healer.md          ~ 4400 tokens before the first message
Within budget (6000 tokens).
```

## 2. Read digests, not raw output

| Instead of | The agents use | Saves |
|---|---|---|
| A full Appium or WDIO log | `triage-after-run` hook: one line per failure | Most of a run's tokens |
| The whole `results.json` | `npm run results` / `summarise-results.js --short` | |
| A whole page source | A search for the element or its neighbours | A page source is often 20–100 KB |
| Re-reading a file it just wrote | Nothing: `credit-discipline.md` forbids it | |

## 3. Run the smallest thing that proves the change

`npm run check` costs no device time and catches undefined steps and type errors in seconds. Then one platform with
the affected tags; then only the failed scenarios; the full matrix runs on the farm overnight, not in a chat.

## 4. Keep chats short and single-purpose

One task per chat, started from a file (the spec, the failure id), not from a long history. The usage report shows
turns and tool calls per session; a rising average is the first sign a team is carrying context it does not need.

## 5. Pick the model for the job

In Kiro's model picker, use a smaller or Auto model for running, summarising and simple edits (test-runner,
failure-analyst first pass), and the strongest model for planning and healing, where a wrong answer costs a re-run.

## Measure it

Take a baseline week with `qz-harness.js report --json`, then compare: tool calls per session, test runs per
merged scenario, and failed tool results. Pair it with the Kiro credit usage your account shows for the same period.
These are the numbers to put in front of a client, from their own runs, not estimates.
