# Security

## Report a vulnerability

Report a vulnerability privately through GitHub: open the repository's Security
tab and click "Report a vulnerability". The report is visible only to the
maintainers. The address in
[security.txt](https://thebenmeadows.com/.well-known/security.txt) also works.
Do not open a public issue for a vulnerability.

The source in this repository and the site it builds at
[thebenmeadows.com](https://thebenmeadows.com) are in scope.

## Checks that run

- **Checks** (`.github/workflows/checks.yml`, every pull request and push to
  main): the full `build:netlify` build with its guards (the manifest guards,
  the page budget, the webseed assertion and the on-chain byte comparison), the
  readme and mirrors-page checks, line length and font checks, css-touch-lint,
  gitleaks over the pushed commits, and `npm audit --audit-level=high`.
- **Scorecard** (`.github/workflows/scorecard.yml`, weekly and on push to
  main): the OpenSSF Scorecard checks, with results on the Security tab.
- **CodeQL** code scanning, turned on in the repository settings.
- **Dependabot** (`.github/dependabot.yml`): weekly update pull requests for
  the npm lockfiles at the root and in `tools/news-refresh/` and for the pinned
  actions, 7 days after each release.

`.npmrc` sets `ignore-scripts=true`, so no dependency install script runs on any
builder. Both npm lockfiles were last checked with osv-scanner on 2026-12-31 and
had no known advisories.

## Known, accepted risks

None at present.
