# A story to automated tests

<div class="flow"><span>test-planner</span><em>→</em><span class="gate">approve the spec</span><em>→</em><span>test-author</span><em>→</em><span>hooks on save</span><em>→</em><span>test-reviewer</span><em>→</em><span>test-runner</span><em>→</em><span class="gate">merge</span></div>

## 1. Plan (test-planner)

Paste the story. The planner writes `.kiro/specs/<feature>/`:

- `requirements.md`: one EARS line per acceptance criterion (`WHEN ... THE app SHALL ...`), with the AC id and a risk.
- `design.md`: screens and page objects (new or reuse), conditions with their technique, platforms and automate-or-not,
  data ids, tags.
- `tasks.md`: one task per scenario, in build order.

The worked example is `kit/.kiro/specs/sample-sign-in/`.

**Your gate.** Answer the open questions. Check every high-risk condition is automated on every platform it applies to.

## 2. Author (test-author)

"Work through `.kiro/specs/<feature>/tasks.md`." The author ticks tasks as it goes. On every save:

- `typecheck-on-save` runs `tsc --noEmit`,
- `cucumber-dry-run-on-save` reports undefined or ambiguous steps,
- `no-fixed-sleeps-on-save` flags any `pause` without a `// why:` comment.

It writes Gherkin like this, with the data id in the title:

<!-- include: kit/mobile/src/features/sign-in.feature -->

## 3. Review (test-reviewer)

"Review the working tree." Fix blockers, then review again. The verdict goes in your pull request description.

## 4. Run (test-runner)

"Run `@<feature>` on Android", then on iOS. New locators the author could not verify often fail here first; that
is the [run, triage, heal](run-triage-heal.md) loop.

## 5. Merge (you)

Open the pull request on GitHub, check CI is green (the kit's `mobile-checks` workflow runs `npm run check`), and merge.
