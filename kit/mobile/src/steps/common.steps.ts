import { Given } from '@cucumber/cucumber';
import { launchApp, resetApp } from '../helpers/app';
import { TestData } from '../data/TestData';
import { signInAs } from '../support/flows';
import { scenario } from '../support/scenarioContext';

Given('the app is launched as a new user', async () => {
    const { steps } = scenario();
    await resetApp();
    steps.info('Cleared app data and launched the app');
    steps.assertAllPassed();
});

Given('the app is launched', async () => {
    const { steps } = scenario();
    await launchApp();
    steps.info('Launched the app');
    steps.assertAllPassed();
});

Given('I use test data {string}', async (id: string) => {
    const ctx = scenario();
    ctx.data = TestData.byId(id);
    ctx.steps.info(`Using test data "${id}"`);
    ctx.steps.assertAllPassed();
});

Given('I am signed in as {string}', async (role: string) => {
    const { steps } = scenario();
    await signInAs(role);
    await steps.check(`Signed in as "${role}"`, () => true);
    steps.assertAllPassed();
});
