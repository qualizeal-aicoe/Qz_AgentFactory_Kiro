import type { Options } from '@wdio/types';
import { writeResults, recordScenario, resetResults } from '../src/reporter/ResultsWriter';

/**
 * Shared WebdriverIO + Cucumber settings. Platform configs (android, ios, farm) add capabilities and services.
 * Tag and name filters come from the runners (--tags / --name → CUCUMBER_TAGS / CUCUMBER_NAME, see scripts/cli-args.js).
 */
const tags = process.env.CUCUMBER_TAGS ?? '';
const name = process.env.CUCUMBER_NAME;

export function withPlatformTags(platformExclude: string): string {
    const base = tags ? `(${tags})` : '';
    const exclude = `not @manual and not ${platformExclude}`;
    return base ? `${base} and ${exclude}` : exclude;
}

export const sharedConfig: Options.Testrunner = {
    runner: 'local',
    autoCompileOpts: { autoCompile: true, tsNodeOpts: { project: './tsconfig.json', transpileOnly: true } },
    specs: ['../src/features/**/*.feature'],
    suites: {
        signIn: ['../src/features/sign-in.feature'],
    },
    maxInstances: 1,
    capabilities: [],
    logLevel: 'warn',
    waitforTimeout: 15000,
    connectionRetryTimeout: 120000,
    connectionRetryCount: 2,
    framework: 'cucumber',
    reporters: [
        'spec',
        ['allure', { outputDir: 'reports/allure-results', useCucumberStepReporter: true, disableWebdriverStepsReporting: true }],
    ],
    cucumberOpts: {
        require: ['./src/steps/**/*.ts'],
        timeout: 120000,
        retry: 1,
        tagExpression: tags,
        name: name ? [name] : [],
        strict: true,
    },
    onPrepare() {
        resetResults();
    },
    afterScenario(world, result) {
        recordScenario(world, result);
    },
    onComplete() {
        writeResults();
    },
};
