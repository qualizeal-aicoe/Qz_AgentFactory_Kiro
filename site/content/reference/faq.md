# FAQ

**Do we have to use the starter framework?**
No. The agents, steering and hooks work with any Appium + WebdriverIO + Cucumber project. Edit `structure.md` and
`tech.md` to describe yours, and adjust the paths in the agents' `permissions` and the hooks' `matcher`. See
[Bring an existing project](../getting-started/adopt-existing.md).

**We use Java / Appium Java client / TestNG. Does this apply?**
The way of working applies (plan from a spec, author, review, run, triage, heal, with gates). The files are written
for TypeScript. Keep the agents and the guardrails, and rewrite `tech.md`, `structure.md`, `page-objects.md` and the
hook commands for your stack.

**Can the agents test on a real phone?**
Yes, through a device farm (`npm run test:farm`), or a phone plugged into your machine: set `ANDROID_UDID` to its
serial. iOS real devices need signing; use the farm.

**Will the agents commit or push?**
No. The rules deny `git commit` and `git push` for the agents that write code, and the test-runner must ask before
any `git` command. You review the diff and commit.

**Where do the credentials go?**
In your shell or your own `mobile/.env` (gitignored) on your machine, and in repository secrets for CI. Never in a
file in git. A hook blocks literal passwords and keys.

**Does any test data or screenshot leave my machine?**
Only what you send yourself: the agents read reports and page sources as part of the conversation with the model,
like any file you open in Kiro. On screens with personal, health or payment data, set `MASK_SCREENSHOTS=1`. Use test
accounts, not real customer accounts.

**What is the Appium MCP server in `.kiro/settings/mcp.json`?**
An optional server that lets an agent drive a live Appium session (inspect a screen, try a locator). It ships
disabled. Turn it on when you want the healer to try candidates against a running app, and only on your machine.

**Why eight agents and not one?**
Each has one job, the context it needs for that job, and permissions that fit it. A reviewer that cannot write
cannot "fix" what it was asked to review; a healer that can only touch page objects cannot hide an app bug by
changing an expected value.

**Can I change an agent?**
Yes, through a pull request to your repo. Keep the permissions at least as strict, and run the kit checks. If the
change would help every team, raise it on this repository.

**How do we update the kit later?**
Run the installer again: it adds new files and lists the ones you already have. Compare those by hand; this
repository's changes are in its pull requests.

**Where do I ask for help?**
Raise an issue on this repository, or ask in the mobile testing team's channel.
