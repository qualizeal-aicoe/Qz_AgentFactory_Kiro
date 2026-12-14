# Use with AI-DLC 2.12

[AI-DLC](https://github.com/awslabs/aidlc-workflows) is AWS's open-source AI-Driven Development Life Cycle: an
engine and a conductor that take work from idea through Inception (spec and plan), Construction (code, build and
test) and Operation, with approval gates, an audit trail and guards. Release 2.12.0 (December 2026) ships it for
Kiro IDE and Kiro CLI, among other tools, and adds team work across repositories and plugins that name the AI-DLC
versions they need.

The Agent Factory fits it two ways. Pick one per project.

| | Standalone kit | AI-DLC plus our plugin |
|---|---|---|
| Who drives | You, switching between the seven agents | AI-DLC's conductor, stage by stage |
| Scope | Mobile test work on an existing app | The whole delivery, with mobile testing inside Build and Test |
| Install | `setup/install-kit.sh` into the test repo | AI-DLC install, then add `kit/aidlc-plugin/qz-mobile-test` |
| Audit | `.kiro/harness/audit/` | AI-DLC's own audit log, plus ours if the kit is also installed |
| Best for | QA teams owning a mobile suite | Product teams building the app with AI-DLC |

## The plugin

`kit/aidlc-plugin/qz-mobile-test/` is an AI-DLC plugin, in the layout AI-DLC's *Authoring a Plugin* guide describes:

```text
qz-mobile-test/
  .aidlc-plugin/plugin.json                       name, version, dependencies: core@>=2.12.0
  agents/qz-mobile-test-agent.md                  the mobile test persona
  knowledge/qz-mobile-test-agent/methodology.md   risk-based planning, locators, waits, triage classes
  contributions/construction/build-and-test.md    two steps added to Build and Test
```

It adds to AI-DLC without changing it: with the plugin off, AI-DLC behaves as bare core. The two steps it adds to
Build and Test are a mobile test plan (`qz-mobile-test-plan`) and a mobile run with triage (`qz-mobile-test-results`).
If the project also has the kit's `mobile/` framework and steering, the agent follows them.

<!-- include: kit/aidlc-plugin/qz-mobile-test/.aidlc-plugin/plugin.json -->

## Running both in one project

The kit and AI-DLC can share `.kiro/`. Our files are named so they do not clash (AI-DLC's start with `aidlc-`, ours
do not), and both use the same hook format for Kiro IDE and Kiro CLI v3 (`*.kiro.hook`). For Kiro CLI V2 use the
`.json` hooks in `kit/compat/kiro-cli-v2/hooks/`, as AI-DLC does for that version.

When both are installed, AI-DLC's guards hold the build to the plan you approved, and ours hold the mobile rules
(secrets, builds in git, sleeps, dry runs). Neither replaces the other's gates.

## What the two share

The ideas line up, which is why the kit sits inside AI-DLC without friction:

| AI-DLC | Agent Factory |
|---|---|
| A person approves each stage's output | A person approves the spec, the merge and every defect |
| Tools for bookkeeping, the model for knowledge | Hooks and scripts for checks and records, agents for the testing craft |
| Rules in layered memory (org, team, project) | Steering files, changed by pull request |
| Sensors check output the same way every time | `npm run check`, the blocking hooks, `check_kit.py` |
| Audit trail of the work | `.kiro/harness/audit/`, heal log, triage table |

## Keeping up with AI-DLC

The plugin names the AI-DLC versions it was built for (`core@>=2.12.0`). When AI-DLC releases, read its
`CHANGELOG.md` for lines marked **Plugins:** or `Breaking for scripts`, run its plugin validation on this folder,
and raise the version in `plugin.json` once it passes.
