#!/usr/bin/env node
/**
 * iOS runner (macOS + Xcode): checks the build is a simulator build, boots IOS_DEVICE, starts Appium, runs WDIO.
 *   IOS_DEVICE="iPhone 15"  IOS_APP_PATH=/path/App-sim.app  IOS_HEADLESS=0
 */
const { execSync } = require('child_process');
const fs = require('fs');
const { startAppium, runWdio, openReport } = require('./lib');
const { iosAppPath } = require('./app-paths');
const { inspect } = require('./validate-ios-app');
const { parseRunnerArgs } = require('./cli-args');

(async () => {
    if (process.platform !== 'darwin') { console.error('❌  iOS simulators need macOS with Xcode. Use the device farm: npm run test:farm'); process.exit(1); }
    const app = iosAppPath();
    if (!fs.existsSync(app)) { console.error(`❌  iOS build not found: ${app}\n    Put a simulator build in mobile/apps/, or set IOS_APP_PATH.`); process.exit(1); }
    const check = inspect(app);
    if (!check.ok) { console.error(`❌  ${check.message}`); process.exit(1); }
    console.log(`📦  App: ${app}`);

    const device = process.env.IOS_DEVICE || 'iPhone 15';
    process.env.IOS_DEVICE = device;
    try { execSync(`xcrun simctl boot "${device}"`, { stdio: 'ignore' }); } catch { /* already booted */ }
    if (process.env.IOS_HEADLESS === '0') { try { execSync('open -a Simulator', { stdio: 'ignore' }); } catch { /* ignore */ } }
    execSync(`xcrun simctl bootstatus "${device}" -b`, { stdio: 'ignore' });
    console.log(`📱  Simulator ready: ${device}`);

    const wdioArgs = parseRunnerArgs(process.argv.slice(2));
    const appium = await startAppium();
    const code = await runWdio('config/wdio.ios.conf.ts', wdioArgs);
    appium.kill('SIGTERM');
    setTimeout(() => { openReport(); process.exit(code); }, 2000);
})().catch(err => { console.error(err); process.exit(1); });
