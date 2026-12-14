import { Then, When } from '@cucumber/cucumber';
import { credentialsFor } from '../helpers/credentials';
import { home, signIn } from '../support/flows';
import { scenario } from '../support/scenarioContext';

When('I sign in with the test data', async () => {
    const { steps, data } = scenario();
    if (!data) throw new Error('No test data selected: add the step `I use test data "<id>"` first');
    const account = data.role ? credentialsFor(data.role) : undefined;
    await signIn.waitForPageLoaded();
    await signIn.enterEmail(data.email ?? account?.email ?? '');
    await signIn.enterPassword(data.password ?? account?.password ?? '');
    steps.info('Entered email and password');
    await signIn.tapSignIn();
    steps.info('Tapped Sign in');
    steps.assertAllPassed();
});

When('I enter only the {string}', async (field: string) => {
    const { steps } = scenario();
    await signIn.waitForPageLoaded();
    if (field === 'email') await signIn.enterEmail('someone@example.com');
    else if (field === 'password') await signIn.enterPassword('a-password-1');
    steps.info(field === 'nothing' ? 'Left both fields empty' : `Entered only the ${field}`);
    steps.assertAllPassed();
});

Then('I see the home screen with my greeting', async () => {
    const { steps, data } = scenario();
    await home.waitForPageLoaded();
    await steps.check('Home greeting is shown', () => home.isGreetingDisplayed());
    const prefix = data?.expected.greetingStartsWith;
    if (prefix) await steps.check(`Greeting starts with "${prefix}"`, async () => (await home.greetingText()).startsWith(prefix));
    steps.assertAllPassed();
});

Then('I stay on sign in and see the expected error', async () => {
    const { steps, data } = scenario();
    await steps.check('Sign-in error is shown', () => signIn.isErrorDisplayed());
    const expected = data?.expected.error;
    if (expected) await steps.check(`Error reads "${expected}"`, async () => (await signIn.errorText()) === expected);
    await steps.check('Home screen is not shown', async () => !(await home.isGreetingDisplayed()));
    steps.assertAllPassed();
});

Then('Sign in is disabled', async () => {
    const { steps } = scenario();
    await steps.check('Sign in button is disabled', async () => !(await signIn.isSignInEnabled()));
    steps.assertAllPassed();
});
