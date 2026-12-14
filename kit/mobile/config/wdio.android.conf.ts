import { sharedConfig, withPlatformTags } from './wdio.shared.conf';
const { androidAppPath } = require('../scripts/app-paths');

export const config: WebdriverIO.Config = {
    ...sharedConfig,
    port: 4723,
    path: '/',
    cucumberOpts: { ...sharedConfig.cucumberOpts, tagExpression: withPlatformTags('@ios') },
    capabilities: [{
        platformName: 'Android',
        'appium:automationName': 'UiAutomator2',
        'appium:deviceName': process.env.ANDROID_UDID ?? 'Android Emulator',
        ...(process.env.ANDROID_UDID ? { 'appium:udid': process.env.ANDROID_UDID } : {}),
        'appium:app': androidAppPath(),
        'appium:appPackage': process.env.APP_PACKAGE ?? '<com.example.app>',
        'appium:appActivity': process.env.APP_ACTIVITY ?? '<com.example.app.MainActivity>',
        'appium:autoGrantPermissions': true,
        'appium:noReset': true,
        'appium:newCommandTimeout': 240,
    }],
};
