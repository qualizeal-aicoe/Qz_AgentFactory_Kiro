# Test design: <feature>

## Screens and page objects
| Screen | Page object | New or reuse | Locators to verify |
|---|---|---|---|
| <Screen> | `<Screen>Page` | reuse | `<a11y id>` |

## Conditions
| Id | Requirement | Technique | Condition | Platforms | Automate? |
|---|---|---|---|---|---|
| C1 | R1 | equivalence partition | <valid input> | both | yes |
| C2 | R1 | boundary value | <max length> | both | yes |
| C3 | R2 | error guessing | no network | Android | yes |

## Test data (ids in `TestData.ts`)
| Data id | Purpose | Verified against the live app? |
|---|---|---|
| `<id>` | <...> | no |

## Tags
`@<feature>`, `@regression`, `@smoke` for <which>, `@signed-in` for <which>.
