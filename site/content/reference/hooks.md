# Hooks

A hook is a JSON file in `.kiro/hooks/` that runs a command when something happens: before or after a tool runs, or
when you save a file. The kit ships six.

| Trigger | When | Exit code |
|---|---|---|
| `PreToolUse` | Before an agent writes a file (`matcher: "write"`) or runs a command (`"shell"`) | Non-zero **blocks** the action; what the hook prints on stderr goes to the agent |
| `PostToolUse` | After the tool ran | Output goes into the agent's context |
| `PostFileSave` | After a file matching `matcher` (a regular expression on the path) is saved | Output goes into the agent's context |

`timeout` is in seconds. Hook commands run from the workspace root, which is why the commands start with `cd mobile`.

## The six hooks

| Hook | Trigger | Does |
|---|---|---|
| `block-credentials-in-files` | PreToolUse · write | Blocks literal passwords, secrets, tokens and keys, private key blocks and AWS key ids |
| `block-app-binaries-in-git` | PreToolUse · shell | Blocks adding or committing builds, reports and screenshots, and `git add -A` / `.` |
| `typecheck-on-save` | PostFileSave · `mobile/(src\|config)/*.ts` | `npx tsc --noEmit` |
| `cucumber-dry-run-on-save` | PostFileSave · features, steps, support | `npm run dry-run`: undefined and ambiguous steps |
| `no-fixed-sleeps-on-save` | PostFileSave · page objects, steps, support | `node scripts/lint-sleeps.js` |
| `triage-after-run` | PostToolUse · shell | After `npm run test:*`, a one-line summary per failure |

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

<!-- include: kit/.kiro/hooks/block-credentials-in-files.json -->

<!-- include: kit/.kiro/hooks/block-app-binaries-in-git.json -->

<!-- include: kit/.kiro/hooks/typecheck-on-save.json -->

<!-- include: kit/.kiro/hooks/cucumber-dry-run-on-save.json -->

<!-- include: kit/.kiro/hooks/no-fixed-sleeps-on-save.json -->

<!-- include: kit/.kiro/hooks/triage-after-run.json -->

## Testing a hook change

`tests/check_kit.py` in this repository runs every hook command against cases that must pass and cases that must
be blocked. Add a case there when you change a hook; CI runs it on every pull request.
