import fs from 'fs';
import path from 'path';
import StepLogger, { type Step } from './StepLogger';
import { writeHtmlReport } from './HtmlReport';
import { failureScreenshots } from '../support/scenarioContext';

/** One scenario in reports/results/results.json. Retries collapse into one record with `attempts`. */
export interface TestRecord {
    file: string;
    title: string;
    status: 'passed' | 'failed' | 'skipped';
    durationMs: number;
    attempts: number;
    error?: string;
    screenshot?: string;
    steps: Step[];
}

const DIR = path.resolve(__dirname, '../../reports/results');
const PARTS = path.join(DIR, 'parts');

export function resetResults(): void {
    fs.rmSync(DIR, { recursive: true, force: true });
    fs.mkdirSync(PARTS, { recursive: true });
}

/** Called in each worker after every scenario attempt (afterScenario). The last attempt wins. */
export function recordScenario(world: any, result: { passed: boolean; error?: string; duration?: number }): void {
    const title: string = world.pickle.name;
    const file: string = world.pickle.uri;
    const key = StepLogger.keyFor(`${file}::${title}`);
    const partFile = path.join(PARTS, `${key}.json`);
    const previous: TestRecord | undefined = fs.existsSync(partFile) ? JSON.parse(fs.readFileSync(partFile, 'utf-8')) : undefined;
    const record: TestRecord = {
        file, title,
        status: result.passed ? 'passed' : 'failed',
        durationMs: result.duration ?? 0,
        attempts: (previous?.attempts ?? 0) + 1,
        error: result.passed ? undefined : result.error,
        screenshot: failureScreenshots.get(title),
        steps: StepLogger.read(title),
    };
    fs.mkdirSync(PARTS, { recursive: true });
    fs.writeFileSync(partFile, JSON.stringify(record, null, 2));
}

/** Called once in the launcher (onComplete): merges parts into results.json and builds the HTML report. */
export function writeResults(): void {
    if (!fs.existsSync(PARTS)) return;
    const records: TestRecord[] = fs.readdirSync(PARTS).filter(f => f.endsWith('.json'))
        .map(f => JSON.parse(fs.readFileSync(path.join(PARTS, f), 'utf-8')));
    fs.writeFileSync(path.join(DIR, 'results.json'), JSON.stringify(records, null, 2));
    writeHtmlReport(records);
}
