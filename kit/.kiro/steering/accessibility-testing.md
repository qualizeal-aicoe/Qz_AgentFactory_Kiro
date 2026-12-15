---
inclusion: manual
description: "Accessibility testing for mobile: WCAG 2.2 AA scope, the requirement-to-scenario flow, and the defect-to-guideline map"
---
# Accessibility testing (WCAG 2.2 AA, mobile)

**Status: scaffold.** The structure, outputs and gates are fixed; the accessibility practice extends the checklists
and the map below. Change them by pull request.

## Flow
a11y-requirement-analyzer (story → accessibility requirements) → **gate: person approves** →
a11y-scenario-generator (requirements → scenarios and manual checks) → test-author (automate what can be) →
runs and `npm run a11y` → wcag-mapper (each defect → guideline, explanation, fix) → **gate: person raises defects**.

## Outputs
| Agent | Writes |
|---|---|
| a11y-requirement-analyzer | `docs/accessibility/<feature>/requirements.md` |
| a11y-scenario-generator | `docs/accessibility/<feature>/scenarios.md` and Gherkin drafts tagged `@a11y` |
| wcag-mapper | `docs/accessibility/<feature>/defects.md` |

## What to cover on every screen (seed checklist)
Screen-reader labels and order (TalkBack, VoiceOver) · touch targets (48 dp / 44 pt) · text scaling to 200 % without
loss · contrast (4.5:1 text, 3:1 large text and controls) · orientation lock · focus not trapped · errors announced
and described in text · no information by colour alone · timeouts adjustable · motion can be turned off.

## Defect-to-guideline map (seed; extend it)
| Symptom | WCAG 2.2 success criterion |
|---|---|
| Control has no accessible name | 4.1.2 Name, Role, Value; 1.1.1 Non-text Content |
| Touch target too small | 2.5.8 Target Size (Minimum) |
| Text cut off at large font | 1.4.4 Resize Text; 1.4.10 Reflow |
| Low contrast text | 1.4.3 Contrast (Minimum) |
| Low contrast icon or border | 1.4.11 Non-text Contrast |
| Reading order wrong | 1.3.2 Meaningful Sequence; 2.4.3 Focus Order |
| Error shown only in red | 1.4.1 Use of Color; 3.3.1 Error Identification |
| Works only in portrait | 1.3.4 Orientation |
| Swipe-only action | 2.5.1 Pointer Gestures; 2.5.7 Dragging Movements |
| Session times out without warning | 2.2.1 Timing Adjustable |

## Rules
- Map each defect to the most specific criterion; list a second only if it also fails. Quote the criterion number and name; never invent one.
- Automated checks find a subset; a manual screen-reader pass is required before claiming AA.
- Severity: blocker if a task cannot be completed with assistive technology, major if it is much harder, minor otherwise.
