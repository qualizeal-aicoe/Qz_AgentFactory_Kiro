/** Shared by the runners: start Appium, run WDIO, open the report. */
const { spawn, execSync } = require('child_process');
const fs = require('fs');
const http = require('http');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

/** Reads mobile/.env (gitignored) if present. A variable already set in the shell or CI wins. */
function loadDotEnv(file = path.join(ROOT, '.env')) {
    if (!fs.existsSync(file)) return;
    for (const line of fs.readFileSync(file, 'utf-8').split(/\r?\n/)) {
        const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
        if (!m || process.env[m[1]] !== undefined) continue;
        const value = m[2].replace(/^(['"])(.*)\1$/, '$2');
        if (value && !/^<.*>$/.test(value)) process.env[m[1]] = value;
    }
}
loadDotEnv();
const bin = name => path.join(ROOT, 'node_modules', '.bin', process.platform === 'win32' ? `${name}.cmd` : name);
const APPIUM_PORT = Number(process.env.APPIUM_PORT || 4723);

function waitForAppium(timeoutMs = 30000) {
    const start = Date.now();
    return new Promise((resolve, reject) => {
        const check = () => http.get(`http://127.0.0.1:${APPIUM_PORT}/status`, res => (res.statusCode === 200 ? resolve() : retry())).on('error', retry);
        const retry = () => (Date.now() - start > timeoutMs ? reject(new Error(`Appium did not start on port ${APPIUM_PORT} within ${timeoutMs} ms`)) : setTimeout(check, 500));
        check();
    });
}

function freePort() {
    if (process.platform === 'win32') return;
    try { execSync(`lsof -ti:${APPIUM_PORT} | xargs kill -9 2>/dev/null || true`, { stdio: 'ignore' }); } catch { /* nothing there */ }
}

async function startAppium() {
    freePort();
    console.log('\n🚀  Starting Appium...');
    const proc = spawn(bin('appium'), ['--address', '127.0.0.1', '--port', String(APPIUM_PORT), '--base-path', '/', '--relaxed-security'], { env: process.env, stdio: ['ignore', 'pipe', 'pipe'], shell: process.platform === 'win32' });
    proc.stdout.on('data', d => process.stdout.write(`[Appium] ${d}`));
    proc.stderr.on('data', d => process.stderr.write(`[Appium] ${d}`));
    await waitForAppium();
    console.log(`✅  Appium ready on port ${APPIUM_PORT}\n`);
    return proc;
}

/** Runs wdio with a config; resolves with its exit code. */
function runWdio(configFile, args) {
    // Node 22+ loads ESM through require() and breaks Cucumber 9's formatter loading; restore the import() fallback.
    if (!/--no-experimental-require-module/.test(process.env.NODE_OPTIONS || '') && Number(process.versions.node.split('.')[0]) >= 22) {
        process.env.NODE_OPTIONS = `${process.env.NODE_OPTIONS || ''} --no-experimental-require-module`.trim();
    }
    return new Promise(resolve => {
        const p = spawn(bin('wdio'), ['run', configFile, ...args], { env: process.env, stdio: 'inherit', cwd: ROOT, shell: process.platform === 'win32' });
        p.on('close', code => resolve(code ?? 1));
    });
}

function openReport() {
    const file = path.join(ROOT, 'reports', 'extent', 'report.html');
    if (!fs.existsSync(file) || process.env.CI || process.env.NO_OPEN === '1') return;
    const cmd = process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'start ""' : 'xdg-open';
    try { execSync(`${cmd} "${file}"`, { stdio: 'ignore' }); } catch { console.log(`Report: ${file}`); }
}

module.exports = { ROOT, startAppium, runWdio, openReport };
