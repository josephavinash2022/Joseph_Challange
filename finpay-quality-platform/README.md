# FinPay Quality Engineering Platform

A full-stack **Banking & Retail E-Commerce Quality Engineering Platform** designed to demonstrate modern SDET / Senior QA Automation architecture across UI, REST/GraphQL APIs, Accessibility, Performance, Containerization, and CI/CD.

## Architecture Overview

- **System Under Test (`app/`)**: Lightweight Node.js banking & retail commerce portal with Checking/Savings accounts, Fund Transfers (with $10,000 regulatory limit & overdraft rules), Retail Cart/Checkout with promo codes, Transaction Ledger, REST API, and GraphQL endpoint.
- **UI Automation (`tests/ui/`)**: Playwright + TypeScript using Page Object Models (`LoginPage`, `PortalPage`), `storageState` auth reuse, custom fixtures with deterministic `/api/test/reset` isolation, cross-browser projects (Chromium, Firefox, WebKit), and `@axe-core/playwright` WCAG 2.1 AA checks.
- **API & Contract Validation (`tests/api/`)**: Playwright `APIRequestContext` + **Zod** runtime schema validation + GraphQL ledger verification.
- **Java / REST Assured Reference (`tests/java-restassured/`)**: Maven + TestNG + REST Assured test suite demonstrating multi-language framework readiness.
- **Performance (`tests/performance/`)**: `k6` load test with SLA thresholds (`p(95) < 300ms`, `<1%` errors).
- **Failure Triage (`scripts/triage-failures.ts`)**: Categorizes Playwright JSON failures into `APPLICATION_DEFECT`, `SELECTOR_OR_SCRIPT_ISSUE`, or `ENVIRONMENT_TIMEOUT`.
- **CI/CD & Containers**: `.github/workflows/ci.yml` (sharded Playwright + k6 + Allure), `Jenkinsfile`, `Dockerfile`, and `docker-compose.yml`.

## Quick Start

```bash
npm install
npx playwright install chromium
npm run typecheck
npm run test:all
```

### Run Individual Suites
- `npm run test:smoke` — Critical path `@smoke` tests
- `npm run test:regression` — Banking & Checkout `@regression` tests
- `npm run test:api` — REST + Zod + GraphQL API suite
- `npm run test:a11y` — WCAG 2.1 AA accessibility checks
- `npm run triage` — Failure categorization summary
- `npm run app:start` — Run the portal manually at `http://127.0.0.1:3100`
