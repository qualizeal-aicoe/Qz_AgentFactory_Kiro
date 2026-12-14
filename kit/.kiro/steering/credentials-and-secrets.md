---
inclusion: always
---
# Credentials and secrets

- Signed-in scenarios read account credentials from environment variables named `APP_<ROLE>_EMAIL` and
  `APP_<ROLE>_PASSWORD` (for example `APP_USER_EMAIL`), through `src/helpers/credentials.ts`. Farm keys are `FARM_USER`
  and `FARM_KEY`.
- Never write a real credential into any file: source, feature files, README, steering, hooks, `.env`, logs or reports.
- In docs and examples, use placeholders such as `<email>` and `<password>`.
- Export variables in the user's own shell, or keep them in CI secrets. Do not save a command that contains a value.
- Never print credentials, or attach them to step logs, Allure results or screenshots. Screenshots of sign-in screens
  are masked by `helpers/redaction.ts`.
- If a credential appears in chat, tell the user so they can rotate it.
- `.env` files are gitignored. Ask before creating or editing one. A `.env.example` with placeholders is allowed.
- Test data must be synthetic. Never use real customer, patient or payment data, even in a lower environment.
