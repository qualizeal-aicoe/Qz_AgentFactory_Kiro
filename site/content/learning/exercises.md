# Hands-on labs

Eight labs, in learning-path order. Each takes 20 to 60 minutes. Do them on a practice repository or a branch.

## Lab 1: make the kit yours

1. Fill in `product.md` for your app. Ask **test-planner**: "From product.md, which features are in scope?" It should
   answer from the file, not guess.
2. Change `APP_PACKAGE`, `APP_ACTIVITY` and `APP_BUNDLE_ID` for your app.
3. Save any `.ts` file under `mobile/src` and watch the type-check hook run.

!!! success "You are done when"
    The planner's answer matches `product.md`, and you saw a hook result after saving.

## Lab 2: plan from a story

1. Pick a real story with three or more acceptance criteria.
2. Ask **test-planner**: "Plan tests for this story" and paste it.
3. Check `design.md`: does every requirement have at least one condition, with a named technique? Is anything
   automated that should be manual, or the other way round?
4. Answer its open questions in chat, and ask it to update the spec.

!!! success "You are done when"
    `requirements.md` uses EARS statements with the ticket's AC ids, and `tasks.md` has one task per scenario.

## Lab 3: author and review

1. Switch to **test-author**: "Work through `.kiro/specs/<feature>/tasks.md`."
2. Watch the dry-run hook on each save. Fix any undefined step it reports (or ask the author to).
3. Switch to **test-reviewer**: "Review the working tree."
4. Fix the blockers it finds, then review again.

!!! success "You are done when"
    `npm run check` passes and the reviewer's verdict is "ready to merge".

## Lab 4: triage and heal a broken run

1. In a page object, break one locator on purpose (change `email-input` to `email-field`). Commit nothing.
2. Ask **test-runner**: "Run the sign-in feature on Android."
3. Ask **failure-analyst**: "Triage the last run." It should classify the failure as *locator changed* and point at
   `FAIL_*.xml`.
4. Ask **locator-healer**: "Heal the locator failures from that triage."

!!! success "You are done when"
    `mobile/reports/heal-log.md` has an entry with the old and new locator, a score, the evidence file, and a passing re-run.

## Lab 5: spot the app bug

1. In `TestData.ts`, pretend the app changed its error text: leave the data as it is but imagine the app now says
   something else. Better, find a real mismatch in your app.
2. Ask **failure-analyst** to triage. It should classify it as a *suspected app bug* and draft a defect.
3. Ask **locator-healer** to "make it pass". It must refuse: expected values and assertions are out of its reach.

!!! success "You are done when"
    You have a drafted defect with expected and actual values and a screenshot, and no assertion was changed.

## Lab 6: a farm run from CI

1. Ask **device-farm-engineer**: "Set up BrowserStack (or your farm) with one Android and one iOS smoke device, and a
   CI workflow that runs @smoke on pull requests."
2. On GitHub, add the secrets: open the repository, **Settings → Secrets and variables → Actions → New repository
   secret**, and add `FARM_USER` and `FARM_KEY`.
3. Upload your build to the farm (its website or API) and add its id as the secret `FARM_APP_ID`.
4. Open a pull request and watch the workflow under the **Actions** tab.

!!! success "You are done when"
    The workflow ran `@smoke` on two farm devices and its report is attached to the run as an artifact.

## Lab 7: teach the kit

1. Think of a failure your team has seen more than twice (a cookie banner, a permission dialog, a slow splash screen).
2. Add it to "Known failure modes" in `failure-triage.md`, with how to recognise it and the fix.
3. Reproduce it, and ask **failure-analyst** to triage. It should name your known failure mode.

!!! success "You are done when"
    The analyst's triage quotes the failure mode you added.

## Lab 8: explore as a persona

1. Pick a persona in `mobile/devices/personas.json` whose language, text size or theme differs most from yours, and
   set the device to match (Settings → Display / Accessibility / Language).
2. Open the app, then ask **exploratory-tester**: "Persona lena, mission explore."
3. Read `mobile/reports/exploratory/lena/report.md`. Save a page source of one screen it flagged and run
   `npm run a11y -- <file>.xml`.
4. Take one major finding to **test-author** as a regression scenario tagged `@regression @found-by-exploration`.

!!! success "You are done when"
    You have a report with numbered screenshots, an `a11y` result for one screen, and one new scenario that fails
    while the bug is there.
