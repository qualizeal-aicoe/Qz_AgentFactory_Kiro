#!/usr/bin/env node
/** Flags fixed sleeps (browser.pause, driver.pause, setTimeout-based waits) that have no `// why:` comment on the same line. */
const fs = require('fs');
const path = require('path');

const roots = ['src/pageobjects', 'src/steps', 'src/support'].map(d => path.join(__dirname, '..', d));
const SLEEP = /\b(browser|driver)\.pause\(|new Promise\(\s*\(?\s*r(esolve)?\s*\)?\s*=>\s*setTimeout/;
const found = [];
const walk = dir => fs.existsSync(dir) && fs.readdirSync(dir, { withFileTypes: true }).forEach(e => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return walk(p);
    if (!p.endsWith('.ts')) return;
    fs.readFileSync(p, 'utf-8').split('\n').forEach((line, i) => {
        if (SLEEP.test(line) && !/\/\/\s*why:/i.test(line)) found.push(`${path.relative(path.join(__dirname, '..'), p)}:${i + 1}: ${line.trim()}`);
    });
});
roots.forEach(walk);
if (found.length) {
    console.error(`Fixed sleeps without a "// why:" comment (use an explicit wait instead):\n${found.join('\n')}`);
    process.exit(1);
}
console.log('No unexplained fixed sleeps.');
