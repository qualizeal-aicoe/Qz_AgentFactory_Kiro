import StepLogger from '../reporter/StepLogger';
import type { DataSet } from '../data/TestData';

/**
 * State shared by the step definitions of ONE scenario. Created in the Before hook, cleared in After.
 * A module-level object works because WebdriverIO runs one scenario at a time per worker.
 * Add fields your feature needs (keep them optional and documented).
 */
export interface ScenarioContext {
    /** Records every validation for the report. */
    steps: StepLogger;
    /** The data set picked by a step such as `I use test data "<id>"`. */
    data?: DataSet;
    /** Clean-up actions registered by steps; After runs them even when the scenario failed. */
    cleanups: (() => Promise<void>)[];
}

let current: ScenarioContext | undefined;

export function startScenario(title: string): ScenarioContext {
    current = { steps: new StepLogger(title), cleanups: [] };
    return current;
}

export function scenario(): ScenarioContext {
    if (!current) throw new Error('No active scenario: the Before hook did not run startScenario()');
    return current;
}

export function endScenario(): void {
    current = undefined;
}

/** Scenario title → failure screenshot path. Read by the results writer. */
export const failureScreenshots = new Map<string, string>();
