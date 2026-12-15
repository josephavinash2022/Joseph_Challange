# Notes on Test Architecture

These are the main design choices behind `finpay-quality-platform/` and why things are wired the way they are.

## How the pieces fit together

```mermaid
flowchart LR
    PR["Push or PR to main"] --> API["Typecheck + REST/GraphQL API tests"]
    API --> UI["Playwright UI tests (2 CI shards)"]
    API --> Load["k6 load test (scheduled / push)"]
    UI --> Triage["Failure triage script + Allure/HTML reports"]

    subgraph App["Local Node.js App"]
        SPA["Web UI"]
        REST["REST endpoints"]
        GQL["/graphql"]
        SPA --> REST
        SPA --> GQL
    end

    API --> REST
    API --> GQL
    UI --> SPA
    Load --> REST
```

## Trade-offs and practical decisions

- **Self-contained app instead of a public demo site:** Public test sites go down, rate-limit CI runners, or change selectors without warning. A small Node server with an in-memory store and a `/api/test/reset` endpoint keeps runs fast and repeatable.
- **Sequential local worker (`workers: 1`):** Because the app holds account balances in memory, running multiple Playwright workers against the same server causes race conditions when `/api/test/reset` fires. Locally it runs sequentially (~12s for 19 tests); in GitHub Actions it shards across separate runners (`--shard=1/2` and `--shard=2/2`), each with its own app instance.
- **Auth via `storageState`:** `auth.setup.ts` logs in once and saves the session cookie so the rest of the UI tests don't repeat the login form. The invalid-login test creates a clean browser context with empty storage state.
- **Runtime schema checks with Zod:** API tests validate response shapes with Zod (`tests/api/schemas.ts`) in addition to status codes and balances, so unexpected field changes fail immediately.
- **Failure triage helper:** `scripts/triage-failures.ts` reads `test-results/results.json` and groups failures into timeouts, locator issues, or likely app bugs to speed up post-run checks.
