'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { auditHtml } = require('../src/audit');

const TEMPLATES_DIR = path.join(__dirname, '../templates');
const MAX_BYTES = 15 * 1024;

const EXPECTED = [
  'checkout.ar.html',
  'checkout.en.html',
  'clinic-booking.ar.html',
  'clinic-booking.en.html',
  'enrolment.ar.html',
  'enrolment.en.html',
  'job-application.ar.html',
  'job-application.en.html',
];

const files = fs.readdirSync(TEMPLATES_DIR)
  .filter((f) => f.endsWith('.html'))
  .sort();

test('all eight Phase 3 templates exist (4 forms x English/Arabic)', () => {
  assert.deepStrictEqual(files, EXPECTED);
});

for (const file of files) {
  test(`${file} passes the partial audit with score 100 and is under 15 KB`, () => {
    const full = path.join(TEMPLATES_DIR, file);
    const html = fs.readFileSync(full, 'utf8');
    const bytes = fs.statSync(full).size;
    assert.ok(bytes < MAX_BYTES, `${file} is ${bytes} bytes, expected < ${MAX_BYTES}`);

    const report = auditHtml(html);
    assert.strictEqual(report.total, 0,
      `${file} audit issues: ${JSON.stringify(report.issues, null, 2)}`);
    assert.strictEqual(report.score, 100, `${file} score ${report.score}, expected 100`);

    // Language/direction and the skip link are part of the template contract.
    if (file.endsWith('.ar.html')) {
      assert.match(html, /<html lang="ar" dir="rtl">/, `${file} must be Arabic RTL`);
    } else {
      assert.match(html, /<html lang="en" dir="ltr">/, `${file} must be English LTR`);
    }
    assert.match(html, /href="#main"/, `${file} must have a skip link to #main`);
    assert.strictEqual((html.match(/<h1\b/g) || []).length, 1,
      `${file} must have exactly one h1`);
  });
}
