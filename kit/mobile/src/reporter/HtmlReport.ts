import fs from 'fs';
import path from 'path';
import type { TestRecord } from './ResultsWriter';

const OUT = path.resolve(__dirname, '../../reports/extent/report.html');
const esc = (s = '') => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string));

/** A single self-contained HTML report: totals, then each scenario with its checks and failure screenshots embedded. */
export function writeHtmlReport(records: TestRecord[]): void {
    const meta = readMeta();
    const img = (rel?: string) => {
        if (!rel) return '';
        const abs = path.resolve(path.dirname(OUT), '../results', rel);
        return fs.existsSync(abs) ? `<img alt="screenshot" src="data:image/png;base64,${fs.readFileSync(abs).toString('base64')}">` : '';
    };
    const rows = records.map(r => `
<details class="${r.status}"${r.status === 'failed' ? ' open' : ''}>
<summary><b>${r.status.toUpperCase()}</b> ${esc(r.title)} <small>${(r.durationMs / 1000).toFixed(1)} s · attempt ${r.attempts}</small></summary>
<ol>${r.steps.map(s => `<li class="${s.kind === 'info' ? 'info' : s.status}">${esc(s.name)}${s.details ? ` <i>${esc(s.details)}</i>` : ''}${img(s.screenshot)}</li>`).join('')}</ol>
${r.error ? `<pre>${esc(r.error)}</pre>` : ''}${img(r.screenshot ? path.relative(path.resolve(path.dirname(OUT), '../results'), r.screenshot) : undefined)}
</details>`).join('');
    const failed = records.filter(r => r.status === 'failed').length;
    const html = `<!doctype html><html lang="en"><meta charset="utf-8"><title>Mobile test report</title>
<style>body{font:14px system-ui,sans-serif;margin:2rem;max-width:1100px}details{border:1px solid #ddd;border-radius:8px;margin:.5rem 0;padding:.5rem 1rem}
.passed>summary b{color:#137333}.failed>summary b{color:#c5221f}li.failed{color:#c5221f}li.info{color:#666}img{display:block;max-height:420px;margin:.5rem 0;border:1px solid #ccc}pre{white-space:pre-wrap;background:#f6f6f6;padding:.5rem}</style>
<h1>Mobile test report</h1><p>${records.length} scenarios · ${records.length - failed} passed · ${failed} failed · ${esc(meta)}</p>${rows}</html>`;
    fs.mkdirSync(path.dirname(OUT), { recursive: true });
    fs.writeFileSync(OUT, html);
}

function readMeta(): string {
    try {
        const m = JSON.parse(fs.readFileSync(path.resolve(path.dirname(OUT), '../results/run-meta.json'), 'utf-8'));
        return `${m.platformName} ${m.platformVersion ?? ''} · ${m.deviceName ?? ''}`;
    } catch { return new Date().toISOString(); }
}
