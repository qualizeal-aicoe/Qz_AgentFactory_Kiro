import path from 'path';
import { After, Before, Status } from '@cucumber/cucumber';
import StepLogger from '../reporter/StepLogger';
import { resetApp } from '../helpers/app';
import { saveScreenshotWithSource, writeRunMeta } from '../helpers/evidence';
import { endScenario, failureScreenshots, scenario, startScenario } from '../support/scenarioContext';

const SCREENSHOTS_DIR = path.resolve(__dirname, '../../screenshots');

Before(async function ({ pickle }) {
    failureScreenshots.delete(pickle.name);
    startScenario(pickle.name);
    await writeRunMeta().catch(() => undefined);
    console.log(`\n▶  ${pickle.name}`);
});

After(async function ({ pickle, result }) {
    const { steps, cleanups } = scenario();
    steps.flush(); // keep the recorded checks even when a wait threw mid-step

    // Failure evidence first, so it shows the real screen: screenshot + page source (.xml) for triage and healing.
    if (result?.status === Status.FAILED) {
        const stamp = new Date().toISOString().replace(/[:.]/g, '-');
        const file = path.join(SCREENSHOTS_DIR, `FAIL_${StepLogger.keyFor(pickle.name).slice(0, 100)}_${stamp}.png`);
        if (await saveScreenshotWithSource(file)) failureScreenshots.set(pickle.name, file);
    }

    for (const cleanup of cleanups) {
        await cleanup().catch(err => console.warn(`   ⚠  Clean-up failed: ${(err as Error).message}`));
    }

    // @signed-in scenarios leave the device signed out, so the next scenario starts from a known state.
    if (pickle.tags.some(t => t.name === '@signed-in')) await resetApp().catch(() => undefined);

    endScenario();
});
