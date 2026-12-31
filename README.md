# OpenAccess

Open-source (MIT), self-hostable website accessibility auditing with plain-language reports in **Arabic, English, French and Easy-Read English**.

1.3 billion people — 1 in 6 of us — experience significant disability (WHO). Most websites still block them with missing labels, vague links, low contrast and broken keyboard focus. OpenAccess helps schools, clinics, municipalities, NGOs, banks, employers and shops find and fix those barriers, then keep them fixed.

## Phases 1–6 (this release)

**Phase 4 — monitoring & evidence:** `bin/monitor.js` runs scheduled scans from a JSON config, appends to a history JSON you control, prints regression alerts (score drop / new rule / more issues) and exits 1 on regression for cron/CI. `--format statement` generates an honest accessibility statement listing known limitations — it never claims WCAG compliance. See `docs/monitoring.md`.

**Phase 5 — paid disabled-tester network:** workflow and forms in `docs/tester-network/` — principles, application (minimum data), plain-language consent, task sheet, payment policy, safeguarding. **No real recruitment yet**; that starts only with a named coordinator, lawful basis, secure storage and a working payment route.

**Phase 6 — localisation / Easy-Read:** `--lang fr` (French) and `--lang easy` (Easy-Read English: short sentences, common words) join Arabic/English. All locales share one i18n structure in `src/i18n.js`; every rule has messages in every locale (tested).

**Phase 2 — remediation workspace:** `--format workspace` writes one self-contained, offline HTML workspace: issues grouped by rule, guided step-by-step fixes with before/after code snippets (Arabic and English), a progress checklist saved in the browser, exact re-test commands, and manual keyboard/screen-reader checks. The workspace report itself passes the OpenAccess audit with 100/100. Example: `examples/workspace-ar.html`.

**Phase 3 — accessible building blocks:** `templates/` holds enrolment, clinic-booking, job-application and checkout forms, each in English (LTR) and Arabic (RTL). Single files, inline CSS, no JavaScript required, under 15 KB each, every one scoring 100/100 in the partial audit. See `templates/README.md`.

## Phase 1: audit engine

A dependency-light Node.js scanner (no packages to install) that checks HTML files or URLs for common WCAG issues:

- missing page language (`lang`) and page title
- images without alt text
- form fields without labels (a placeholder is not a label)
- buttons without an accessible name
- empty or vague link text ("click here" / «اضغط هنا»)
- heading structure (missing/multiple `h1`, skipped levels)
- low text contrast in inline styles (ratio shown, WCAG AA target 4.5:1)
- keyboard traps: positive `tabindex`, removed focus outline
- zoom disabled in the viewport meta
- duplicate `id`s, iframes without titles, videos without captions

Every issue is reported in plain language: what it is, **why it matters to a real person**, and how to fix it — in Arabic or English.

> **Honesty note:** automated checks catch only part of accessibility problems. OpenAccess never claims WCAG compliance. Human testing with disabled users is essential and is Phase 5 of the roadmap.

## Quick start

Requires Node.js 18+. No dependencies, nothing to install, works offline.

```sh
# Audit a local file, Arabic report
node bin/openaccess.js examples/bad.html --lang ar

# Audit a clean page, English report
node bin/openaccess.js examples/good.html

# Audit a live URL and save an HTML report
node bin/openaccess.js https://example.com --format html --out report.html

# Machine-readable output for CI
node bin/openaccess.js examples/good.html --format json

# Guided remediation workspace (Arabic, offline HTML)
node bin/openaccess.js examples/bad.html --lang ar --format workspace --out workspace.html

# Audit an accessible template
node bin/openaccess.js templates/checkout.ar.html

# French / Easy-Read reports
node bin/openaccess.js examples/bad.html --lang fr
node bin/openaccess.js examples/bad.html --lang easy

# Honest accessibility statement (never claims compliance)
node bin/openaccess.js https://example.com --format statement --org "My School" --contact access@example.com --fail-on never --out accessibility.md

# Scheduled monitoring scan (history JSON + regression alerts)
node bin/monitor.js --config examples/monitor.config.json
```

Exit code is `1` when serious issues exist (change with `--fail-on moderate|minor|never`), so it can gate a CI pipeline.

## Tests

```sh
npm test
```

## Example output

`examples/bad.html` scores low and lists each barrier with its fix; `examples/good.html` passes this partial check with 100/100. A saved Arabic example report is in `examples/report-ar.txt`.

## Roadmap (complete platform, phased)

1. **Audit engine** — done: CLI, Arabic/English plain-language reports.
2. **Remediation workspace** — done: guided fixes, snippets, checklist, re-test. (PDF checking still to come.)
3. **Accessible building blocks** — done: enrolment, clinic booking, job and checkout templates, RTL/LTR, low-bandwidth.
4. **Monitoring & evidence** — done: scheduled scans, history JSON, regression alerts, honest accessibility statements. Never fake compliance, never an overlay widget.
5. **Paid disabled-tester network** — workflow/forms done (`docs/tester-network/`); real recruitment not started. Testers paid for their expertise.
6. **Localisation / Easy-Read layer** — done for audit reports: Arabic, English, French, Easy-Read English via `src/i18n.js`; more languages and workspace localisation next.

Income model (ethical): paid hosted monitoring, fixed-fee audits/remediation, training, sponsorships and grants — cross-subsidising free use for schools, clinics and NGOs. Disabled end-users are never charged and data is never sold.

## Components & licences

All phases so far are original code with **zero dependencies**, so there are no third-party licence obligations. Mature components considered for later phases: axe-core (MPL-2.0), Pa11y (LGPL-3.0), Playwright (Apache-2.0) — licences to be re-checked and honoured before any integration.

## Licence

MIT — see `LICENSE`. Use it, self-host it, improve it, share it.
