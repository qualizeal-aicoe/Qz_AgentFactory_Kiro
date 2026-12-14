#!/usr/bin/env node
/**
 * Device farm runner. Needs FARM (browserstack | saucelabs | lambdatest), FARM_USER, FARM_KEY and FARM_APP_ID
 * (the build already uploaded to the farm). FARM_TIER=regression runs the full matrix in devices/matrix.json.
 */
const { runWdio, openReport } = require('./lib');
const { parseRunnerArgs } = require('./cli-args');

const missing = ['FARM_USER', 'FARM_KEY', 'FARM_APP_ID'].filter(v => !process.env[v]);
if (missing.length) {
    console.error(`❌  Missing: ${missing.join(', ')}. Export them in your shell or set them as CI secrets (never in a file).`);
    process.exit(1);
}
runWdio('config/wdio.farm.conf.ts', parseRunnerArgs(process.argv.slice(2))).then(code => { openReport(); process.exit(code); });
