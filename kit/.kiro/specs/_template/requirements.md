# Requirements: <feature>

Source: <ticket id and link>  ·  Platforms: <Android, iOS>  ·  Owner: <name>

## Goal
<One sentence: who wants what, and why.>

## Out of scope
- <...>

## Requirements
| Id | Requirement (EARS) | Ticket AC | Risk |
|---|---|---|---|
| R1 | WHEN <trigger> THE app SHALL <response> | AC1 | high |
| R2 | IF <unwanted condition> THEN THE app SHALL <response> | AC2 | medium |

## Edge and failure cases (state each, or why it does not apply)
- Interruptions: no network, slow network, backgrounding, call or notification, app killed and relaunched
- Device state: first launch, permissions denied, dark mode, large text, right-to-left, small screen and tablet
- Data: empty, maximum length, special characters, expired session, change made on another device
- Platform differences between Android and iOS

## Definition of done
Every requirement maps to at least one scenario or a stated manual check; `npm run check` passes; the scenarios run
green on the smoke devices; unverified locators are listed.

## Open questions
- <question for the product owner>
