import { test, expect } from '@playwright/test';
import { productVariables, outOfStockProduct, inStockProduct } from './testVariables'; //Import our testing variables
import { productCard } from './helpers';

// Testing that products are pulled sucessfully from the database
// By navigating to the products browse page and ensuring products are there
test('that the products browse page fetches and displays products', async ({ page }) => {
  
  // Get the product cards for the products we expect to see
  const productOne = productCard(page, productVariables.nameOne);
  const productTwo = productCard(page, productVariables.nameTwo);

  // Navigate to our product browse page
  // We expect it to load successfully
  const response = await page.goto('product_browse');
  expect(response?.status()).toBe(200);

  await expect(page.getByRole('heading', { name: 'Browse Products', level: 1 })).toBeVisible();

  // Check that the expected product names, prices and images appear on the page
  await expect(productOne.getByRole('heading')).toHaveText(productVariables.nameOne);
  await expect(productOne.getByText(productVariables.priceOne, { exact: true })).toBeVisible();
  await expect(productOne.getByRole('img', { name: productVariables.imageOne, exact: true })).toBeVisible();

  await expect(productTwo.getByRole('heading')).toHaveText(productVariables.nameTwo);
  await expect(productTwo.getByText(productVariables.priceTwo, { exact: true })).toBeVisible();
  await expect(productTwo.getByRole('img', { name: productVariables.imageTwo, exact: true })).toBeVisible();
});

// Testing that out of stock products can't be opened
test('that out of stock products are marked and cannot be viewed', async ({ page }) => {
  await page.goto('product_browse');

  const card = productCard(page, outOfStockProduct.name);

  await expect(card.getByText('Out of Stock')).toBeVisible();
  await expect(card.getByRole('button', { name: 'View Details' })).toBeDisabled();
});

// Testing that clicking a product takes you to its details page
test('that clicking view details opens the product page', async ({ page }) => {
  await page.goto('product_browse');

  await productCard(page, inStockProduct.name).getByRole('link', { name: 'View Details' }).click();

  await expect(page).toHaveURL(new RegExp(`/products/${inStockProduct.id}$`));
  await expect(page.getByRole('heading', { name: inStockProduct.name, level: 1 })).toBeVisible();
});
