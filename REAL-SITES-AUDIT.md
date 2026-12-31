# Real-sites audit — 2026-12-31

OpenAccess was tested against 10 diverse public homepages (government,
university, clinic/hospital, bank, e-commerce, NGO, news; Algeria + global).
Method: **one homepage request per site**, identifying as
`OpenAccess/0.6 (+accessibility audit; one homepage request)`, HTML saved
locally, then audited offline in English and Arabic with the CLI
(`--format json --fail-on never`). No site was contacted, nothing was
published. Arabic and English runs gave identical scores/totals on every
site, as expected (same rules, translated messages).

Three first choices could not be fetched and were replaced, one request
each: Algeria Interior ministry (connection closed), Mayo Clinic (403),
Jumia DZ (403). Replacements: MESRS (Algeria), NHS (UK), Ouedkniss.

## Results (after false-positive fixes below)

| Site | Category | Score | Issues | Serious | Moderate | Main rules |
|---|---|---:|---:|---:|---:|---|
| https://www.gov.uk/ | Government (global) | 100 | 0 | 0 | 0 | — |
| https://www.nhs.uk/ | Clinic/hospital (UK) | 100 | 0 | 0 | 0 | — |
| https://www.mit.edu/ | University (global) | 95 | 1 | 0 | 1 | heading-skip ×1 |
| https://www.ouedkniss.com/ | E-commerce (Algeria) | 95 | 1 | 0 | 1 | heading-h1 ×1 |
| https://www.bbc.com/ | News (global) | 70 | 6 | 0 | 6 | duplicate-id ×5, heading-h1 ×1 |
| https://www.aps.dz/ | News (Algeria) | 0 | 16 | 9 | 7 | button-name ×9, link-text ×6, heading-h1 |
| https://www.redcross.org/ | NGO | 0 | 23 | 3 | 20 | link-text ×10, duplicate-id ×6, heading-skip ×3, img-alt ×2 |
| https://www.univ-alger.dz/ | University (Algeria) | 0 | 52 | 2 | 50 | link-text ×49, form-label, button-name, heading-h1 |
| https://www.mesrs.dz/ | Government (Algeria) | 0 | 66 | 2 | 64 | link-text ×36, focus-outline ×16, duplicate-id ×8, heading-skip ×4 |
| https://www.bna.dz/ | Bank (Algeria) | 0 | 80 | 13 | 67 | link-text ×56, form-label ×10, duplicate-id ×9, button-name ×3 |

Score note: the score floors at 0 (100 − 10·serious − 5·moderate − 2·minor),
so it saturates on issue-heavy homepages; compare counts, not just scores.

## False positives found and fixed in the scanner

First run vs after fixes: MIT 50→95, BBC 10→70, Ouedkniss 85→95,
BNA 121→80 issues, MESRS 87→66, Red Cross 36→23, APS 20→16,
Univ-Alger 54→52. GOV.UK and NHS stayed 100/0.

1. **Link/button name from image alt / SVG title** — MIT's 7 "empty" links
   were logo/image links named by `alt`; now counted as accessible name.
   `aria-labelledby` also honoured.
2. **Hidden elements skipped** — Ouedkniss 1×1 tracking pixel
   (`display:none`) and MIT's hidden Google Tag Manager iframe
   (0×0, `display:none`) are no longer flagged.
3. **Script/style/comment/template content blanked** before DOM checks
   (offsets preserved), so JS strings and inert templates are not audited
   as page elements or duplicate ids.
4. **Wrapping `<label>` counts** as a form label, not only `label[for]`.
5. **Muted decorative video** (APS autoplay/loop/muted banner) no longer
   flagged for missing captions.
6. **Focus outline** now flagged only in `:focus` CSS rules with no visible
   replacement in the same rule. Component `outline:0` with its own focus
   style (BBC) was the biggest inflation; MESRS still has 16 real
   `:focus { outline: none }`-style rules.

A regression test covering these cases was added
(`test/audit.test.js`); full suite: **29/29 pass**.

## Remaining findings look real (spot-checked)

- Univ-Alger: 49 unnamed/vague links — image links with `alt=""`, empty
  date links (`<time>` with no text), icon links.
- BNA: social icon links with no name, 40× «اقرأ المزيد» links, unlabelled
  search/language/form fields, duplicate ids.
- MESRS: image links with empty alt, `:focus` outline removal, duplicate ids.
- APS: 9 icon buttons with no accessible name.
- Red Cross: icon links `alt` empty, duplicate ids, heading skips.

## Limits (static scan)

- Homepage HTML only, no JavaScript rendering: JS-built pages (APS,
  Ouedkniss, BBC) may gain an `h1`/labels after scripts run, so
  `heading-h1` there is "not in static HTML", not proof of absence.
- No rendered layout: contrast is inline-style only; external CSS,
  focus visibility in practice, keyboard order and screen-reader behaviour
  are not tested.
- Accessible-name computation is an approximation (text + img alt +
  SVG title + aria-label/labelledby/title), not the full accName algorithm.
- Automated checks catch only part of accessibility problems; this audit
  does not prove WCAG compliance or non-compliance. Human testing with
  disabled users remains essential.
