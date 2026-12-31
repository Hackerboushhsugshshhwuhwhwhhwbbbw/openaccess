'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { auditHtml } = require('../src/audit');
const { formatWorkspace, GUIDES } = require('../src/remediation');

const bad = fs.readFileSync(path.join(__dirname, '../examples/bad.html'), 'utf8');
const good = fs.readFileSync(path.join(__dirname, '../examples/good.html'), 'utf8');
const bin = path.join(__dirname, '../bin/openaccess.js');

test('workspace has summary, grouped issues, snippets, checklist and re-test', () => {
  const report = auditHtml(bad);
  const html = formatWorkspace(report, 'examples/bad.html');
  // Summary / score
  assert.match(html, new RegExp(`${report.score}/100`));
  assert.match(html, /Summary/);
  // Grouped by rule with severity badges
  assert.match(html, /Issues grouped by rule/);
  assert.match(html, /class="badge serious"/);
  assert.match(html, /Image has no alt text/);
  // Guided steps + before/after snippets (escaped, readable as code)
  assert.match(html, /Step-by-step fix/);
  assert.match(html, /Before \(problem\)/);
  assert.match(html, /After \(fixed\)/);
  assert.ok(html.includes('&lt;img src=&quot;shop.jpg&quot;&gt;'), 'before snippet');
  assert.ok(html.includes('alt=&quot;Shop front with a green awning&quot;'), 'after snippet');
  assert.ok(html.includes('&lt;label for=&quot;name&quot;&gt;'), 'label after snippet');
  // Checkbox progress persisted in localStorage
  assert.match(html, /type="checkbox" id="fix-img-alt" data-progress="fix-img-alt"/);
  assert.match(html, /<label class="done-label" for="fix-img-alt">/);
  assert.match(html, /localStorage\.getItem/);
  assert.match(html, /localStorage\.setItem/);
  assert.match(html, /id="progress-bar"/);
  // Re-test: exact CLI command + manual keyboard / screen-reader checks
  assert.ok(html.includes('node bin/openaccess.js examples/bad.html --lang en'), 'exact re-run command');
  assert.ok(html.includes('--format workspace --out remediation.html'), 'regenerate command');
  assert.match(html, /Manual keyboard and screen-reader checks/);
  assert.match(html, /press Tab through the whole page/);
  assert.match(html, /Screen reader \(NVDA/);
  // Self-contained: no external assets, print styles, skip link
  assert.doesNotMatch(html, /<link\b/i);
  assert.doesNotMatch(html, /<(script|img|iframe)[^>]*\bsrc\s*=\s*"https?:/i);
  assert.match(html, /@media print/);
  assert.match(html, /class="skip" href="#main">Skip to main content<\/a>/);
  // Honest partial-check note survives
  assert.match(html, /does not prove WCAG compliance/);
});

test('every audited rule has a guide with steps and before/after', () => {
  const rules = new Set(auditHtml(bad).issues.map((i) => i.rule));
  for (const rule of rules) {
    assert.ok(GUIDES[rule], `missing guide for ${rule}`);
    assert.ok(GUIDES[rule].steps.en.length >= 2 && GUIDES[rule].steps.ar.length >= 2, rule);
    assert.ok(GUIDES[rule].before && GUIDES[rule].after, rule);
  }
});

test('Arabic workspace is RTL with Arabic snippets and re-test command', () => {
  const html = formatWorkspace(auditHtml(bad, { lang: 'ar' }), 'examples/bad.html', { lang: 'ar' });
  assert.match(html, /<html lang="ar" dir="rtl">/);
  assert.match(html, /مساحة عمل إصلاح OpenAccess/);
  assert.match(html, /قبل \(المشكلة\)/);
  assert.match(html, /بعد \(الإصلاح\)/);
  assert.ok(html.includes('alt=&quot;واجهة المتجر بمظلة خضراء&quot;'), 'Arabic after snippet');
  assert.ok(html.includes('node bin/openaccess.js examples/bad.html --lang ar'), 'Arabic re-run command');
  assert.match(html, /لا يثبت مطابقة WCAG/);
});

test('workspace report itself passes the own audit with score 100', () => {
  for (const [src, lang] of [[bad, 'en'], [bad, 'ar'], [good, 'en'], [good, 'ar']]) {
    const html = formatWorkspace(auditHtml(src, { lang }), 'examples/page.html', { lang });
    const self = auditHtml(html, { lang });
    assert.strictEqual(self.total, 0, `${lang}: ${JSON.stringify(self.issues, null, 2)}`);
    assert.strictEqual(self.score, 100);
  }
});

test('CLI --format workspace works and text/json/html still work', () => {
  const ws = spawnSync(process.execPath, [bin, 'examples/bad.html', '--lang', 'ar', '--format', 'workspace'],
    { cwd: path.join(__dirname, '..'), encoding: 'utf8' });
  assert.strictEqual(ws.status, 1, 'serious issues still exit 1'); // fail-on default
  assert.match(ws.stdout, /dir="rtl"/);
  assert.match(ws.stdout, /localStorage/);

  for (const [format, pattern] of [['text', /Score:/], ['json', /"score": 100/], ['html', /<h1>OpenAccess/]]) {
    const r = spawnSync(process.execPath, [bin, 'examples/good.html', '--format', format],
      { cwd: path.join(__dirname, '..'), encoding: 'utf8' });
    assert.strictEqual(r.status, 0, `${format}: ${r.stderr}`);
    assert.match(r.stdout, pattern, format);
  }
});
