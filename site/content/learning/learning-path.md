# Learning path

Five phases take a tester from "what is a Kiro agent" to running the whole loop on a device farm. Each phase says what
you will be able to do, what to read, what to do, and how you know you are done. If you can already pass a phase's
check, skip it.

| Phase | You will | Time |
|---|---|---|
| [1. The idea](#1-the-idea) | Explain steering, agents, hooks and specs, and why the kit splits work into seven agents | 30 minutes |
| [2. Set up](#2-set-up) | Have the kit in a repo with the checks passing | 30 minutes |
| [3. Write tests with agents](#3-write-tests-with-agents) | Take a story through a spec to reviewed, passing tests | Half a day |
| [4. Keep tests healthy](#4-keep-tests-healthy) | Triage a red run and heal it with evidence | Half a day |
| [5. Scale and own it](#5-scale-and-own-it) | Run on a farm in CI, and extend the kit for your project | A day |

## 1. The idea

**You will** be able to say what each Kiro building block does and why the agents are split by job.

- **Read** [How the factory works](../getting-started/concepts.md) and [The seven agents](../agents/catalogue.md).
- **Read** one steering file end to end: `page-objects.md`. Notice it is rules, not code.

!!! success "You are done when"
    You can say in a sentence each what steering, a custom agent, a hook and a spec are, and name two things the
    failure-analyst is not allowed to do.

## 2. Set up

**You will** have the kit in a test repository and open in Kiro.

- **Do** the [Quickstart](../getting-started/quickstart.md) up to step 4.
- **Do** [Lab 1](exercises.md#lab-1-make-the-kit-yours).

!!! success "You are done when"
    `npm run check` passes and `product.md` has no `<...>` left.

## 3. Write tests with agents

**You will** take a story to a spec, then to tests that pass review.

- **Read** [A story to automated tests](../workflows/story-to-tests.md).
- **Do** [Lab 2](exercises.md#lab-2-plan-from-a-story) and [Lab 3](exercises.md#lab-3-author-and-review).

!!! success "You are done when"
    Your spec maps every acceptance criterion to a scenario, the test-reviewer's verdict is "ready to merge", and the
    new scenarios pass on one platform.

## 4. Keep tests healthy

**You will** triage a red run and heal only what an agent should heal.

- **Read** [Run, triage, heal](../workflows/run-triage-heal.md) and the classes table in `failure-triage.md`.
- **Do** [Lab 4](exercises.md#lab-4-triage-and-heal-a-broken-run) and [Lab 5](exercises.md#lab-5-spot-the-app-bug).

!!! success "You are done when"
    You have a heal-log entry with a score and a passing re-run, and you refused (or watched the agent refuse) to
    change an assertion for a suspected app bug.

## 5. Scale and own it

**You will** run on a device farm from CI, and teach the kit something about your project.

- **Read** [Devices, farms and CI](../workflows/devices-and-ci.md) and [Guardrails and governance](../workflows/guardrails.md).
- **Do** [Lab 6](exercises.md#lab-6-a-farm-run-from-ci) and [Lab 7](exercises.md#lab-7-teach-the-kit).

!!! success "You are done when"
    A pull request in your repo runs `@smoke` on a farm with secrets from the repository settings, and you have added
    one known failure mode or rule to the steering and seen an agent use it.
