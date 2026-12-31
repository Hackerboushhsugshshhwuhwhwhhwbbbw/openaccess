# OpenAccess accessible templates (Phase 3)

Eight standalone, single-file HTML form templates — four forms, each in
English (LTR) and Arabic (RTL). No JavaScript, no external assets, inline
CSS only, each file under 15 KB, so they work on slow connections and cheap
phones. Copy a file, point the form at your server, and replace the example
content.

| Form | English | Arabic |
| --- | --- | --- |
| Course enrolment | `enrolment.en.html` | `enrolment.ar.html` |
| Clinic appointment booking | `clinic-booking.en.html` | `clinic-booking.ar.html` |
| Job application | `job-application.en.html` | `job-application.ar.html` |
| Checkout (pay on delivery) | `checkout.en.html` | `checkout.ar.html` |

## What is built in

- Semantic landmarks (`header`, `nav`, `main`, `footer`), a skip link to
  `#main`, exactly one `h1`, and headings in logical order.
- Every field has a visible `<label>`; required/optional is written in words,
  not shown by colour or an asterisk alone.
- Every field has a hint connected with `aria-describedby`.
- Radio and checkbox groups use `fieldset`/`legend`; each option is labelled.
- `autocomplete` attributes (`name`, `email`, `tel`, `street-address`, …) and
  suitable `type`/`inputmode` values, so browsers and phones can help.
- Visible focus outline (never removed), text contrast at least 4.5:1
  (body `#111` on `#fff`, links `#0645ad`, button white on `#0b5cad`),
  tap targets at least 44 px, and zoom is allowed (no `user-scalable=no`).
- Correct `lang`/`dir` (`en`/`ltr`, `ar`/`rtl`); email and phone inputs stay
  left-to-right inside the Arabic pages, and the CSS uses logical properties
  (`margin-inline`, `inset-inline-start`, …) so layout mirrors automatically.
- Descriptive link and button text ("Submit enrolment", not "Click here").
- The checkout never asks for card numbers: payment is cash or card **on
  delivery**, which suits cash-on-delivery markets and avoids handling card
  data in a plain form.

## Using a template

1. Copy the file into your site (keep it as one file, or split the CSS out
   later if you prefer — keep the focus and contrast rules if you do).
2. Replace the form's `action="#"` with your server endpoint.
3. Replace the example options, prices, and contact details
   (`support@example.org`, `+213 00 000 000`) with your own.
4. If you add or rename fields, keep the pattern: unique `id`, matching
   `<label for="…">`, a hint element whose `id` is listed in the field's
   `aria-describedby`, and `fieldset`/`legend` for groups.

## Error handling (server-side, no JavaScript required)

Native browser validation (`required`, `type="email"`, …) works as-is. For
server-side validation, follow the error-summary pattern documented in an
HTML comment inside each template, just above the `<form>`:

- Re-render the page keeping the values the user entered.
- Put a summary box (`class="error-summary"`, styles included) at the top of
  `main` with a heading like "There is a problem" / «توجد مشكلة» and a list
  of links, one per error, each linking to the field's `id`.
- Give the summary `tabindex="-1"` and `role="alert"`, or move focus to it
  with a small optional script (progressive enhancement only — the form must
  still work without it).
- Mark each invalid field `aria-invalid="true"`, add an error message
  element (`class="error-text"`) next to it, and add that message's `id` to
  the field's `aria-describedby`. Example:

  ```html
  <label for="email">Email address (required)</label>
  <p class="hint" id="email-hint">We send your confirmation to this address.</p>
  <p class="error-text" id="email-error">Enter an email address, like name@example.org</p>
  <input id="email" name="email" type="email" required
         aria-invalid="true" aria-describedby="email-hint email-error">
  ```

- Never rely on colour alone: the summary and the error text carry the
  meaning.

## Customising safely

- **Colours:** keep contrast at or above 4.5:1 for normal text. If you change
  the button or link colour, check the new pairing before shipping.
- **Focus:** keep a clearly visible focus outline on every interactive
  element; do not remove it for looks.
- **Targets and zoom:** keep tap targets at least 44 px and never disable
  zoom in the viewport meta.
- **RTL:** keep `dir="rtl"` on Arabic pages and prefer logical CSS
  properties over `left`/`right` so both directions keep working.
- **Text:** keep labels, hints and button text plain and descriptive in the
  page's language; say what happens ("Request appointment"), not "Submit".

## Honesty note

These templates pass OpenAccess's own partial automated check
(`auditHtml`, score 100, 0 issues — enforced by `test/templates.test.js`),
but that check covers only a subset of accessibility issues. **Passing it
does not prove WCAG compliance.** Automated checks cannot judge whether hint
text is understandable, whether the reading order makes sense, or how the
form feels with a screen reader. Human testing is essential: complete each
form with a keyboard only, zoom to 200–400%, try a screen reader (for
example NVDA, VoiceOver, or TalkBack, including in Arabic), and — most
importantly — test with disabled users before relying on these templates in
production.

## Checking your copy

From the repository root:

```sh
npm test                     # includes the template audit + size checks
node bin/openaccess.js templates/enrolment.ar.html --lang ar
```
