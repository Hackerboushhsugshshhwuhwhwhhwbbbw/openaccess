#!/usr/bin/env node
'use strict';
const fs = require('fs');
const { auditHtml, formatText, formatHtml } = require('../src/audit');
const { formatWorkspace } = require('../src/remediation');
const { generateStatement } = require('../src/monitor');

function usage() {
  console.log(`OpenAccess — website accessibility audit (Phase 1 + remediation workspace)

Usage:
  openaccess <file.html | https://url> [--lang ar|en|fr|easy] [--format text|json|html|workspace|statement] [--out file] [--org NAME] [--contact EMAIL] [--fail-on serious|moderate|minor|never]

Examples:
  node bin/openaccess.js examples/bad.html --lang ar
  node bin/openaccess.js examples/good.html --format json
  node bin/openaccess.js https://example.com --format html --out report.html
  node bin/openaccess.js examples/bad.html --lang ar --format workspace --out remediation.html
  node bin/openaccess.js examples/bad.html --lang fr
  node bin/openaccess.js examples/bad.html --lang easy
  node bin/openaccess.js https://example.com --format statement --org "My School" --contact access@example.com --fail-on never --out accessibility.md
  node bin/monitor.js --config examples/monitor.config.json

Exit code is 1 when issues at or above --fail-on severity exist (default: serious).`);
}

async function main() {
  const args = process.argv.slice(2);
  if (!args.length || args.includes('--help') || args.includes('-h')) { usage(); return; }
  const target = args.find((a) => !a.startsWith('--') && !['ar','en','fr','easy','text','json','html','workspace','statement','serious','moderate','minor','never'].includes(a) && !args[args.indexOf(a) - 1]?.startsWith('--'));
  const opt = (name, dflt) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : dflt; };
  if (!target) { usage(); process.exitCode = 2; return; }
  let html;
  if (/^https?:\/\//i.test(target)) {
    const res = await fetch(target, { headers: { 'user-agent': 'OpenAccess/0.1 (+accessibility audit)' } });
    if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${target}`);
    html = await res.text();
  } else {
    html = fs.readFileSync(target, 'utf8');
  }
  const report = auditHtml(html, { lang: opt('lang', 'en') });
  const format = opt('format', 'text');
  const out = format === 'json' ? JSON.stringify({ source: target, ...report }, null, 2) + '\n'
    : format === 'html' ? formatHtml(report, target)
    : format === 'workspace' ? formatWorkspace(report, target, { lang: opt('lang', 'en') })
    : format === 'statement' ? generateStatement({ org: opt('org', null), site: target, contact: opt('contact', null), report })
    : formatText(report, target);
  const outFile = opt('out', null);
  if (outFile) { fs.writeFileSync(outFile, out); console.log(`Wrote ${outFile} — score ${report.score}/100, ${report.total} issues`); }
  else process.stdout.write(out);
  const rank = { minor: 1, moderate: 2, serious: 3 };
  const failOn = opt('fail-on', 'serious');
  if (failOn !== 'never' && report.issues.some((i) => rank[i.severity] >= rank[failOn])) process.exitCode = 1;
}
main().catch((e) => { console.error('Error:', e.message); process.exitCode = 2; });
