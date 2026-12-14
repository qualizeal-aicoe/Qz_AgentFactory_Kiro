/**
 * Splits the runner's arguments into WebdriverIO args and Cucumber filters.
 *   npm run test:android -- --tags "@regression and not @android"
 *   npm run test:android -- --name "sign in"        (regex on the scenario name)
 * Tags and name reach the WDIO config through CUCUMBER_TAGS / CUCUMBER_NAME. Other args go to `wdio` unchanged.
 */
function parseRunnerArgs(argv) {
    const wdioArgs = [];
    for (let i = 0; i < argv.length; i++) {
        const a = argv[i];
        if (a === '--tags') process.env.CUCUMBER_TAGS = argv[++i];
        else if (a.startsWith('--tags=')) process.env.CUCUMBER_TAGS = a.slice(7);
        else if (a === '--name') process.env.CUCUMBER_NAME = argv[++i];
        else if (a.startsWith('--name=')) process.env.CUCUMBER_NAME = a.slice(7);
        else wdioArgs.push(a);
    }
    return wdioArgs;
}

module.exports = { parseRunnerArgs };
