import type { ChainablePromiseElement } from 'webdriverio';

type El = ChainablePromiseElement<WebdriverIO.Element>;

/**
 * Base for every page object: cross-platform locators, explicit waits, actions and gestures.
 * Locator policy (see .kiro/steering/page-objects.md): accessibility id → resource-id / name → uiautomator / predicate → XPath.
 */
export default abstract class BasePage {
    get isAndroid(): boolean { return driver.isAndroid; }
    get isIOS(): boolean { return driver.isIOS; }

    /** The selector for the current platform. */
    protected selector(android: string, ios: string): string {
        return this.isAndroid ? android : ios;
    }

    /** Accessibility id: content-desc on Android, name on iOS. First choice. */
    protected byA11y(id: string): El {
        return $(`~${id}`);
    }

    /** Android resource-id (package-qualified or not) / iOS name. Second choice. */
    protected byId(androidResourceId: string, iosName = androidResourceId): El {
        return this.isAndroid
            ? $(`android=new UiSelector().resourceIdMatches(".*:id/${androidResourceId}$|^${androidResourceId}$")`)
            : $(`-ios predicate string:name == "${iosName}"`);
    }

    /** Visible text, exact. Use for content, not for controls that have an id. */
    protected byText(text: string): El {
        return this.isAndroid
            ? $(`android=new UiSelector().text("${text}")`)
            : $(`-ios predicate string:label == "${text}" OR value == "${text}"`);
    }

    // ─── Waits ───────────────────────────────────────────────────────────────

    async waitForDisplayed(el: El, timeout = 15000, message?: string): Promise<void> {
        await el.waitForDisplayed({ timeout, timeoutMsg: message ?? `Element not displayed within ${timeout} ms` });
    }

    /**
     * Ready to interact with: displayed and enabled. (WebdriverIO's waitForClickable is web-only and fails in native contexts.)
     */
    async waitForReady(el: El, timeout = 15000): Promise<void> {
        await el.waitForDisplayed({ timeout, timeoutMsg: `Element not displayed within ${timeout} ms` });
        await el.waitForEnabled({ timeout, timeoutMsg: `Element not enabled within ${timeout} ms` });
    }

    async waitForGone(el: El, timeout = 15000): Promise<void> {
        await el.waitForDisplayed({ timeout, reverse: true, timeoutMsg: `Element still visible after ${timeout} ms` });
    }

    /** Polls a condition with a readable timeout message. Prefer this to any fixed pause. */
    protected async waitUntil(condition: () => Promise<boolean>, timeoutMsg: string, timeout = 15000): Promise<void> {
        await browser.waitUntil(condition, { timeout, interval: 500, timeoutMsg });
    }

    // ─── Actions ─────────────────────────────────────────────────────────────

    async tap(el: El, timeout = 15000): Promise<void> {
        await this.waitForReady(el, timeout);
        await el.click();
    }

    async typeText(el: El, text: string, clearFirst = true): Promise<void> {
        await this.waitForReady(el);
        if (clearFirst) await el.clearValue();
        await el.setValue(text);
        if (this.isIOS) await this.hideKeyboard();
    }

    async getText(el: El): Promise<string> {
        await this.waitForDisplayed(el);
        return el.getText();
    }

    /** Input value: the "text" attribute on Android (getValue is unsupported there), "value" on iOS. */
    async getValue(el: El): Promise<string> {
        await this.waitForDisplayed(el);
        return (await el.getAttribute(this.isAndroid ? 'text' : 'value')) ?? '';
    }

    async isDisplayed(el: El): Promise<boolean> {
        try { return await el.isDisplayed(); } catch { return false; }
    }

    async isEnabled(el: El): Promise<boolean> {
        try { return await el.isEnabled(); } catch { return false; }
    }

    async hideKeyboard(): Promise<void> {
        try { await driver.hideKeyboard(); } catch { /* not shown */ }
    }

    async goBack(): Promise<void> {
        if (this.isAndroid) await driver.back();
    }

    // ─── Gestures ────────────────────────────────────────────────────────────

    /** Swipes up (scrolls the content down) by a fraction of the screen. */
    async scrollDown(fraction = 0.5): Promise<void> {
        const { width, height } = await driver.getWindowSize();
        await this.drag(width / 2, height * 0.7, width / 2, height * (0.7 - fraction));
    }

    async scrollUp(fraction = 0.5): Promise<void> {
        const { width, height } = await driver.getWindowSize();
        await this.drag(width / 2, height * 0.3, width / 2, height * (0.3 + fraction));
    }

    /** Scrolls until the element is displayed, up to maxSwipes. */
    async scrollTo(el: El, maxSwipes = 6): Promise<void> {
        for (let i = 0; i < maxSwipes; i++) {
            if (await this.isDisplayed(el)) return;
            await this.scrollDown(0.4);
        }
        await this.waitForDisplayed(el, 3000, `Element not found after ${maxSwipes} swipes`);
    }

    protected async drag(x1: number, y1: number, x2: number, y2: number, durationMs = 600): Promise<void> {
        await driver.performActions([{
            type: 'pointer', id: 'finger1', parameters: { pointerType: 'touch' },
            actions: [
                { type: 'pointerMove', duration: 0, x: Math.round(x1), y: Math.round(y1) },
                { type: 'pointerDown', button: 0 },
                { type: 'pause', duration: 200 },
                { type: 'pointerMove', duration: durationMs, x: Math.round(x2), y: Math.round(y2) },
                { type: 'pointerUp', button: 0 },
            ],
        }]);
        await driver.releaseActions();
    }

    /** Each page says what proves it is ready. */
    abstract waitForPageLoaded(): Promise<void>;
}
