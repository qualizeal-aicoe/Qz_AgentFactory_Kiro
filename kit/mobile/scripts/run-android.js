#!/usr/bin/env node
/**
 * Android runner: checks the APK, ensures one visible emulator (AVD_NAME) with software GPU, pins ANDROID_UDID,
 * starts Appium, runs WDIO, opens the report.
 *   AVD_NAME=Pixel_8_API_34  ANDROID_UDID=<serial>  FRESH_EMULATOR=1  EMULATOR_GPU=host
 */
const { spawn, execSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { startAppium, runWdio, openReport } = require('./lib');
const { androidAppPath } = require('./app-paths');
const { parseRunnerArgs } = require('./cli-args');

const ANDROID_HOME = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT || (process.platform === 'darwin'
    ? path.join(os.homedir(), 'Library/Android/sdk')
    : process.platform === 'win32' ? path.join(os.homedir(), 'AppData/Local/Android/Sdk') : path.join(os.homedir(), 'Android/Sdk'));
process.env.ANDROID_HOME = ANDROID_HOME;
process.env.PATH = [path.join(ANDROID_HOME, 'emulator'), path.join(ANDROID_HOME, 'platform-tools'), process.env.PATH].join(path.delimiter);

const AVD_NAME = process.env.AVD_NAME;
// With the host GPU, emulators often draw web content (sign-in pages, web views) black. Software rendering is the default.
const EMULATOR_GPU = process.env.EMULATOR_GPU || 'swiftshader_indirect';
const sh = cmd => execSync(cmd, { encoding: 'utf-8', stdio: ['ignore', 'pipe', 'ignore'] });
const sleep = s => { try { execSync(process.platform === 'win32' ? `timeout /t ${s} >nul` : `sleep ${s}`); } catch { /* ignore */ } };

function connectedEmulator() {
    try { return sh('adb devices').split('\n').map(l => l.trim()).find(l => /^emulator-\d+\s+device$/.test(l))?.split(/\s+/)[0] ?? null; } catch { return null; }
}
function runningAvd(serial) {
    for (const prop of ['ro.boot.qemu.avd_name', 'ro.kernel.qemu.avd_name']) {
        try { const n = sh(`adb -s ${serial} shell getprop ${prop}`).trim(); if (n) return n; } catch { /* next */ }
    }
    return '';
}
function killEmulators() {
    try { execSync('adb emu kill', { stdio: 'ignore' }); } catch { /* none */ }
    for (let i = 0; i < 15 && connectedEmulator(); i++) sleep(2);
}

function ensureEmulator() {
    if (process.env.ANDROID_UDID) return console.log(`📌  Using ${process.env.ANDROID_UDID} (ANDROID_UDID)`);
    const serial = connectedEmulator();
    if (serial && process.env.FRESH_EMULATOR !== '1' && (!AVD_NAME || runningAvd(serial) === AVD_NAME)) {
        process.env.ANDROID_UDID = serial;
        return console.log(`📱  Reusing running emulator ${serial}`);
    }
    if (serial) { console.log('♻️   Restarting the emulator...'); killEmulators(); }
    let avds = [];
    try { avds = sh('emulator -list-avds').split('\n').map(s => s.trim()).filter(Boolean); } catch { /* none */ }
    const avd = AVD_NAME || avds[0];
    if (!avd || !avds.includes(avd)) {
        console.error(`\n❌  AVD "${avd ?? '(none)'}" not found. Installed: ${avds.join(', ') || 'none'}. Create one in Android Studio → Device Manager, or set AVD_NAME.`);
        process.exit(1);
    }
    console.log(`\n📱  Launching "${avd}" (gpu ${EMULATOR_GPU})...`);
    spawn(path.join(ANDROID_HOME, 'emulator', 'emulator'), ['-avd', avd, '-netdelay', 'none', '-netspeed', 'full', '-gpu', EMULATOR_GPU], { stdio: 'ignore', detached: true }).unref();
    try { execSync('adb wait-for-device', { stdio: 'ignore' }); } catch { /* poll below */ }
    for (let i = 0; i < 60; i++) {
        try { if (sh('adb shell getprop sys.boot_completed').trim() === '1') break; } catch { /* booting */ }
        sleep(3);
    }
    // Pin the session: Appium's avd capability can otherwise start a second emulator with unreliable networking.
    process.env.ANDROID_UDID = connectedEmulator() ?? '';
    console.log(`✅  Emulator ready: ${process.env.ANDROID_UDID}\n`);
}

(async () => {
    const apk = androidAppPath();
    if (!fs.existsSync(apk)) {
        console.error(`\n❌  APK not found: ${apk}\n    Copy the build to mobile/apps/, or set APP_DIR or ANDROID_APP_PATH.`);
        process.exit(1);
    }
    console.log(`📦  App: ${apk}`);
    ensureEmulator();
    const wdioArgs = parseRunnerArgs(process.argv.slice(2));
    const appium = await startAppium();
    const code = await runWdio('config/wdio.android.conf.ts', wdioArgs);
    appium.kill('SIGTERM');
    setTimeout(() => { openReport(); process.exit(code); }, 2000);
})().catch(err => { console.error(err); process.exit(1); });
