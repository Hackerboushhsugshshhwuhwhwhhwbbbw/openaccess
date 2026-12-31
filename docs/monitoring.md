# Monitoring & evidence (Phase 4)

Scheduled scans keep a fixed site fixed. OpenAccess stores history in a
plain JSON file **you** control — self-host first, no telemetry, no account.

## Run a scheduled scan

```sh
cp examples/monitor.config.json monitor.config.json   # edit targets/lang
node bin/monitor.js --config monitor.config.json
```

- Appends one run per target to the history JSON (`history.json` by default).
- Prints a `REGRESSION` alert and exits `1` when a target got worse than its
  previous run: score drop, more issues, a new rule, or more of a rule.
- `--alerts alerts.txt` also appends alerts to a file for mail/webhook wrappers.

## Schedule it

Cron (daily 07:00):

```cron
0 7 * * * cd /path/to/openaccess && node bin/monitor.js --config monitor.config.json --alerts alerts.txt
```

GitHub Actions (in your own repository, after you choose to publish):

```yaml
name: accessibility-monitor
on:
  schedule: [{ cron: '0 7 * * *' }]
  workflow_dispatch: {}
jobs:
  monitor:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20 }
      - run: node bin/monitor.js --config monitor.config.json
```

A failing run means a regression — investigate before merging/deploying.

## Accessibility statement

```sh
node bin/openaccess.js https://example.com --format statement \
  --org "My School" --contact access@example.com \
  --fail-on never --out accessibility.md
```

The generated statement lists known limitations from the latest check and a
feedback contact. **It never claims WCAG compliance** — an automated partial
check cannot prove compliance, and fake statements/overlay widgets are
exactly what OpenAccess refuses to sell. Review and edit it before publishing;
add your real enforcement route and review date.
