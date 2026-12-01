# Test Harness 3-4

A small Playwright starter repo for writing tests against a website.

## Setup

```sh
npm install
npx playwright install chromium
```

Run the example test:

```sh
npm test
```

Tests run against the Azure-hosted site by default (`baseURL` in `playwright.config.ts`). Set `TEST_URL` to test a different site, e.g. a local copy:

```sh
TEST_URL=http://localhost:8000 npm test
```

## Test suites

| File | Covers |
| --- | --- |
| `tests/home.spec.ts` | Home page redirect, best sellers, login/register buttons |
| `tests/login.spec.ts` | Register, login, invalid login, duplicate registration |
| `tests/product_browse.spec.ts` | Product listing, out of stock products, opening a product |
| `tests/search.spec.ts` | Search by name, category filter, sort by category |
| `tests/product_details.spec.ts` | Product details, quantity selector, out of stock, 404 |
| `tests/basket.spec.ts` | Logged out redirect, add/update/remove items, basket totals |

Shared helpers (`register`, `login`, and a fixture that logs in once per worker) live in `tests/helpers.ts`.

### Login rate limit

The site allows **10 login attempts per 15 minutes per IP address**. A full run uses 3, so avoid running the whole suite more than about 3 times in 15 minutes. If you hit the limit, tests fail with a "rate limited" error. Wait for the window to reset and try again.

### Corporate proxy (Zscaler)

Behind Zscaler, Node can't verify the site's certificate, so Playwright's `request` API fixture fails with `unable to get local issuer certificate`. The browser is fine, so the tests check page status using `page.goto()` responses. If you need the `request` fixture, point Node at the Zscaler root certificate with `NODE_EXTRA_CA_CERTS=/path/to/zscaler.pem`.

Add tests in `tests/`. Playwright's built-in `page` fixture is available in every test, so a typical test starts with `await page.goto(...)` and then adds locators and assertions.

Keep credentials and personal data out of the repository.
