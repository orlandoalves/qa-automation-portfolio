# QA Automation Portfolio

![QA pipeline](https://github.com/orlandoalves/qa-automation-portfolio/actions/workflows/ci.yml/badge.svg)

**EN** · Test automation showcase by **Orlando Alves de Souza Jr**, Senior QA Engineer / SDET.
**PT** · Portfólio de automação de testes de **Orlando Alves de Souza Jr**, QA Sênior / SDET.

[LinkedIn](https://www.linkedin.com/in/orlandoalves)

---

## What is inside / O que tem aqui

| Layer | Tooling | What it shows |
|---|---|---|
| UI E2E | Playwright + TypeScript | Page Object Model, custom fixtures, data-driven negative tests, business-rule assertions |
| Mobile web | Playwright device emulation (Pixel 7) | `@smoke` subset running on a mobile viewport |
| API | Playwright `request` | Full CRUD flow, token auth, negative/security checks (403 without auth), contract/shape checks, response-time budget |
| Performance | k6 | Ramping load scenario with p95 thresholds per endpoint and error-rate SLO |
| CI/CD | GitHub Actions | Type check → API and UI jobs in parallel, browser matrix, HTML/JUnit reports as artifacts, nightly schedule, on-demand performance run |

Systems under test are public practice apps: [Sauce Demo](https://www.saucedemo.com) (UI) and [Restful Booker](https://restful-booker.herokuapp.com/apidoc/index.html) (API). Their demo credentials are published by the providers.

## Project structure

```
tests/
  ui/
    pages/            # Page Objects: Login, Inventory, Checkout
    fixtures.ts       # custom fixtures (e.g. "loggedIn" session)
    login.spec.ts     # positive + data-driven negative login cases
    checkout.spec.ts  # cart, checkout, totals, sorting
  api/
    booking.spec.ts   # CRUD, auth, negative and contract checks
performance/
  k6/booking-load.js  # load scenario with thresholds
.github/workflows/ci.yml
```

## How to run / Como executar

```bash
npm ci
npx playwright install --with-deps chromium

npm test              # all projects
npm run test:ui       # UI (desktop Chrome)
npm run test:api      # API only
npm run report        # open the HTML report

# performance (requires k6: https://grafana.com/docs/k6/latest/set-up/install-k6/)
npm run perf
```

## Testing approach / Abordagem de testes

- **Risk-based**: checkout and auth flows get the deepest coverage because they carry the most business risk.
- **Shift-left friendly**: tests are readable enough to be reviewed alongside acceptance criteria.
- **Stable by design**: `data-test` selectors only, no fixed waits, retries and traces only on CI to investigate flakiness instead of hiding it.
- **Fast feedback**: API tests run in seconds and gate the slower UI suite in CI.

## Other repositories

Earlier work with Selenium, Cypress, mobile (Java) and unit testing is in my other repositories on this profile.
