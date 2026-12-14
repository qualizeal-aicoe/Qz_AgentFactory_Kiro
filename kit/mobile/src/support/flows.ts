import SignInPage from '../pageobjects/SignInPage';
import HomePage from '../pageobjects/HomePage';
import { credentialsFor } from '../helpers/credentials';
import { scenario } from './scenarioContext';

/** Page object instances shared by every step file. */
export const signIn = new SignInPage();
export const home = new HomePage();

/** Multi-action flows used by more than one step. Each records what it did. */
export async function signInAs(role: string): Promise<void> {
    const { steps } = scenario();
    const { email, password } = credentialsFor(role);
    await signIn.waitForPageLoaded();
    await signIn.enterEmail(email);
    await signIn.enterPassword(password);
    steps.info(`Entered the "${role}" account's email and password`);
    await signIn.tapSignIn();
    steps.info('Tapped Sign in');
    await home.waitForPageLoaded();
}
