'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { auditHtml } = require('../src/audit');
const {
  emptyHistory, loadHistory, saveHistory, summarise,
  appendRun, detectRegression, formatAlert, generateStatement,
} = require('../src/monitor');

const bad = fs.readFileSync(path.join(__dirname, '../examples/bad.html'), 'utf8');
const good = fs.readFileSync(path.join(__dirname, '../examples/good.html'), 'utf8');

test('history appends and regression is detected on worsening', () => {
  const h = emptyHistory();
  const first = appendRun(h, summarise(auditHtml(good), 'page.html', '2026-01-01T00:00:00Z'));
  assert.strictEqual(first.regression, null);
  const second = appendRun(h, summarise(auditHtml(bad), 'page.html', '2026-01-02T00:00:00Z'));
  assert.ok(second.regression, 'expected regression');
  assert.ok(second.regression.scoreDrop > 0);
  assert.ok(second.regression.newRules.includes('img-alt'));
  assert.match(formatAlert(second.regression), /REGRESSION page\.html/);
  // Improving again is not a regression.
  const third = appendRun(h, summarise(auditHtml(good), 'page.html', '2026-01-03T00:00:00Z'));
  assert.strictEqual(third.regression, null);
  assert.strictEqual(h.runs.length, 3);
});

test('detectRegression: identical runs do not alert', () => {
  const a = summarise(auditHtml(bad), 'x.html', '2026-01-01T00:00:00Z');
  const b = summarise(auditHtml(bad), 'x.html', '2026-01-02T00:00:00Z');
  assert.strictEqual(detectRegression(a, b), null);
});

test('history JSON round-trips through disk', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'openaccess-'));
  const file = path.join(dir, 'sub', 'history.json');
  const h = emptyHistory();
  appendRun(h, summarise(auditHtml(good), 'page.html'));
  saveHistory(file, h);
  const loaded = loadHistory(file);
  assert.strictEqual(loaded.runs.length, 1);
  assert.strictEqual(loaded.runs[0].score, 100);
  assert.deepStrictEqual(loadHistory(path.join(dir, 'missing.json')).runs, []);
});

test('statement lists limitations and never claims compliance', () => {
  const s = generateStatement({
    org: 'My School', site: 'https://school.example',
    contact: 'access@school.example', date: '2026-12-31',
    report: auditHtml(bad),
  });
  assert.match(s, /Accessibility statement — My School/);
  assert.match(s, /does not claim WCAG compliance/);
  assert.match(s, /Known limitations/);
  assert.match(s, /access@school\.example/);
  assert.doesNotMatch(s, /fully compliant|conforms to WCAG/i);
  const clean = generateStatement({ report: auditHtml(good) });
  assert.match(clean, /does not mean the site has no barriers/);
});
