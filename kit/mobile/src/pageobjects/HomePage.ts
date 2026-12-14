import BasePage from './BasePage';

/** Home screen after sign-in. Sample page object. */
export default class HomePage extends BasePage {
    get greeting() { return this.byA11y('home-greeting'); }

    async waitForPageLoaded(): Promise<void> {
        await this.waitForDisplayed(this.greeting, 30000, 'Home screen did not load');
    }

    async isGreetingDisplayed(): Promise<boolean> { return this.isDisplayed(this.greeting); }
    async greetingText(): Promise<string> { return this.getText(this.greeting); }
}
