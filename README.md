# Joseph Avinash Reddy Yeruva — Quality Engineering & Software Portfolio

[![FinPay Quality Gate](https://github.com/joseph12541/Joseph_Challange/actions/workflows/finpay-ci.yml/badge.svg)](https://github.com/joseph12541/Joseph_Challange/actions/workflows/finpay-ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

A structured repository showcasing **enterprise Quality Engineering architecture**, full-stack test automation, CI/CD pipelines, and foundational coding exercises.

---

## Repository Structure

```text
Joseph_Challange/
├── .github/workflows/
│   └── finpay-ci.yml                 # Sharded GitHub Actions CI (Typecheck, API, UI, k6, Allure)
├── docs/
│   └── ARCHITECTURE.md               # System design, Mermaid diagrams & engineering trade-offs
├── finpay-quality-platform/          # Flagship Banking & Retail E-Commerce QA Platform
│   ├── app/                          # Dockerized Node.js Banking/Checkout SPA + REST & GraphQL APIs
│   ├── tests/
│   │   ├── ui/                       # Playwright TypeScript POM, fixtures, @smoke, @regression, @a11y
│   │   ├── api/                      # REST + Zod schema contracts & GraphQL ledger tests
│   │   ├── performance/              # k6 load & SLA threshold tests (p95 < 300ms)
│   │   └── java-restassured/         # Java 17 + REST Assured + TestNG reference module
│   ├── scripts/triage-failures.ts    # Automated root-cause failure categorizer
│   ├── Dockerfile & docker-compose.yml
│   └── Jenkinsfile                   # Declarative Jenkins pipeline
├── coding.py                         # Python coding exercise
├── .editorconfig
└── LICENSE
```

---

## Featured Project: [FinPay Quality Engineering Platform](./finpay-quality-platform)

Full-stack **Banking & Retail Commerce** test automation platform designed to mirror production financial and e-commerce quality gates. See [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) for architectural decisions and diagrams.

| Layer | Technologies | Key Capabilities |
| :--- | :--- | :--- |
| **UI & Accessibility** | Playwright, TypeScript, `@axe-core/playwright` | Page Object Model, `storageState` auth reuse, cross-browser matrix, WCAG 2.1 AA scans |
| **API & Contracts** | Playwright APIRequestContext, Zod, GraphQL, Java REST Assured | Runtime schema validation, double-entry balance conservation, 401/400/422 boundary tests |
| **Performance** | k6 | Staged load ramp-up with automated latency (`p95 < 300ms`) and error-rate (`<1%`) gates |
| **CI/CD & Reporting** | GitHub Actions, Jenkins, Docker, Allure | 2-way sharded CI execution, Docker Compose orchestration, automated failure triage |

### Quick Start
```bash
cd finpay-quality-platform
npm install
npx playwright install chromium
npm run typecheck
npm run test:all
```

---

## Python Coding Challenge (`coding.py`)
```bash
python3 coding.py
```
