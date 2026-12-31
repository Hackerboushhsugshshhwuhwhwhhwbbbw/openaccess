'use strict';
// OpenAccess Phase 4 — monitoring & evidence.
// History is a plain JSON file the owner controls (self-host first, no
// telemetry). A regression = score drop, more issues, or a new rule
// appearing versus the previous run for the same target.
// The accessibility statement generator NEVER claims compliance: it states
// what was checked, known limitations found, and how to report barriers.

const fs = require('fs');
const path = require('path');

function emptyHistory() { return { tool: 'openaccess', version: 1, runs: [] }; }

function loadHistory(file) {
  if (!file || !fs.existsSync(file)) return emptyHistory();
  const raw = fs.readFileSync(file, 'utf8').trim();
  if (!raw) return emptyHistory();
  const data = JSON.parse(raw);
  if (!Array.isArray(data.runs)) throw new Error(`Invalid history file: ${file}`);
  return data;
}

function saveHistory(file, history) {
  fs.mkdirSync(path.dirname(path.resolve(file)), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(history, null, 2) + '\n');
}

function summarise(report, target, at) {
  const rules = {};
  for (const i of report.issues) rules[i.rule] = (rules[i.rule] || 0) + 1;
  return {
    target,
    at: at || new Date().toISOString(),
    lang: report.lang,
    score: report.score,
    total: report.total,
    counts: { ...report.counts },
    rules,
  };
}

function previousRun(history, target) {
  const runs = history.runs.filter((r) => r.target === target);
  return runs.length ? runs[runs.length - 1] : null;
}

// Compare a new summary with the previous one. Returns regression object
// or null when there is no previous run or nothing got worse.
function detectRegression(prev, next) {
  if (!prev) return null;
  const newRules = Object.keys(next.rules).filter((r) => !(r in prev.rules));
  const worseRules = Object.keys(next.rules)
    .filter((r) => r in prev.rules && next.rules[r] > prev.rules[r])
    .map((r) => ({ rule: r, before: prev.rules[r], after: next.rules[r] }));
  const scoreDrop = prev.score - next.score;
  const totalIncrease = next.total - prev.total;
  if (scoreDrop <= 0 && totalIncrease <= 0 && !newRules.length && !worseRules.length) return null;
  return {
    target: next.target,
    at: next.at,
    previousAt: prev.at,
    scoreBefore: prev.score,
    scoreAfter: next.score,
    scoreDrop: Math.max(0, scoreDrop),
    totalBefore: prev.total,
    totalAfter: next.total,
    newRules,
    worseRules,
  };
}

function appendRun(history, summary) {
  const prev = previousRun(history, summary.target);
  const regression = detectRegression(prev, summary);
  history.runs.push(summary);
  return { previous: prev, regression };
}

function formatAlert(regression) {
  if (!regression) return '';
  const lines = [
    `REGRESSION ${regression.target}`,
    `Score ${regression.scoreBefore} -> ${regression.scoreAfter} | Issues ${regression.totalBefore} -> ${regression.totalAfter}`,
    `Previous run: ${regression.previousAt} | This run: ${regression.at}`,
  ];
  if (regression.newRules.length) lines.push(`New rules: ${regression.newRules.join(', ')}`);
  for (const w of regression.worseRules) lines.push(`More of ${w.rule}: ${w.before} -> ${w.after}`);
  lines.push('Partial automated check only — investigate, fix, and re-test with disabled users.');
  return lines.join('\n') + '\n';
}

// Accessibility statement (Markdown). Honest by construction: it lists
// known limitations from the audit and explicitly refuses to claim
// WCAG compliance from an automated partial check.
function generateStatement(opts = {}) {
  const org = opts.org || '[Organisation name]';
  const site = opts.site || '[website address]';
  const contact = opts.contact || '[email or phone for accessibility feedback]';
  const date = opts.date || new Date().toISOString().slice(0, 10);
  const report = opts.report || null;
  const limitations = [];
  if (report && report.issues && report.issues.length) {
    const byRule = new Map();
    for (const i of report.issues) {
      if (!byRule.has(i.rule)) byRule.set(i.rule, { title: i.title, count: 0 });
      byRule.get(i.rule).count++;
    }
    for (const { title, count } of byRule.values())
      limitations.push(`- ${title} (${count} occurrence${count === 1 ? '' : 's'} found in the latest automated check)`);
  }
  const lines = [
    `# Accessibility statement — ${org}`,
    '',
    `This statement applies to ${site}.`,
    '',
    `Last reviewed: ${date}.`,
    '',
    '## Our commitment',
    '',
    'We want everyone to be able to use this website, including disabled people.',
    'We work to remove barriers and we welcome reports of problems.',
    '',
    '## How this site was checked',
    '',
    'The site was checked with OpenAccess, an open-source automated tool.',
    'Automated checks catch only part of accessibility problems.',
    '**This statement does not claim WCAG compliance.**',
    'Human testing with disabled users is essential and is part of our process.',
    '',
    '## Known limitations',
    '',
    ...(limitations.length ? limitations : ['- No issues were detected by the latest partial automated check. This does not mean the site has no barriers.']),
    '',
    '## Feedback and contact',
    '',
    `If you find a barrier, or need information in another format, contact us: ${contact}.`,
    'Please tell us the page address and what went wrong. We will reply and work on a fix.',
    '',
    '## Enforcement',
    '',
    'If you are not happy with our reply, you may contact the relevant national equality or digital-accessibility body in your country.',
    '',
  ];
  return lines.join('\n');
}

module.exports = {
  emptyHistory, loadHistory, saveHistory, summarise,
  previousRun, detectRegression, appendRun, formatAlert, generateStatement,
};
