#!/usr/bin/env node
/** Opens the HTML report (reports/extent/report.html). */
const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, '..', 'reports', 'extent', 'report.html');
if (!fs.existsSync(file)) { console.log('No report yet: run the tests first.'); process.exit(0); }
process.env.NO_OPEN = '';
require('./lib').openReport();
console.log(`Report: ${file}`);
