import { test as base, expect, Page } from '@playwright/test';
import path from 'path';
import { createTestAccount, TestAccount } from './testVariables';

// Helpers use '#id' locators rather than getByTestId because the testIdAttribute
// config isn't applied to contexts created in worker-scoped fixtures

// Register a brand new account through the UI
export async function register(page: Page, account: TestAccount) {
  await page.goto('register');

  await page.locator('#customer-forename').fill(account.forename);
  await page.locator('#customer-surname').fill(account.surname);
  await page.locator('#customer-email').fill(account.email);
  await page.locator('#customer-phone').fill(account.phone);
  await page.locator('#address').fill(account.address);
  await page.locator('#postcode').fill(account.postcode);
  await page.locator('#password').fill(account.password);
  await page.locator('#confirm-password').fill(account.password);
  await page.locator('#register-submit').click();

  // A successful registration sends the user to the login page
  await expect(page).toHaveURL(/login/);
  await expect(page.locator('#status')).toHaveText('Account created successfully.');
}

// Log in through the UI with an existing account
export async function login(page: Page, account: TestAccount) {
  await page.goto('login');

  await page.locator('#email').fill(account.email);
  await page.locator('#password').fill(account.password);
  // The site only allows 10 login attempts every 15 minutes per IP address,
  // so give a clear error rather than a confusing URL mismatch
  const [response] = await Promise.all([
    page.waitForResponse(res => res.url().includes('/login') && res.request().method() === 'POST'),
    page.locator('#login-submit').click(),
  ]);
  if (response.status() === 429) {
    throw new Error('Login was rate limited by the site (10 attempts per 15 minutes per IP). Wait and try again.');
  }

  // A successful login sends the user to the product browse page
  await expect(page).toHaveURL(/product_browse/);
}

// Find a product card on the browse page by its product name
export function productCard(page: Page, name: string) {
  return page.getByRole('article').filter({
    has: page.getByRole('heading', { name, exact: true }),
  });
}

// Each worker registers and logs in a single account once, then every test in that
// worker reuses the saved session. This keeps us well under the login rate limit.
export const test = base.extend<{}, { account: TestAccount; workerStorageState: string }>({
  account: [async ({}, use) => {
    await use(createTestAccount());
  }, { scope: 'worker' }],

  workerStorageState: [async ({ browser, account }, use, workerInfo) => {
    const fileName = path.join(workerInfo.project.outputDir, `.auth/${workerInfo.parallelIndex}.json`);

    const context = await browser.newContext({ storageState: undefined, baseURL: workerInfo.project.use.baseURL });
    const page = await context.newPage();
    await register(page, account);
    await login(page, account);
    await context.storageState({ path: fileName });
    await context.close();

    await use(fileName);
  }, { scope: 'worker' }],

  storageState: ({ workerStorageState }, use) => use(workerStorageState),
});

export { expect };
