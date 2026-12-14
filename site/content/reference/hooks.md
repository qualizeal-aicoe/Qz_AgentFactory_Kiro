# Hooks

A hook is a file in `.kiro/hooks/` that runs a command when something happens: you send a prompt, an agent is about
to write a file or run a command, a tool finished, a file was edited, or the agent stopped. The kit ships ten.

The hooks come in the format Kiro IDE 1.x and Kiro CLI v3 read, `*.kiro.hook`, which is also what AI-DLC 2.12 ships
for Kiro. For Kiro CLI V2 (`kiro-cli --v2`), the same hooks are in `kit/compat/kiro-cli-v2/hooks/*.json`: copy those
into `.kiro/hooks/` instead. `tests/check_kit.py` keeps the two sets identical.

| `when.type` | When | Effect |
|---|---|---|
| `promptSubmit` | You send a prompt | Output goes into the agent's context |
| `preToolUse` | Before an agent writes (`toolTypes: ["write"]`) or runs a command (`["shell"]`) | Non-zero exit **blocks** the action; stderr goes to the agent |
| `postToolUse` | After the tool ran | Output goes into the agent's context |
| `fileEdited` | A file matching `patterns` (globs) is saved | Output goes into the agent's context |
| `agentStop` | The agent finished its turn | Recorded |

Hook commands run from the workspace root, which is why the commands start with `cd mobile`.

## The ten hooks

| Hook | When | Does |
|---|---|---|
| `block-credentials-in-files` | preToolUse · write | Blocks literal passwords, secrets, tokens and keys, private key blocks and AWS key ids |
| `block-app-binaries-in-git` | preToolUse · shell | Blocks adding or committing builds, reports and screenshots, and `git add -A` / `.` |
| `typecheck-on-save` | fileEdited · `mobile/src`, `mobile/config` `.ts` | `npx tsc --noEmit` |
| `cucumber-dry-run-on-save` | fileEdited · features, steps, support | `npm run dry-run`: undefined and ambiguous steps |
| `no-fixed-sleeps-on-save` | fileEdited · page objects, steps, support | `node scripts/lint-sleeps.js` |
| `triage-after-run` | postToolUse · shell | After `npm run test:*`, a one-line summary per failure |
| `qz-audit-prompt` | promptSubmit | Audit: who sent a prompt, when (length and hash, never the text); opens the session |
| `qz-audit-tool-call` | preToolUse · write, shell | Audit: what the agent is about to write or run, secrets masked. Never blocks |
| `qz-audit-tool-result` | postToolUse · write, shell | Audit: whether it succeeded |
| `qz-audit-stop` | agentStop | Audit: closes the session with its turn and tool-call counts |

The four audit hooks feed the harness; see [Harness: orchestration, observability, governance](../workflows/harness.md).

## What the credentials hook allows

It looks for an assignment of a literal value to a name that ends in `PASSWORD`, `SECRET`, `TOKEN`, `_KEY` or
`ACCESS_KEY`. These pass:

```text
APP_USER_PASSWORD=<password>              placeholder in angle brackets
password: process.env.APP_USER_PASSWORD   read from the environment
FARM_KEY: ${{ secrets.FARM_KEY }}         CI secret
```

This is blocked:

```text
export APP_USER_PASSWORD="hunter2secret"
```

If it blocks something that is not a secret, rename the variable or move the value to the environment; do not
weaken the hook.

## The hook files, as shipped

<!-- include: kit/.kiro/hooks/block-credentials-in-files.kiro.hook as json -->

<!-- include: kit/.kiro/hooks/block-app-binaries-in-git.kiro.hook as json -->

<!-- include: kit/.kiro/hooks/typecheck-on-save.kiro.hook as json -->

<!-- include: kit/.kiro/hooks/cucumber-dry-run-on-save.kiro.hook as json -->

<!-- include: kit/.kiro/hooks/no-fixed-sleeps-on-save.kiro.hook as json -->

<!-- include: kit/.kiro/hooks/triage-after-run.kiro.hook as json -->

<!-- include: kit/.kiro/hooks/qz-audit-prompt.kiro.hook as json -->

<!-- include: kit/.kiro/hooks/qz-audit-tool-call.kiro.hook as json -->

<!-- include: kit/.kiro/hooks/qz-audit-tool-result.kiro.hook as json -->

<!-- include: kit/.kiro/hooks/qz-audit-stop.kiro.hook as json -->

## Testing a hook change

`tests/check_kit.py` in this repository runs the blocking hooks against cases that must pass and cases that must be
blocked, checks the audit log keeps no secret or prompt text, and checks both hook formats match. CI runs it on
every pull request.
