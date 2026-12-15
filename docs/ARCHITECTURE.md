# System & Quality Engineering Architecture

## 1. Architectural Goals
The **FinPay Quality Engineering Platform** is designed around four senior engineering principles:
1. **Shift-Left & Fast Feedback:** Run TypeScript typechecking and REST/GraphQL contract tests before spinning up browser matrices.
2. **Deterministic Test Isolation:** Every test executes against a clean, resettable backend state (`/api/test/reset`) with reusable `storageState` authentication (`auth.setup.ts`).
3. **Full-Pyramid Coverage:** Combine UI E2E/Accessibility (`Playwright` + `@axe-core/playwright`), API contract validation (`Zod` + `GraphQL` + `REST Assured`), and SLA load testing (`k6`).
4. **Actionable Observability:** Generate Allure artifacts, trace-on-retry bundles, and automated failure-triage categorization (`scripts/triage-failures.ts`).

---

## 2. System & Test Pipeline Architecture

```mermaid
flowchart LR
    PR["Pull Request / Push to main"] --> G1["Gate 1: Typecheck & API Contracts (REST + Zod + GraphQL)"]
    G1 --> G2["Gate 2: Sharded Playwright UI Matrix (Shard 1/2 & 2/2)"]
    G1 --> G3["Gate 3: k6 Load & SLA Thresholds (p95 < 300ms)"]
    G2 --> Triage["Failure Triage Analyzer (App Defect vs Selector vs Timeout)"]
    Triage --> Allure["Allure & HTML Quality Reports"]

    subgraph SUT["System Under Test (Node.js / Docker)"]
        UI["Banking & Retail SPA"]
        REST["REST API (/api/accounts, /transfers, /checkout)"]
        GQL["GraphQL Ledger (/graphql)"]
        UI --> REST
        UI --> GQL
    end

    G1 --> REST
    G1 --> GQL
    G2 --> UI
    G3 --> REST
```

---

## 3. Key Design Decisions & Trade-Offs

| Decision | Choice Made | Rationale |
| :--- | :--- | :--- |
| **Auth Reuse** | Playwright `setup` project + `storageState` | Eliminates repetitive UI login steps across regression specs while keeping negative login tests in isolated contexts. |
| **State Isolation** | Dedicated `/api/test/reset` fixture + sequential worker | Guarantees zero cross-test data pollution on stateful banking balances; scales horizontally via CI matrix sharding (`--shard=1/2`). |
| **Contract Safety** | Runtime `Zod` schemas in `tests/api/schemas.ts` | Catches breaking backend payload changes immediately, independent of UI rendering. |
| **Failure Triage** | Automated JSON report classifier (`scripts/triage-failures.ts`) | Separates real application defects from selector regressions and environment timeouts during sprint reviews. |
| **Multi-Language Parity** | TypeScript primary + Java `REST Assured` module | Demonstrates modern Playwright/TS velocity alongside enterprise Java/TestNG readiness. |
