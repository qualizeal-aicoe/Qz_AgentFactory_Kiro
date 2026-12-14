import BasePage from './BasePage';

/**
 * Sign-in screen. Sample page object: replace the accessibility ids with your app's, verified against its page source.
 */
export default class SignInPage extends BasePage {
    get emailInput() { return this.byA11y('email-input'); }
    get passwordInput() { return this.byA11y('password-input'); }
    get signInButton() { return this.byA11y('sign-in-button'); }
    get errorMessage() { return this.byA11y('sign-in-error'); }
    get offlineBanner() { return this.byA11y('offline-banner'); }

    async waitForPageLoaded(): Promise<void> {
        await this.waitForDisplayed(this.emailInput, 30000, 'Sign-in screen did not load');
    }

    async enterEmail(email: string): Promise<void> { await this.typeText(this.emailInput, email); }
    async enterPassword(password: string): Promise<void> { await this.typeText(this.passwordInput, password); }
    async tapSignIn(): Promise<void> { await this.tap(this.signInButton); }

    async isSignInEnabled(): Promise<boolean> { return this.isEnabled(this.signInButton); }
    async isErrorDisplayed(): Promise<boolean> { return this.isDisplayed(this.errorMessage); }
    async errorText(): Promise<string> { return this.getText(this.errorMessage); }
    async emailValue(): Promise<string> { return this.getValue(this.emailInput); }
}
