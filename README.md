# Joseph_Challange

Personal repository for coding exercises and test automation work.

## What's in here

- `finpay-quality-platform/` — A small Node.js banking and retail checkout app paired with Playwright (TypeScript) UI, REST/GraphQL API, accessibility, k6 load, and Java REST Assured tests. I built it so I have a self-contained app to test against instead of relying on unstable public demo sites.
- `coding.py` — Python coding exercise.
- `docs/ARCHITECTURE.md` — Notes on how the test suite is structured and why certain trade-offs were made.

## Running the test platform

```bash
cd finpay-quality-platform
npm install
npx playwright install chromium
npm run typecheck
npm run test:all
```

To start the app manually and click around:

```bash
cd finpay-quality-platform
npm run app:start
# open http://127.0.0.1:3100
```

## Running the Python script

```bash
python3 coding.py
```
