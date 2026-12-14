/**
 * Where the app under test is loaded from (shared by the wdio configs and the runners, so they always agree).
 * Default folder: mobile/apps/ (gitignored). Overrides: APP_DIR (folder), ANDROID_APP_PATH, IOS_APP_PATH (exact files).
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const appDir = () => path.resolve(process.env.APP_DIR || path.join(ROOT, 'apps'));

function firstExisting(names) {
    return names.map(n => path.join(appDir(), n)).find(p => fs.existsSync(p));
}

function androidAppPath() {
    if (process.env.ANDROID_APP_PATH) return path.resolve(process.env.ANDROID_APP_PATH);
    return firstExisting(['App.apk']) || firstExisting(fs.existsSync(appDir()) ? fs.readdirSync(appDir()).filter(f => f.endsWith('.apk')) : []) || path.join(appDir(), 'App.apk');
}

function iosAppPath() {
    if (process.env.IOS_APP_PATH) return path.resolve(process.env.IOS_APP_PATH);
    return firstExisting(['App-sim.app', 'App-sim.ipa', 'App.app', 'App.ipa']) || path.join(appDir(), 'App-sim.app');
}

module.exports = { appDir, androidAppPath, iosAppPath };
