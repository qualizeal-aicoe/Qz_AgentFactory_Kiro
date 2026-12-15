# Bring an existing project

Most teams already have a framework and some Kiro setup. You do not need to replace either. Take the kit's agents,
hooks and steering, and point them at what you have.

## Map what you have onto the kit

| You have | The kit has | What to do |
|---|---|---|
| `test-author`, `test-runner`, `failure-analyst` agents | the same names | Diff yours against the kit's. Keep your project facts in steering, not in the agent. |
| A `maintainer` agent | `locator-healer` | Same job, with a scoring procedure (`locator-healing.md`) and a heal log. Rename, or keep both for a while. |
| No planner, reviewer or farm agent | `test-planner`, `test-reviewer`, `device-farm-engineer` | Copy them in. They work with any Cucumber + WebdriverIO project. |
| `product.md`, `tech.md`, `structure.md` | the same, as templates | Keep yours. They are the most project-specific files you own. |
| `credentials-and-secrets.md` with app-specific variable names | `APP_<ROLE>_EMAIL` / `_PASSWORD` | Keep your names, or move to the role pattern in `helpers/credentials.ts`. Update the steering to match. |
| `failure-triage.md` with your known failure modes | a general one | Keep your known failure modes; they are gold. Add the kit's classes table and "who fixes" column. |
| Typecheck and dry-run hooks | the same, plus three | Add `no-fixed-sleeps-on-save`, `block-app-binaries-in-git`, `triage-after-run`. |
| A "confirm before editing .env" hook | `ask` / `deny` permission rules on `.env` in each agent | Kiro documents `permissionDecision` on Pre Tool Use as not deciding anything; the permission rules do. |
| `reports/html-nice/results.json` | `reports/results/results.json` | Either change the paths in the steering and agents to yours, or adopt the kit's results writer. Agents only need one place, written down. |

## Order of work

1. Copy `kit/.kiro/hooks/` and run `python -I tests/check_kit.py` from the kit to see the hook checks pass.
2. Copy the three new agents and the steering they name (`test-planning.md`, `locator-healing.md`, `device-farms.md`).
3. Merge the shared steering file by file. Keep your product facts. Take the kit's structure where yours has none.
4. Replace paths: search the `.kiro` folder for `reports/results` and `mobile/` and change them if your layout differs.
5. Try each agent once on real work (the [labs](../learning/exercises.md) are a good script).

!!! warning "Before you copy anything from a client repository"
    Client names, app names, URLs, package ids, account variable names and test data stay in the client's repository.
    This kit's CI fails on names it was generalised from, and you should keep a list like it for your client.

## Layer your repository on the kit

Take this repository as the base and add your project on top. Your tests keep working exactly as they do today: the
kit changes no functional behaviour, and the harness adds only hooks and a script.

1. On GitHub, open this repository and use **Use this template** (or download the `kit/` folder), then copy your
   existing test project into `mobile/` next to the starter, keeping your own `features/`, `steps/` and `pageobjects/`.
2. Merge `.gitignore`: keep every line from both files. The harness lines (`.kiro/harness/audit/`, `.session.json`,
   `checkpoints/`) must stay.
3. Merge `.kiro/settings/mcp.json`: keep your own servers, and add the Appium entry only if you want live page
   sources. Secrets stay as `${VAR}`, never values.
4. Keep your own steering files; where one overlaps a kit file (for example your Gherkin rules), merge the rules into
   the kit file so each rule lives once.
5. Open the folder in Kiro and ask any agent: "Compare this repository with the kit's steering and list the gaps,
   most important first. Ask me everything you need in one message." Fix the gaps by pull request.
6. Run `python3 tests/check_kit.py` (if you kept it) and `cd mobile && npm run check`.
