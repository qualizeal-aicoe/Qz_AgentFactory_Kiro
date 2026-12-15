# Use with AI-DLC 2.12

[AI-DLC](https://github.com/awslabs/aidlc-workflows) is AWS's open-source AI-Driven Development Life Cycle: an
engine and a conductor that take work from idea through Inception (spec and plan), Construction (code, build and
test) and Operation, with approval gates, an audit trail and guards. Release 2.12.0 (December 2026) ships it for
Kiro IDE and Kiro CLI, among other tools, and adds team work across repositories and plugins that name the AI-DLC
versions they need.

## Built on AI-DLC, not beside it

AWS defines the life cycle; this kit makes its Build and Test stage deliver for mobile. It is an agent factory
built on AI-DLC, not plain AI-DLC and not a classic STLC: single-job agents with gates, a decision log, checkpoints
and a value report, running inside AI-DLC's stages. Everything here follows
AI-DLC's own model (a person approves each stage, tools keep the records, rules live in versioned files) and ships
in AI-DLC's own plugin format, so a project that adopts AI-DLC gets mobile QA without a second process. When AWS
ships a new AI-DLC release, the plugin's declared range (`core@>=2.12.0`) and the kit's CI tell you what to
re-check: see [Keeping up with AI-DLC](#keeping-up-with-ai-dlc).

What the kit adds on top of AI-DLC, for mobile:

- A risk-based mobile test plan with edge and failure cases (interruptions, device state, data limits, platform differences) for every unit with a mobile surface.
- Appium automation on Android and iOS to a fixed standard, run on emulators, simulators or a device farm.
- Evidence-based triage that never weakens an assertion, and locator healing with a logged score for every change.
- Persona exploratory runs and accessibility checks, with every major bug turned into a regression scenario.
- A value report that measures the hours and credits saved, per unit of work.

The kit fits AI-DLC two ways. Pick one per project.

| | Standalone kit | AI-DLC plus our plugin |
|---|---|---|
| Who drives | You, switching between the eight agents | AI-DLC's conductor, stage by stage |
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

| AI-DLC | This kit |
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
