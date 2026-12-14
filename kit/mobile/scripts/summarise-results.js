#!/usr/bin/env node
/**
 * Reads reports/results/results.json and prints totals and failures.
 *   --short        one line per failure (used by the triage-after-run hook)
 *   --rerun-name   prints a --name expression that matches only the failed scenarios
 */
const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, '..', 'reports', 'results', 'results.json');
if (!fs.existsSync(file)) { console.log('No results yet: run the tests first.'); process.exit(0); }
const records = JSON.parse(fs.readFileSync(file, 'utf-8'));
const failed = records.filter(r => r.status === 'failed');
const flaky = records.filter(r => r.status === 'passed' && (r.attempts ?? 1) > 1);
const escape = s => s.replace(/[[\]().*+?^${}\\|]/g, '\\$&');

if (process.argv.includes('--rerun-name')) {
    console.log(failed.map(r => escape(r.title)).join('|'));
    process.exit(0);
}
console.log(`Results: ${records.length} scenarios · ${records.length - failed.length} passed · ${failed.length} failed · ${flaky.length} passed only on retry`);
for (const r of failed) {
    const step = (r.steps ?? []).find(s => s.status === 'failed');
    console.log(process.argv.includes('--short')
        ? `✗ ${r.title} — ${(r.error ?? '').split('\n')[0]}`
        : `\n✗ ${r.title}\n  first failed check: ${step?.name ?? '(none recorded)'}\n  error: ${(r.error ?? '').split('\n')[0]}\n  screenshot: ${r.screenshot ?? '(none)'}`);
}
for (const r of flaky) console.log(`~ flaky (passed on attempt ${r.attempts}): ${r.title}`);
if (failed.length) console.log('\nNext: ask the failure-analyst agent to triage these.');
