# finpay-quality-platform

A banking and retail checkout test app with Playwright (TypeScript), REST/GraphQL API checks, axe accessibility scans, k6 load tests, and CI configs.

## Folders

- `app/` — Node.js server (`server.js`) and static UI (`public/`). Exposes login, checking/savings accounts, fund transfers, retail cart/checkout, a transaction ledger, `/graphql`, `/health`, and `/api/test/reset`.
- `tests/ui/` — Page objects (`pages/`), fixtures (`fixtures/`), and specs (`specs/`) tagged with `@smoke`, `@regression`, and `@a11y`.
- `tests/api/` — REST + Zod contract tests and GraphQL ledger checks.
- `tests/performance/` — k6 load test (`k6-load-test.js`) checking p95 latency under 300ms and error rate under 1%.
- `tests/java-restassured/` — Small Maven + TestNG + REST Assured example against the same `/api/transfers` endpoint.
- `scripts/triage-failures.ts` — Parses `test-results/results.json` and groups failures by timeout, locator error, or assertion failure.

## Setup & Commands

```bash
npm install
npx playwright install chromium
npm run typecheck
npm run test:all
```

Other scripts:
- `npm run test:smoke` — `@smoke` tests on Chromium
- `npm run test:regression` — `@regression` tests on Chromium
- `npm run test:api` — REST + GraphQL API suite
- `npm run test:a11y` — WCAG 2.1 AA accessibility checks
- `npm run triage` — Summarize failures from the last JSON test report
- `npm run app:start` — Run the app at `http://127.0.0.1:3100`

## Environment Variables

- `PORT` — Server port (default `3100`)
- `BASE_URL` — Target URL for Playwright and k6 (default `http://127.0.0.1:3100`)
