# Create your own AI-DLC plugin

New scenarios (accessibility, performance, API contract tests, a new device farm) come up all the time. Package each
one as an AI-DLC plugin so it plugs into AI-DLC's stages the same way `qz-mobile-test` does, with its own agent,
knowledge and stage steps, and without editing AI-DLC itself.

## Start from the shipped plugin

Copy `kit/aidlc-plugin/qz-mobile-test/` to `kit/aidlc-plugin/qz-<scenario>/` and change:

| File | What to change |
|---|---|
| `.aidlc-plugin/plugin.json` | `name` (`qz-<scenario>`, never starting with `aidlc`), `version` (start at `0.1.0`), `description`, `dependencies` (`core@>=` the AI-DLC version you tested) |
| `agents/qz-<scenario>-agent.md` | Frontmatter `plugin: qz-<scenario>`; responsibilities, the stages it supports, edge cases and stop rules |
| `knowledge/qz-<scenario>-agent/*.md` | The method the agent follows: checklists, standards, examples |
| `contributions/<phase>/<stage>.md` | `target`, `plugin`, `adds.produces` (artifacts prefixed with the plugin name) and one `## fragment: after-step:N` per step you add |

## Rules that keep a plugin safe

- Add steps after AI-DLC's steps; never replace or reorder them.
- Every artifact you produce is prefixed with the plugin name, so nothing collides with AI-DLC's or another plugin's.
- Each step has exit criteria, records "not executed" when it cannot run, and never passes on a dry run.
- Secrets only as environment variable names.
- Name the AI-DLC versions you tested in `dependencies`; when AI-DLC releases, re-run your plugin on it and raise the
  range only after it passes.

## Check it

Run `python3 tests/check_kit.py`: it checks every plugin's name, semantic version, canonical paths and that every
agent and contribution names its plugin. Then install it in an AI-DLC project and walk one unit through the stage.

## A worked example: accessibility

The accessibility scaffolds (`a11y-requirement-analyzer`, `a11y-scenario-generator`, `wcag-mapper`) work standalone
in Kiro today. To run them inside AI-DLC, create `qz-a11y` with a contribution to Build and Test that adds
"Step 8a: accessibility requirements and scenarios" and "Step 9a: map defects to WCAG", and point its agent at
`accessibility-testing.md` as knowledge.
