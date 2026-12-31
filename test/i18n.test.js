'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { auditHtml, formatText, formatHtml, MESSAGES } = require('../src/audit');
const { LOCALES, UI, resolveLang } = require('../src/i18n');

const bad = fs.readFileSync(path.join(__dirname, '../examples/bad.html'), 'utf8');

test('every locale has messages for every rule', () => {
  const rules = Object.keys(MESSAGES.en);
  assert.strictEqual(rules.length, 16);
  for (const lang of Object.keys(LOCALES)) {
    assert.deepStrictEqual(Object.keys(MESSAGES[lang]).sort(), [...rules].sort(), lang);
    for (const rule of rules) {
      const [title, why, fix] = MESSAGES[lang][rule];
      assert.ok(title && why && fix, `${lang}/${rule}`);
    }
    assert.ok(UI[lang].note && UI[lang].report, lang);
  }
});

test('French report', () => {
  const r = auditHtml(bad, { lang: 'fr' });
  assert.strictEqual(r.lang, 'fr');
  const text = formatText(r, 'bad.html');
  assert.match(text, /Rapport OpenAccess/);
  assert.match(text, /ne prouve pas la conformité WCAG/);
  assert.match(formatHtml(r, 'bad.html'), /<html lang="fr" dir="ltr">/);
});

test('Easy-Read report uses short plain sentences', () => {
  const r = auditHtml(bad, { lang: 'easy' });
  assert.strictEqual(r.lang, 'easy');
  const text = formatText(r, 'bad.html');
  assert.match(text, /easy words/);
  assert.match(text, /does not prove the page follows WCAG/);
  assert.match(formatHtml(r, 'bad.html'), /<html lang="en" dir="ltr">/);
  // Easy-Read titles stay short.
  for (const [title] of Object.values(MESSAGES.easy))
    assert.ok(title.split(/\s+/).length <= 8, title);
});

test('French vague link text is flagged; lang resolution falls back safely', () => {
  const html = '<html lang="fr"><head><title>Titre</title></head><body><h1>Bonjour</h1><a href="/prix">Cliquez ici</a></body></html>';
  const r = auditHtml(html, { lang: 'fr' });
  assert.ok(r.issues.some((i) => i.rule === 'link-text'));
  assert.strictEqual(resolveLang('easy-read'), 'easy');
  assert.strictEqual(resolveLang('xx'), 'en');
  assert.strictEqual(auditHtml(bad, { lang: 'xx' }).lang, 'en');
});

test('tester-network docs exist and forbid unpaid/unconsented testing', () => {
  const dir = path.join(__dirname, '../docs/tester-network');
  for (const f of ['README.md', 'consent.md', 'application.md', 'task-template.md', 'payment.md', 'safeguarding.md'])
    assert.ok(fs.existsSync(path.join(dir, f)), f);
  const all = fs.readdirSync(dir).map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
  assert.match(all, /paid/i);
  assert.match(all, /No real recruitment/);
  assert.match(all, /never.*medical records|not.*ask for medical/i);
});
