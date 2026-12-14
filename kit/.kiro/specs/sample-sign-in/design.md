# Test design: sign in

## Screens and page objects
| Screen | Page object | New or reuse | Locators to verify |
|---|---|---|---|
| Sign in | `SignInPage` | reuse (starter) | `email-input`, `password-input`, `sign-in-button`, `sign-in-error` |
| Home | `HomePage` | reuse (starter) | `home-greeting` |

## Conditions
| Id | Requirement | Technique | Condition | Platforms | Automate? |
|---|---|---|---|---|---|
| C1 | R1 | equivalence partition | valid account | both | yes |
| C2 | R2 | equivalence partition | wrong password | both | yes |
| C3 | R3 | decision table | email only / password only / both empty | both | yes |
| C4 | R4 | error guessing | airplane mode before tapping Sign in | Android | yes (`@android`) |
| C5 | R1 | error guessing | large font size | both | manual (`@manual`) |

## Test data
| Data id | Purpose | Verified? |
|---|---|---|
| `valid-user` | account from `APP_USER_EMAIL` / `APP_USER_PASSWORD` | yes |
| `wrong-password` | registered email, wrong password | yes |

## Tags
`@sign-in`, `@regression`; C3 is `@smoke`; C1 is `@signed-in`.
