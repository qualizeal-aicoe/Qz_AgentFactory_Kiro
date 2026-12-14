import fs from 'fs';
import path from 'path';
import { saveScreenshotWithSource } from '../helpers/evidence';

/** One validation (check) or action note (info) recorded within a scenario. */
export interface Step {
    name: string;
    status: 'passed' | 'failed';
    kind: 'check' | 'info';
    details?: string;
    /** ms since the scenario started */
    timestamp: number;
    /** Screenshot taken the moment the check failed, relative to reports/results/ */
    screenshot?: string;
}

const RESULTS_DIR = path.resolve(__dirname, '../../reports/results');
const STEPS_DIR = path.join(RESULTS_DIR, 'steps');
const SCREENSHOTS_DIR = path.resolve(__dirname, '../../screenshots');

/**
 * Records every validation of one scenario so the report lists them all, not only the first failure.
 *
 *   await steps.check('Home greeting is shown', () => home.isGreetingDisplayed());
 *   steps.info('Tapped Sign in');
 *   steps.assertAllPassed();   // fails the Cucumber step if any check failed
 */
export default class StepLogger {
    private steps: Step[] = [];
    private readonly startedAt = Date.now();

    constructor(private readonly title: string) {
        fs.mkdirSync(STEPS_DIR, { recursive: true });
    }

    /** Runs a boolean validation. Never throws: a false or thrown result is recorded as a failed check. */
    async check(name: string, fn: () => Promise<boolean> | boolean): Promise<boolean> {
        let ok = false;
        let details: string | undefined;
        try {
            ok = await fn();
            if (!ok) details = 'Expected true, was false';
        } catch (e) {
            details = (e as Error).message;
        }
        this.steps.push({
            name, kind: 'check', status: ok ? 'passed' : 'failed', details,
            timestamp: Date.now() - this.startedAt,
            screenshot: ok ? undefined : await this.captureFailure(),
        });
        console.log(`   ${ok ? '✓' : '✗'}  ${name}${details ? ` — ${details}` : ''}`);
        return ok;
    }

    /** Records an action or note; always passes. */
    info(name: string): void {
        this.steps.push({ name, kind: 'info', status: 'passed', timestamp: Date.now() - this.startedAt });
        console.log(`   •  ${name}`);
    }

    get failedSteps(): Step[] {
        return this.steps.filter(s => s.status === 'failed');
    }

    flush(): void {
        fs.writeFileSync(path.join(STEPS_DIR, `${StepLogger.keyFor(this.title)}.json`), JSON.stringify(this.steps, null, 2));
    }

    /** Flushes, then throws when any check failed, naming each one. */
    assertAllPassed(): void {
        this.flush();
        if (this.failedSteps.length) {
            throw new Error(`${this.failedSteps.length} check(s) failed:\n${this.failedSteps.map(s => `  - ${s.name}`).join('\n')}`);
        }
    }

    private async captureFailure(): Promise<string | undefined> {
        const stamp = new Date().toISOString().replace(/[:.]/g, '-');
        const file = path.join(SCREENSHOTS_DIR, `STEPFAIL_${StepLogger.keyFor(this.title).slice(0, 100)}_${this.steps.length + 1}_${stamp}.png`);
        return (await saveScreenshotWithSource(file, false)) ? path.relative(RESULTS_DIR, file) : undefined;
    }

    static keyFor(title: string): string {
        return title.replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_-]/g, '');
    }

    static read(title: string): Step[] {
        const file = path.join(STEPS_DIR, `${StepLogger.keyFor(title)}.json`);
        try { return JSON.parse(fs.readFileSync(file, 'utf-8')) as Step[]; } catch { return []; }
    }
}
