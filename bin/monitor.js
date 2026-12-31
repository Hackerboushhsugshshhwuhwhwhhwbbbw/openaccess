#!/usr/bin/env node
'use strict';
// OpenAccess Phase 4 — scheduled scan runner.
// Run it from cron / systemd timer / CI on a schedule. It audits every
// target in a JSON config, appends results to a history JSON file, prints
// regression alerts, and exits 1 if any target regressed (so CI/cron mail
// or a webhook wrapper can notify a human). No telemetry, no account.
//
// Config example: examples/monitor.config.json
//   { "lang": "en", "history": "history.json",
//     "targets": ["examples/good.html", "https://example.com"] }

const fs = require('fs');
const { auditHtml } = require('../src/audit');
const { loadHistory, saveHistory, summarise, appendRun, formatAlert } = require('../src/monitor');

async function fetchTarget(target) {
  if (/^https?:\/\//i.test(target)) {
    const res = await fetch(target, { headers: { 'user-agent': 'OpenAccess/0.6 (+accessibility monitor)' } });
    if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${target}`);
    return res.text();
  }
  return fs.readFileSync(target, 'utf8');
}

async function main() {
  const args = process.argv.slice(2);
  const opt = (name, dflt) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : dflt; };
  if (args.includes('--help') || args.includes('-h')) {
    console.log('Usage: node bin/monitor.js --config monitor.config.json [--history history.json] [--alerts alerts.txt]');
    return;
  }
  const configFile = opt('config', 'monitor.config.json');
  const config = JSON.parse(fs.readFileSync(configFile, 'utf8'));
  const historyFile = opt('history', config.history || 'history.json');
  const alertsFile = opt('alerts', config.alerts || null);
  const lang = config.lang || 'en';
  const targets = config.targets || [];
  if (!targets.length) throw new Error('Config has no targets');

  const history = loadHistory(historyFile);
  const alerts = [];
  for (const target of targets) {
    const html = await fetchTarget(target);
    const report = auditHtml(html, { lang });
    const summary = summarise(report, target);
    const { regression } = appendRun(history, summary);
    console.log(`${target} — score ${report.score}/100, ${report.total} issues${regression ? ' — REGRESSION' : ''}`);
    if (regression) alerts.push(formatAlert(regression));
  }
  saveHistory(historyFile, history);
  console.log(`History: ${historyFile} (${history.runs.length} runs)`);
  if (alerts.length) {
    const text = alerts.join('\n');
    process.stdout.write('\n' + text);
    if (alertsFile) fs.appendFileSync(alertsFile, text + '\n');
    process.exitCode = 1;
  }
}
main().catch((e) => { console.error('Error:', e.message); process.exitCode = 2; });
