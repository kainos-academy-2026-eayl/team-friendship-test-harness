import { test, expect } from '@playwright/test';
import { inStockProduct, outOfStockProduct } from './testVariables'; //Import our testing variables

// Testing the product details page
test.describe('product details page', () => {

  // Testing that a product's details are shown
  test('that the product details are displayed', async ({ page }) => {
    const response = await page.goto(`products/${inStockProduct.id}`);
    expect(response?.status()).toBe(200);

    await expect(page.getByRole('heading', { name: inStockProduct.name, level: 1 })).toBeVisible();
    await expect(page.getByRole('img', { name: inStockProduct.name })).toBeVisible();
    await expect(page.getByText(inStockProduct.price, { exact: true })).toBeVisible();
    await expect(page.getByText(/In Stock \(\d+ available\)/)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Add To Basket' })).toBeEnabled();
  });

  // Testing that the quantity can be increased and decreased
  test('that the quantity can be increased and decreased', async ({ page }) => {
    await page.goto(`products/${inStockProduct.id}`);

    const quantity = page.getByTestId('quantity');
    const increase = page.getByRole('button', { name: 'Increase selected quantity' });
    const decrease = page.getByRole('button', { name: 'Decrease selected quantity' });

    // The quantity starts at 1 and can't go any lower
    await expect(quantity).toHaveText('1');
    await expect(decrease).toBeDisabled();

    await increase.click();
    await expect(quantity).toHaveText('2');
    await expect(decrease).toBeEnabled();

    await decrease.click();
    await expect(quantity).toHaveText('1');
    await expect(decrease).toBeDisabled();
  });

  // Testing that an out of stock product can't be added to the basket
  test('that an out of stock product cannot be added to the basket', async ({ page }) => {
    await page.goto(`products/${outOfStockProduct.id}`);

    await expect(page.getByText('Out of Stock')).toBeVisible();
    await expect(page.getByTestId('quantity')).toHaveText('0');
    await expect(page.getByRole('button', { name: 'Increase selected quantity' })).toBeDisabled();
    await expect(page.getByRole('button', { name: 'Add To Basket' })).toBeDisabled();
  });

  // Testing that the back button returns to the browse page
  test('that the back button returns to the browse page', async ({ page }) => {
    await page.goto(`products/${inStockProduct.id}`);
    await page.getByRole('link', { name: '← Back to Browse' }).click();

    await expect(page).toHaveURL(/product_browse/);
  });

  // Testing that a product which doesn't exist returns a not found page
  test('that a product that does not exist returns not found', async ({ page }) => {
    const response = await page.goto('products/999999');
    expect(response?.status()).toBe(404);
  });
});
