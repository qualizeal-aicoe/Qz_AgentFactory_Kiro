/** App lifecycle helpers that work on both platforms. */
function appId(): string {
    const caps = driver.capabilities as Record<string, string>;
    return (driver.isAndroid ? caps['appium:appPackage'] : caps['appium:bundleId']) ?? '';
}

/** Brings the app to a clean, signed-out first launch: clears its data, then starts it. */
export async function resetApp(): Promise<void> {
    const id = appId();
    if (driver.isAndroid) {
        await driver.execute('mobile: clearApp', { appId: id });
    } else {
        await driver.execute('mobile: terminateApp', { bundleId: id });
        // iOS has no "clear data": a full reset reinstalls. Keep noReset and sign out in the flow if that is too slow.
        await driver.execute('mobile: removeApp', { bundleId: id });
        await driver.execute('mobile: installApp', { app: (driver.capabilities as Record<string, string>)['appium:app'] });
    }
    await launchApp();
}

export async function launchApp(): Promise<void> {
    const id = appId();
    await driver.execute('mobile: activateApp', driver.isAndroid ? { appId: id } : { bundleId: id });
}

export async function setNetwork(online: boolean): Promise<void> {
    if (!driver.isAndroid) throw new Error('Network toggling is Android-only here; tag the scenario @android.');
    await driver.execute('mobile: setConnectivity', { wifi: online, data: online, airplaneMode: !online });
}
