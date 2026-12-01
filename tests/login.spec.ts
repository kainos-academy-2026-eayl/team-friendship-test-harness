import { test, expect } from '@playwright/test';
import { createTestAccount } from './testVariables'; //Import our testing variables
import { register, login } from './helpers';

// Testing that a user can login to their account
// By registering a new user and logging in with those credentials
test('that a user can register and login', async ({ page }) => {
  const account = createTestAccount();

  // Navigate to our register page and check it loads successfully
  const registerResponse = await page.goto('register');
  expect(registerResponse?.status()).toBe(200);

  // Fill in and submit the registration form
  // We expect to be sent to the login page with a success message
  await register(page, account);

  // Navigate to the login page and check it loads successfully
  const loginResponse = await page.goto('login');
  expect(loginResponse?.status()).toBe(200);

  // Log in with the registered details
  // We expect to land on the product browse page
  await login(page, account);

  // The header should show the logged in user's name
  await expect(page.getByRole('link', { name: `My details: ${account.forename} ${account.surname}` })).toBeVisible();
});

// Testing that a user can't log in with details that don't exist
test('that a user cannot login with invalid credentials', async ({ page }) => {
  await page.goto('login');

  await page.getByTestId('email').fill(`nobody${Date.now()}@example.com`);
  await page.getByTestId('password').fill('NotTheRightPassword1!');
  await page.getByTestId('login-submit').click();

  // We expect to stay on the login page with an error message
  await expect(page).toHaveURL(/login/);
  await expect(page.getByTestId('status')).toHaveText('Your email or password is invalid');
});

// Testing that the same email can't be registered twice
test('that a user cannot register with an email that already exists', async ({ page }) => {
  const account = createTestAccount();
  await register(page, account);

  // Try to register again with the same details
  await page.goto('register');
  await page.getByTestId('customer-forename').fill(account.forename);
  await page.getByTestId('customer-surname').fill(account.surname);
  await page.getByTestId('customer-email').fill(account.email);
  await page.getByTestId('customer-phone').fill(account.phone);
  await page.getByTestId('address').fill(account.address);
  await page.getByTestId('postcode').fill(account.postcode);
  await page.getByTestId('password').fill(account.password);
  await page.getByTestId('confirm-password').fill(account.password);
  await page.getByTestId('register-submit').click();

  // We expect to stay on the register page
  await expect(page).toHaveURL(/register/);
});

// Testing that the login and register pages link to each other
test('that the login page links to the register page', async ({ page }) => {
  await page.goto('login');
  await page.getByRole('link', { name: 'Sign up' }).click();

  await expect(page).toHaveURL(/register/);
  await expect(page.getByRole('heading', { name: 'Create an account' })).toBeVisible();
});
