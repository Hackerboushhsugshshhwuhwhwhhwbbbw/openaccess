'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { auditHtml, formatText, formatHtml, contrastRatio, parseColor } = require('../src/audit');

const bad = fs.readFileSync(path.join(__dirname, '../examples/bad.html'), 'utf8');
const good = fs.readFileSync(path.join(__dirname, '../examples/good.html'), 'utf8');

test('bad example triggers the expected rules', () => {
  const r = auditHtml(bad);
  const rules = new Set(r.issues.map((i) => i.rule));
  for (const rule of ['html-lang','doc-title','img-alt','form-label','button-name','link-text','heading-h1','heading-skip','contrast','focus-tabindex','focus-outline','viewport-zoom','duplicate-id','iframe-title','video-captions'])
    assert.ok(rules.has(rule), `missing rule ${rule}`);
  assert.ok(r.score < 50);
});

test('good example passes the partial check', () => {
  const r = auditHtml(good);
  assert.strictEqual(r.total, 0, JSON.stringify(r.issues, null, 2));
  assert.strictEqual(r.score, 100);
});

test('Arabic report is plain-language and honest about limits', () => {
  const text = formatText(auditHtml(bad, { lang: 'ar' }), 'bad.html');
  assert.match(text, /تقرير OpenAccess/);
  assert.match(text, /لا يثبت مطابقة WCAG/);
  assert.match(formatHtml(auditHtml(bad, { lang: 'ar' }), 'bad.html'), /dir="rtl"/);
});

test('contrast ratio math', () => {
  assert.ok(Math.abs(contrastRatio(parseColor('#000'), parseColor('#fff')) - 21) < 0.1);
  assert.ok(contrastRatio(parseColor('#aaaaaa'), parseColor('#ffffff')) < 4.5);
});

test('real-site false positives: img-alt link name, hidden tracking, script ids, wrapped label, muted video', () => {
  const html = `<html lang="en"><head><title>T</title><style>.btn{outline:0}.btn:focus-visible{box-shadow:0 0 0 3px #000}</style>
  <script>var x='<div id="a"></div><a href="/x"></a>';</script></head><body><h1>T</h1>
  <a href="/home"><img src="logo.png" alt="Home"></a>
  <button><svg><title>Search</title></svg></button>
  <img src="pixel.gif" width="1" height="1" style="display:none">
  <iframe src="https://www.googletagmanager.com/ns.html" height="0" width="0" style="display:none;visibility:hidden"></iframe>
  <label>Name <input type="text"></label>
  <video src="banner.webm" autoplay loop muted playsinline></video>
  <div id="a"></div></body></html>`;
  assert.strictEqual(auditHtml(html).total, 0, JSON.stringify(auditHtml(html).issues, null, 2));
});

test('labelled field and decorative image pass', () => {
  const html = '<html lang="ar"><head><title>عنوان</title></head><body><h1>مرحبا</h1><img src="x.png" alt=""><label for="n">الاسم</label><input id="n"></body></html>';
  assert.strictEqual(auditHtml(html).total, 0);
});
