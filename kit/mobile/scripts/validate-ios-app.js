/**
 * Refuses a device-only iOS build before a simulator run: a device .ipa (iPhoneOS) cannot run on a simulator.
 * Reads CFBundleSupportedPlatforms / DTPlatformName from the bundle's Info.plist (macOS plutil).
 */
const { execSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

function inspect(appPath) {
    let bundle = appPath;
    if (appPath.endsWith('.ipa')) {
        const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ipa-'));
        execSync(`unzip -q "${appPath}" -d "${tmp}"`, { stdio: 'ignore' });
        const payload = path.join(tmp, 'Payload');
        const app = fs.existsSync(payload) && fs.readdirSync(payload).find(f => f.endsWith('.app'));
        if (!app) return { ok: false, message: 'The .ipa has no Payload/*.app bundle.' };
        bundle = path.join(payload, app);
    }
    const plist = path.join(bundle, 'Info.plist');
    if (!fs.existsSync(plist)) return { ok: false, message: `Info.plist not found in ${bundle}` };
    const read = args => { try { return execSync(`plutil ${args} "${plist}"`, { encoding: 'utf-8' }).trim(); } catch { return ''; } };
    const platforms = read('-extract CFBundleSupportedPlatforms json -o -');
    const dt = read('-extract DTPlatformName raw');
    if (platforms.includes('iPhoneSimulator') || dt === 'iphonesimulator') return { ok: true };
    if (platforms.includes('iPhoneOS') || dt === 'iphoneos') {
        return { ok: false, message: `${appPath} is a DEVICE build (iPhoneOS). Ask for a simulator build (xcodebuild -sdk iphonesimulator), or run on a real device or the farm.` };
    }
    return { ok: false, message: `Could not tell the platform of ${appPath} (platforms="${platforms}", DTPlatformName="${dt}").` };
}

module.exports = { inspect };
