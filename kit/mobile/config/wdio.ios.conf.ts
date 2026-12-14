import { sharedConfig, withPlatformTags } from './wdio.shared.conf';
const { iosAppPath } = require('../scripts/app-paths');

export const config: WebdriverIO.Config = {
    ...sharedConfig,
    port: 4723,
    path: '/',
    cucumberOpts: { ...sharedConfig.cucumberOpts, tagExpression: withPlatformTags('@android') },
    capabilities: [{
        platformName: 'iOS',
        'appium:automationName': 'XCUITest',
        'appium:deviceName': process.env.IOS_DEVICE ?? 'iPhone 15',
        ...(process.env.IOS_VERSION ? { 'appium:platformVersion': process.env.IOS_VERSION } : {}),
        'appium:app': iosAppPath(),
        'appium:bundleId': process.env.APP_BUNDLE_ID ?? '<com.example.app>',
        'appium:noReset': true,
        'appium:newCommandTimeout': 240,
        'appium:wdaLaunchTimeout': 120000,
    }],
};
