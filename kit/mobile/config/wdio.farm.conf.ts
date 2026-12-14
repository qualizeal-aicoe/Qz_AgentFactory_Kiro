import fs from 'fs';
import path from 'path';
import { sharedConfig, withPlatformTags } from './wdio.shared.conf';

/**
 * Cloud device farm. FARM picks the provider; FARM_TIER the matrix tier (smoke | regression).
 * Credentials and the uploaded app id come only from the environment (CI secrets): FARM_USER, FARM_KEY, FARM_APP_ID.
 */
type Device = { platform: 'Android' | 'iOS'; osVersion: string; deviceName: string; tier: string; farm: string };

const farm = process.env.FARM ?? 'browserstack';
const tier = process.env.FARM_TIER ?? 'smoke';
const matrix: { devices: Device[] } = JSON.parse(fs.readFileSync(path.join(__dirname, '../devices/matrix.json'), 'utf-8'));
const devices = matrix.devices.filter(d => d.farm === farm && (tier === 'regression' || d.tier === 'smoke'));
const build = `${process.env.GITHUB_REF_NAME ?? 'local'} · ${new Date().toISOString().slice(0, 16)}`;

const hosts: Record<string, { hostname: string; port: number; path: string; options: string }> = {
    browserstack: { hostname: 'hub.browserstack.com', port: 443, path: '/wd/hub', options: 'bstack:options' },
    saucelabs: { hostname: 'ondemand.us-west-1.saucelabs.com', port: 443, path: '/wd/hub', options: 'sauce:options' },
    lambdatest: { hostname: 'mobile-hub.lambdatest.com', port: 443, path: '/wd/hub', options: 'lt:options' },
};
const host = hosts[farm];
if (!host) throw new Error(`FARM=${farm} is not configured here. AWS Device Farm runs through its own test spec; see device-farms.md.`);

function capability(d: Device): WebdriverIO.Capabilities {
    return {
        platformName: d.platform,
        'appium:automationName': d.platform === 'Android' ? 'UiAutomator2' : 'XCUITest',
        'appium:deviceName': d.deviceName,
        'appium:platformVersion': d.osVersion,
        'appium:app': process.env.FARM_APP_ID,
        [host.options]: { build, projectName: process.env.FARM_PROJECT ?? 'mobile-e2e', sessionName: d.deviceName },
    } as WebdriverIO.Capabilities;
}

export const config: WebdriverIO.Config = {
    ...sharedConfig,
    user: process.env.FARM_USER,
    key: process.env.FARM_KEY,
    protocol: 'https',
    hostname: host.hostname,
    port: host.port,
    path: host.path,
    maxInstances: Number(process.env.FARM_PARALLEL ?? 2),
    cucumberOpts: { ...sharedConfig.cucumberOpts, tagExpression: withPlatformTags('@local-only') },
    capabilities: devices.map(capability),
};
