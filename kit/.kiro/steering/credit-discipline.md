---
inclusion: always
---
# Credit discipline (every agent)

Every turn, tool call and file read spends credits. Do the same work with less.

- Read digests, not raw output: `npm run results` or `node scripts/summarise-results.js --short`, not logs or the whole `results.json`.
- Search before reading: grep a page source or log for the element or error you need; read a file only when the search points there.
- Run the smallest thing that proves the change: `npm run check` first, then one platform and the affected tags; re-run only failed scenarios.
- Batch edits to one file into one write. Do not re-read a file you just wrote.
- One task per chat. Start a new chat for a new task, with the spec or failure id, instead of carrying a long history.
- Stop and ask when you would otherwise guess: a wrong guess costs a whole run.
