#!/usr/bin/env node
/**
 * Accessibility check on a saved page source (no device needed).
 *
 *   npm run a11y -- <page-source.xml> [--density 2.75] [--json]
 *
 * Android (uiautomator dump / driver.getPageSource()): clickable nodes with no text,
 * content-desc or label, and touch targets under 48 dp. Pixels are converted with
 * --density (default 2.75; read yours with `adb shell wm density` / 160).
 * iOS (XCUITest page source): buttons, links, cells, switches and fields with no
 * name or label, and touch targets under 44 pt.
 *
 * Exit code 1 when anything is found, so it can gate a CI step.
 * Idea adapted from mobile-agent-testers (MIT, (c) 2026 Pierre Raffalli).
 */
const fs = require('fs');

const args = process.argv.slice(2);
const file = args.find(a => !a.startsWith('--') && args[args.indexOf(a) - 1] !== '--density');
const densityArg = args.indexOf('--density');
const density = densityArg >= 0 ? Number(args[densityArg + 1]) : 2.75;
const asJson = args.includes('--json');
if (!file || !fs.existsSync(file) || !(density > 0)) {
    console.error('Usage: npm run a11y -- <page-source.xml> [--density 2.75] [--json]');
    process.exit(2);
}

const xml = fs.readFileSync(file, 'utf-8');
const attrs = tag => Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map(m => [m[1], m[2]]));
const tags = [...xml.matchAll(/<([\w.]+)(\s[^>]*?)?\/?>/g)].map(m => ({ type: m[1], a: attrs(m[2] || '') }));
const ios = tags.some(t => t.type.startsWith('XCUIElementType'));
const IOS_TAPPABLE = /^XCUIElementType(Button|Link|Cell|Switch|Slider|TextField|SecureTextField|SearchField|SegmentedControl|Tab)$/;
const issues = [];
const where = t => t.a['resource-id'] || t.a.name || t.a.label || t.a.class || t.type;

for (const t of tags) {
    if (ios) {
        if (!IOS_TAPPABLE.test(t.type) || t.a.visible === 'false') continue;
        const w = Number(t.a.width), h = Number(t.a.height);
        if (!(t.a.name || t.a.label)) issues.push({ rule: 'no-accessible-name', element: t.type, at: `${t.a.x},${t.a.y}` });
        if (w > 0 && h > 0 && (w < 44 || h < 44)) issues.push({ rule: 'small-touch-target', element: where(t), size: `${w}x${h} pt`, min: '44x44 pt' });
    } else {
        if (t.a.clickable !== 'true' && t.a['long-clickable'] !== 'true') continue;
        const b = /\[(\d+),(\d+)\]\[(\d+),(\d+)\]/.exec(t.a.bounds || '');
        if (!(t.a.text || t.a['content-desc'] || t.a.hint)) issues.push({ rule: 'no-accessible-name', element: where(t), bounds: t.a.bounds });
        if (b) {
            const w = (b[3] - b[1]) / density, h = (b[4] - b[2]) / density;
            if (w > 0 && h > 0 && (w < 48 || h < 48)) issues.push({ rule: 'small-touch-target', element: where(t), size: `${w.toFixed(0)}x${h.toFixed(0)} dp`, min: '48x48 dp' });
        }
    }
}

if (asJson) console.log(JSON.stringify({ platform: ios ? 'ios' : 'android', issues }, null, 2));
else if (!issues.length) console.log(`No accessibility issues found (${ios ? 'iOS' : 'Android'}).`);
else issues.forEach(i => console.log(`${i.rule}: ${i.element}${i.size ? ` ${i.size} (min ${i.min})` : ''}`));
process.exit(issues.length ? 1 : 0);
