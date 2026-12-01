import { test, expect } from '@playwright/test';

// Testing the home page
test.describe('home page', () => {

  // Testing that the root of the site redirects to the home page
  test('that the site root redirects to the home page', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveURL(/\/home$/);
    await expect(page.getByRole('heading', { name: 'Welcome to Team Friendship', level: 1 })).toBeVisible();
  });

  // Testing that the best selling products are shown and link to the product page
  test('that best selling products are shown and can be opened', async ({ page }) => {
    await page.goto('home');

    const bestSellers = page.getByRole('region', { name: 'Best selling products carousel' });
    await expect(bestSellers.getByRole('article').first()).toBeVisible();

    const firstProduct = bestSellers.getByRole('heading').first();
    const name = (await firstProduct.innerText()).trim();
    await firstProduct.getByRole('link').click();

    await expect(page).toHaveURL(/\/products\/\d+$/);
    await expect(page.getByRole('heading', { name, level: 1 })).toBeVisible();
  });

  // Testing that the login and register buttons go to the right pages
  test('that the login and register buttons go to the right pages', async ({ page }) => {
    await page.goto('home');
    await page.getByTestId('login-button').click();
    await expect(page).toHaveURL(/login/);

    await page.goto('home');
    await page.getByTestId('register-button').click();
    await expect(page).toHaveURL(/register/);
  });
});
