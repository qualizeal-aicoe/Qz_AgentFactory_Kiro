# Kiro for mobile QA, by QualiZeal

A production kit for testers, test automation engineers and QA engineers who use Kiro on Android and iOS apps:
eight single-job agents that plan, write, review, run, triage, heal and explore Appium tests, with a person at every
gate, guardrails on every write and command, an audit trail, a context budget that keeps credit use down, and a value
report that measures the hours saved from the audit log. It runs on its own in Kiro and inside AWS
[AI-DLC 2.12](https://github.com/awslabs/aidlc-workflows) as the `qz-mobile-test` plugin, adding mobile QA to AI-DLC's
Build and Test stage.

Licensed by QualiZeal: see [LICENSE](LICENSE).

**Read the guide:** the webpage is built from `site/` and published to GitHub Pages from `main`
(Learning path, Hands-on labs, Workflows, Reference).

## What is here

| Folder | What it holds |
|---|---|
| `kit/.kiro/agents/` | test-planner, test-author, test-reviewer, test-runner, failure-analyst, locator-healer, device-farm-engineer |
| `kit/.kiro/steering/` | 16 steering files: the app, stack, layout, secrets, credit discipline, and the testing rules and playbooks |
| `kit/.kiro/hooks/` | 10 hooks (Kiro IDE / Kiro CLI v3 format): secret and app-binary guards, checks on save, post-run triage, audit |
| `kit/.kiro/harness/` | `qz-harness.js`: audit trail, usage report, context budget |
| `kit/.kiro/specs/` | Spec template and a worked sign-in sample |
| `kit/mobile/` | Starter framework: Appium 2, WebdriverIO 8, Cucumber, TypeScript, reports, local and farm runners |
| `kit/.github/workflows/` | The team repo's CI: checks on every PR, smoke on a device farm, nightly regression |
| `kit/aidlc-plugin/qz-mobile-test/` | The same practice as an AI-DLC 2.12 plugin |
| `kit/compat/kiro-cli-v2/` | The hooks in the Kiro CLI V2 format |
| `setup/` | `install-kit.sh` / `install-kit.ps1`: copy the kit into a test repo, never overwriting |
| `site/` | The team guide (Markdown + a small static builder) |
| `tests/check_kit.py` | Checks the kit: agents, hooks, harness, plugin, budget, and that no client names leak |

## Use it

1. Download the repository (**Code** > **Download ZIP** on GitHub), and copy `kit/.kiro`, `kit/mobile` and
   `kit/.github` into the root of your test repository.
2. Fill in `.kiro/steering/product.md`.
3. Open the folder in Kiro, pick an agent, and follow the Quickstart in the guide.

## Change it

Edit `kit/` or `site/content/`, then open a pull request. CI runs `tests/check_kit.py`, the framework's
`npm run check`, and a strict build of the guide.

## Credits

The persona-based exploratory testing (the exploratory-tester agent, its steering, `personas.json` and the
`npm run a11y` check) is adapted from [mobile-agent-testers](https://github.com/pierridotite/mobile-agent-testers),
MIT licence. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
