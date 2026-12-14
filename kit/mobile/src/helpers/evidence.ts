import fs from 'fs';
import path from 'path';

/**
 * Saves a screenshot and, next to it, the page source (same name, .xml) the failure-analyst and locator-healer read.
 * Secure screens: set MASK_SCREENSHOTS=1 to save only the page source with input values removed (for apps that show
 * personal, health or payment data). Returns false when the session is gone.
 */
export async function saveScreenshotWithSource(file: string, withSource = true): Promise<boolean> {
    try {
        fs.mkdirSync(path.dirname(file), { recursive: true });
        const mask = process.env.MASK_SCREENSHOTS === '1';
        if (!mask) await driver.saveScreenshot(file);
        if (withSource || mask) {
            const source = (await driver.getPageSource()).replace(/(text|value)="[^"]*"(?=[^>]*(password|secure|EditText|TextField))/gi, '$1="[masked]"');
            fs.writeFileSync(file.replace(/\.png$/, '.xml'), source);
        }
        return !mask;
    } catch {
        return false;
    }
}

/** Writes the device and app details of the session once per run, for the report and the triage. */
export async function writeRunMeta(): Promise<void> {
    const file = path.resolve(__dirname, '../../reports/results/run-meta.json');
    if (fs.existsSync(file)) return;
    const caps = driver.capabilities as Record<string, unknown>;
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify({
        platformName: caps.platformName,
        platformVersion: caps['appium:platformVersion'] ?? caps.platformVersion,
        deviceName: caps['appium:deviceName'] ?? caps.deviceName,
        app: caps['appium:app'],
        startedAt: new Date().toISOString(),
    }, null, 2));
}
