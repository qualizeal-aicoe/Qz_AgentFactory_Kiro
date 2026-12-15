#!/usr/bin/env node
/**
 * QualiZeal harness for Kiro mobile QA: audit trail, usage and value reports, and the context budget.
 * Hooks call it with the event Kiro sends on stdin (JSON); people call `report` and `budget` themselves.
 *
 *   node .kiro/harness/qz-harness.js session|turn|tool|done|stop     (from hooks; never blocks: exit 0)
 *   node .kiro/harness/qz-harness.js report [--days 7] [--json]       who did what, with which agent, how much
 *   node .kiro/harness/qz-harness.js budget [--max 6000]              tokens every chat pays before you type
 *   node .kiro/harness/qz-harness.js value [--days 30] [--md f.md]    work produced, hours saved, credits, quality
 *   node .kiro/harness/qz-harness.js decision --what .. --why .. [--q .. --a ..]   log a decision and its reasoning
 *   node .kiro/harness/qz-harness.js why <words>                      why was this done? search the decision log
 *   node .kiro/harness/qz-harness.js checkpoint --name t --done .. --next ..  /  resume [t]   long runs
 *
 * The audit log is one JSON line per event in .kiro/harness/audit/YYYY-MM-DD.jsonl (gitignored by default; ship it
 * to your log store from CI if your client needs it kept). It never stores prompt text or file contents: a prompt is
 * kept as its length and SHA-256, a command with anything that looks like a secret masked.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execSync } = require('child_process');

const ROOT = process.cwd();
const KIRO = path.join(ROOT, '.kiro');
const AUDIT = path.join(KIRO, 'harness', 'audit');
const STATE = path.join(KIRO, 'harness', '.session.json');
const SECRET = /((?:PASSWORD|SECRET|TOKEN|_KEY|ACCESS_KEY|AUTHORIZATION)[A-Z0-9_]*["']?\s*[:=]\s*)("[^"]*"|'[^']*'|\S+)/gi;

const mask = s => String(s ?? '').replace(SECRET, '$1***').replace(/AKIA[0-9A-Z]{16}/g, 'AKIA***').slice(0, 300);
const sha = s => crypto.createHash('sha256').update(String(s)).digest('hex').slice(0, 16);
const tokens = chars => Math.round(chars / 4);   // rough: ~4 characters per token for English and code

function sh(cmd) { try { return execSync(cmd, { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { return ''; } }
function readStdin() {
    if (process.stdin.isTTY) return {};
    try { const raw = fs.readFileSync(0, 'utf-8'); return raw.trim() ? JSON.parse(raw) : {}; } catch { return {}; }
}
function actor() { return process.env.QZ_ACTOR || sh('git config user.name') || process.env.USER || process.env.USERNAME || 'unknown'; }
function session() {
    try { return JSON.parse(fs.readFileSync(STATE, 'utf-8')); } catch { return null; }
}
function write(entry) {
    fs.mkdirSync(AUDIT, { recursive: true });
    const line = JSON.stringify({ ts: new Date().toISOString(), ...entry }) + '\n';
    fs.appendFileSync(path.join(AUDIT, `${entry.ts?.slice(0, 10) ?? new Date().toISOString().slice(0, 10)}.jsonl`), line);
}
function target(input) {
    const t = input.tool_input ?? {};
    return mask(t.command ?? t.path ?? t.file_path ?? t.paths ?? t.query ?? '');
}

function onEvent(kind) {
    const input = readStdin();
    let s = session();
    const isNew = kind === 'session' || !s;
    if (isNew) {
        s = { id: crypto.randomUUID(), started: new Date().toISOString(), actor: actor(), branch: sh('git rev-parse --abbrev-ref HEAD'), turns: 0, tools: 0 };
        write({ event: 'session-start', session: s.id, actor: s.actor, branch: s.branch, agent: input.agent_name ?? process.env.KIRO_AGENT ?? null });
    }
    if (kind === 'turn') {
        s.turns++;
        const prompt = input.prompt ?? input.user_prompt ?? '';
        write({ event: 'human-turn', session: s.id, actor: s.actor, prompt_chars: prompt.length, prompt_sha: prompt ? sha(prompt) : null });
    } else if (kind === 'tool' || kind === 'done') {
        if (kind === 'tool') s.tools++;
        const resp = input.tool_response ?? {};
        write({ event: kind === 'tool' ? 'tool-call' : 'tool-result', session: s.id, actor: s.actor, tool: input.tool_name ?? null, target: target(input),
                ...(kind === 'done' ? { ok: resp.success ?? (resp.exit_code === undefined ? null : resp.exit_code === 0) } : {}) });
    } else if (kind === 'stop') {
        write({ event: 'agent-stop', session: s.id, actor: s.actor, turns: s.turns, tool_calls: s.tools, minutes: Math.round((Date.now() - Date.parse(s.started)) / 60000) });
    }
    fs.mkdirSync(path.dirname(STATE), { recursive: true });
    if (kind === 'stop') fs.rmSync(STATE, { force: true });   // the next prompt starts a new session
    else fs.writeFileSync(STATE, JSON.stringify(s));
    if (isNew) {
        // Kept short on purpose: this text goes into every chat's context.
        const last = path.join(ROOT, 'mobile', 'reports', 'results', 'results.json');
        if (fs.existsSync(last)) {
            try {
                const r = JSON.parse(fs.readFileSync(last, 'utf-8'));
                const sc = r.scenarios ?? [];
                const failed = sc.filter(x => x.status === 'failed').length;
                console.log(`Last mobile run: ${sc.length} scenarios, ${failed} failed. Details: npm run results (in mobile/).`);
            } catch { /* no summary is fine */ }
        }
    }
    process.exit(0);
}

function readAudit(days) {
    if (!fs.existsSync(AUDIT)) return [];
    const since = Date.now() - days * 86400000;
    return fs.readdirSync(AUDIT).filter(f => f.endsWith('.jsonl')).sort()
        .flatMap(f => fs.readFileSync(path.join(AUDIT, f), 'utf-8').split('\n').filter(Boolean).map(l => { try { return JSON.parse(l); } catch { return null; } }))
        .filter(e => e && Date.parse(e.ts) >= since);
}

function report(args) {
    const days = Number(args[args.indexOf('--days') + 1]) || 7;
    const ev = readAudit(days);
    const by = (key, filter = () => true) => ev.filter(filter).reduce((m, e) => (m[e[key] ?? '-'] = (m[e[key] ?? '-'] ?? 0) + 1, m), {});
    const sessions = ev.filter(e => e.event === 'agent-stop');
    const out = {
        days, events: ev.length,
        sessions: new Set(ev.map(e => e.session)).size,
        human_turns_by_actor: by('actor', e => e.event === 'human-turn'),
        tool_calls_by_tool: by('tool', e => e.event === 'tool-call'),
        failed_tool_results: ev.filter(e => e.event === 'tool-result' && e.ok === false).length,
        test_runs: ev.filter(e => e.event === 'tool-call' && /npm run test:/.test(e.target)).length,
        avg_turns_per_session: sessions.length ? +(sessions.reduce((a, s) => a + s.turns, 0) / sessions.length).toFixed(1) : 0,
        avg_tool_calls_per_session: sessions.length ? +(sessions.reduce((a, s) => a + s.tool_calls, 0) / sessions.length).toFixed(1) : 0,
    };
    if (args.includes('--json')) { console.log(JSON.stringify(out, null, 2)); return; }
    console.log(`Kiro mobile QA usage, last ${days} days: ${out.sessions} sessions, ${out.events} events`);
    console.log(`  Human turns by person: ${JSON.stringify(out.human_turns_by_actor)}`);
    console.log(`  Tool calls by tool:    ${JSON.stringify(out.tool_calls_by_tool)}`);
    console.log(`  Test runs: ${out.test_runs}   Failed tool results: ${out.failed_tool_results}`);
    console.log(`  Per session: ${out.avg_turns_per_session} turns, ${out.avg_tool_calls_per_session} tool calls (each turn and tool call spends credits)`);
}

function frontmatter(file) {
    const m = fs.readFileSync(file, 'utf-8').match(/^---\n([\s\S]*?)\n---/);
    return m ? m[1] : '';
}
function budget(args) {
    const max = Number(args[args.indexOf('--max') + 1]) || 6000;
    const steeringDir = path.join(KIRO, 'steering');
    const steering = fs.existsSync(steeringDir) ? fs.readdirSync(steeringDir).filter(f => f.endsWith('.md')) : [];
    const size = f => fs.statSync(f).size;
    const always = steering.filter(f => /inclusion:\s*always/.test(frontmatter(path.join(steeringDir, f))));
    const base = always.reduce((a, f) => a + size(path.join(steeringDir, f)), 0);
    console.log(`Always-included steering: ~${tokens(base)} tokens (${always.join(', ')})`);
    let worst = 0;
    const agentsDir = path.join(KIRO, 'agents');
    for (const f of fs.existsSync(agentsDir) ? fs.readdirSync(agentsDir).filter(x => x.endsWith('.md')) : []) {
        const file = path.join(agentsDir, f);
        const res = [...frontmatter(file).matchAll(/file:\/\/([\w./-]+)/g)].map(m => path.join(KIRO, '..', m[1]))
            .filter(r => !(path.dirname(r) === steeringDir && always.includes(path.basename(r))));
        const extra = res.reduce((a, r) => a + (fs.existsSync(r) ? size(r) : 0), 0);
        const total = tokens(base + extra + size(file));
        worst = Math.max(worst, total);
        console.log(`  ${f.padEnd(26)} ~${String(total).padStart(5)} tokens before the first message`);
    }
    if (worst > max) { console.error(`Over budget: ${worst} > ${max} tokens. Move rules out of 'always' steering, or split an agent's resources.`); process.exit(1); }
    console.log(`Within budget (${max} tokens).`);
}

/**
 * Value report: what the agents produced, what that work would have cost by hand (baselines in value.json, which
 * you calibrate), what it cost in attended time and credits, and the quality of the runs. Evidence, not a pitch:
 * every number comes from the audit log and is reproducible with the same command.
 */
function value(args) {
    const days = Number(args[args.indexOf('--days') + 1]) || 30;
    const cfgFile = path.join(KIRO, 'harness', 'value.json');
    const cfg = fs.existsSync(cfgFile) ? JSON.parse(fs.readFileSync(cfgFile, 'utf-8')) : { activities: {} };
    const ev = readAudit(days);
    const agentOf = {};
    ev.filter(e => e.event === 'session-start').forEach(e => { agentOf[e.session] = e.agent; });
    const writes = ev.filter(e => e.event === 'tool-call' && /write|edit|create|fs_/i.test(e.tool ?? '') && e.target);
    const acts = {};
    for (const [key, a] of Object.entries(cfg.activities)) {
        let units = 0;
        if (a.match) {
            const re = new RegExp(a.match);
            units = new Set(writes.filter(w => re.test(String(w.target).replace(/\\/g, '/'))).map(w => `${w.session}|${w.target}`)).size;
        } else if (a.agent) {
            units = new Set(ev.filter(e => agentOf[e.session] === a.agent && e.event === 'human-turn').map(e => e.session)).size;
        }
        acts[key] = { label: a.label, units, manual_minutes: units * a.minutes };
    }
    const stops = ev.filter(e => e.event === 'agent-stop');
    const runs = ev.filter(e => e.event === 'tool-result' && /npm run test:/.test(e.target ?? ''));
    const manual = Object.values(acts).reduce((t, a) => t + a.manual_minutes, 0);
    const attended = stops.reduce((t, s) => t + (s.minutes ?? 0), 0);
    const promptChars = ev.filter(e => e.event === 'human-turn').reduce((t, e) => t + (e.prompt_chars ?? 0), 0);
    const out = {
        days, sessions: new Set(ev.map(e => e.session)).size, people: new Set(ev.map(e => e.actor)).size,
        activities: acts,
        effort: { manual_estimate_hours: +(manual / 60).toFixed(1), attended_hours: +(attended / 60).toFixed(1),
                  hours_saved: +((manual - attended) / 60).toFixed(1), speedup: attended ? +(manual / attended).toFixed(1) : null },
        credits: { human_turns: ev.filter(e => e.event === 'human-turn').length, tool_calls: ev.filter(e => e.event === 'tool-call').length,
                   prompt_tokens_typed: tokens(promptChars),
                   tool_calls_per_unit: manual ? +(ev.filter(e => e.event === 'tool-call').length / Math.max(1, Object.values(acts).reduce((t, a) => t + a.units, 0))).toFixed(1) : null },
        quality: { test_runs: runs.length, passed: runs.filter(r => r.ok === true).length, failed: runs.filter(r => r.ok === false).length},
        baselines: path.relative(ROOT, cfgFile),
    };
    const benchFile = path.join(ROOT, 'mobile', 'reports', '.qz', 'bench.json');
    if (fs.existsSync(benchFile)) { try { out.effectiveness = JSON.parse(fs.readFileSync(benchFile, 'utf-8')); } catch { /* ignore */ } }
    if (cfg.currency_per_hour) out.effort.value_saved = Math.round(out.effort.hours_saved * cfg.currency_per_hour);
    if (args.includes('--json')) { console.log(JSON.stringify(out, null, 2)); return; }
    const lines = [
        `# Delivery value, last ${days} days`, '',
        `${out.sessions} agent sessions by ${out.people} people. Baselines: \`${out.baselines}\` (calibrate them to your team before quoting).`, '',
        '| Work produced | Units | Manual estimate (h) |', '|---|---:|---:|',
        ...Object.values(acts).map(a => `| ${a.label} | ${a.units} | ${(a.manual_minutes / 60).toFixed(1)} |`), '',
        `| Effort | Hours |`, '|---|---:|',
        `| Manual estimate | ${out.effort.manual_estimate_hours} |`, `| Attended agent time | ${out.effort.attended_hours} |`,
        `| **Saved** | **${out.effort.hours_saved}**${out.effort.speedup ? ` (${out.effort.speedup}x)` : ''} |`, '',
        `Credits: ${out.credits.human_turns} prompts, ${out.credits.tool_calls} tool calls, ~${out.credits.prompt_tokens_typed} tokens typed` +
            (out.credits.tool_calls_per_unit !== null ? `, ${out.credits.tool_calls_per_unit} tool calls per unit of work.` : '.'),
        `Quality: ${out.quality.test_runs} test runs (${out.quality.passed} passed, ${out.quality.failed} failed).`,
        ...(out.effectiveness ? ['', `Measured effectiveness (npm run bench, ${out.effectiveness.measured.slice(0, 10)}):`,
            `- Context an agent reads: ${out.effectiveness.context.before_tokens} -> ${out.effectiveness.context.after_tokens} tokens (${out.effectiveness.context.reduction}x less)`,
            `- Scenarios a one-file change runs: ${out.effectiveness.impact.avg_selected_per_single_file_change} of ${out.effectiveness.impact.scenarios_total} (${out.effectiveness.impact.reduction}x fewer)`] : []),
    ];
    const md = lines.join('\n') + '\n';
    const mdAt = args.indexOf('--md');
    if (mdAt >= 0 && args[mdAt + 1]) { fs.writeFileSync(args[mdAt + 1], md); console.log(`Wrote ${args[mdAt + 1]}`); } else process.stdout.write(md);
}

/**
 * Decision log (the second observability layer): why something was done, and the clarifying questions and answers
 * behind it. Agents call `decision` when they choose between options, skip something, or get an answer from a person.
 * `why <words>` searches it later. Text is masked for secrets like everything else.
 */
const DECISIONS = path.join(KIRO, 'harness', 'decisions.jsonl');
function opt(args, name) { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; }
function decision(args) {
    const what = opt(args, '--what'), why = opt(args, '--why');
    if (!what || !why) { console.error('Usage: decision --what "<decision>" --why "<reason>" [--q "<question>" --a "<answer>"] [--agent name] [--ref spec/file]'); process.exit(2); }
    const s = session();
    const entry = { ts: new Date().toISOString(), session: s?.id ?? null, actor: actor(), agent: opt(args, '--agent') ?? process.env.KIRO_AGENT ?? null,
                    what: mask(what), why: mask(why), q: opt(args, '--q') ? mask(opt(args, '--q')) : undefined, a: opt(args, '--a') ? mask(opt(args, '--a')) : undefined,
                    ref: opt(args, '--ref') ?? undefined };
    fs.mkdirSync(path.dirname(DECISIONS), { recursive: true });
    fs.appendFileSync(DECISIONS, JSON.stringify(entry) + '\n');
    console.log('Decision logged.');
}
function why(args) {
    const words = args.filter(a => !a.startsWith('--')).map(w => w.toLowerCase());
    const all = fs.existsSync(DECISIONS) ? fs.readFileSync(DECISIONS, 'utf-8').split('\n').filter(Boolean).map(l => JSON.parse(l)) : [];
    const hits = all.filter(d => words.every(w => JSON.stringify(d).toLowerCase().includes(w)));
    if (!hits.length) { console.log('No decision matches. Try fewer words.'); return; }
    for (const d of hits.slice(-20)) {
        console.log(`${d.ts.slice(0, 16)} ${d.actor}${d.agent ? ` (${d.agent})` : ''}: ${d.what}\n  why: ${d.why}${d.q ? `\n  asked: ${d.q}\n  answer: ${d.a ?? '-'}` : ''}${d.ref ? `\n  ref: ${d.ref}` : ''}`);
    }
}

/** Checkpoint and resume for long runs: an agent saves where it is, a new chat picks it up without re-reading everything. */
const CHECKPOINTS = path.join(KIRO, 'harness', 'checkpoints');
function checkpoint(args) {
    const name = (opt(args, '--name') || '').replace(/[^\w.-]/g, '');
    const done = opt(args, '--done'), next = opt(args, '--next');
    if (!name || !next) { console.error('Usage: checkpoint --name <task> --done "<what is finished>" --next "<next step>" [--files a,b]'); process.exit(2); }
    fs.mkdirSync(CHECKPOINTS, { recursive: true });
    const file = path.join(CHECKPOINTS, `${name}.json`);
    const prev = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf-8')) : { history: [] };
    const cp = { name, updated: new Date().toISOString(), actor: actor(), done: mask(done ?? ''), next: mask(next),
                 files: (opt(args, '--files') ?? '').split(',').filter(Boolean), history: [...prev.history, { ts: prev.updated, done: prev.done }].filter(h => h.ts).slice(-20) };
    fs.writeFileSync(file, JSON.stringify(cp, null, 2));
    console.log(`Checkpoint ${name} saved. Resume with: node .kiro/harness/qz-harness.js resume ${name}`);
}
function resume(args) {
    const name = args[0];
    if (!fs.existsSync(CHECKPOINTS)) { console.log('No checkpoints.'); return; }
    if (!name) { fs.readdirSync(CHECKPOINTS).forEach(f => { const c = JSON.parse(fs.readFileSync(path.join(CHECKPOINTS, f), 'utf-8')); console.log(`${c.name}  ${c.updated.slice(0, 16)}  next: ${c.next}`); }); return; }
    const file = path.join(CHECKPOINTS, `${name.replace(/[^\w.-]/g, '')}.json`);
    if (!fs.existsSync(file)) { console.error(`No checkpoint named ${name}.`); process.exit(1); }
    const c = JSON.parse(fs.readFileSync(file, 'utf-8'));
    console.log(`Resume ${c.name} (saved ${c.updated.slice(0, 16)} by ${c.actor})\nDone: ${c.done}\nNext: ${c.next}${c.files.length ? `\nFiles: ${c.files.join(', ')}` : ''}`);
}

const [cmd, ...rest] = process.argv.slice(2);
if (['session', 'turn', 'tool', 'done', 'stop'].includes(cmd)) onEvent(cmd);
else if (cmd === 'report') report(rest);
else if (cmd === 'budget') budget(rest);
else if (cmd === 'value') value(rest);
else if (cmd === 'decision') decision(rest);
else if (cmd === 'why') why(rest);
else if (cmd === 'checkpoint') checkpoint(rest);
else if (cmd === 'resume') resume(rest);
else { console.error('Usage: qz-harness.js session|turn|tool|done|stop|report [--days N] [--json]|value [--days 30] [--json] [--md file]|decision|why|checkpoint|resume|budget [--max N]'); process.exit(2); }
