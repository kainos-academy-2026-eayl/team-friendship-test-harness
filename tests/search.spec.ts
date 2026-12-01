import { test, expect } from '@playwright/test';
import { categories } from './testVariables'; //Import our testing variables

// Testing the search, category filter and sort options on the product browse page
test.describe('product search and filtering', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('product_browse');
  });

  // Testing that searching by name only returns matching products
  test('that searching by name returns matching products', async ({ page }) => {
    await page.getByRole('textbox', { name: 'Search products' }).fill('Barbie');
    await page.getByRole('button', { name: 'Search' }).click();

    await expect(page).toHaveURL(/search=Barbie/);
    await expect(page.getByRole('article').getByRole('heading')).toHaveText(['Barbie A', 'Barbie B']);
  });

  // Testing that search ignores upper and lower case
  test('that search is not case sensitive', async ({ page }) => {
    await page.getByRole('textbox', { name: 'Search products' }).fill('mOnOpOlY');
    await page.getByRole('button', { name: 'Search' }).click();

    await expect(page.getByRole('article').getByRole('heading')).toHaveText(['Monopoly']);
  });

  // Testing that the search term is kept in the search box after searching
  test('that the search term is kept after searching', async ({ page }) => {
    await page.getByRole('textbox', { name: 'Search products' }).fill('Lego');
    await page.getByRole('button', { name: 'Search' }).click();

    await expect(page.getByRole('textbox', { name: 'Search products' })).toHaveValue('Lego');
  });

  // Testing that a search with no matches shows a message
  test('that a search with no matches shows no products', async ({ page }) => {
    await page.getByRole('textbox', { name: 'Search products' }).fill('zzznotaproduct');
    await page.getByRole('button', { name: 'Search' }).click();

    await expect(page.getByRole('article')).toHaveCount(0);
    await expect(page.getByText('No products found.')).toBeVisible();
  });

  // Testing that every category in the filter only shows products from that category
  for (const category of categories) {
    test(`that filtering by ${category} only shows ${category} products`, async ({ page }) => {
      await page.getByRole('combobox', { name: 'Category' }).selectOption(category);
      await page.getByRole('button', { name: 'Search' }).click();

      // Wait for the filtered page to load before reading the results
      await expect(page).toHaveURL(new RegExp(`category=${encodeURIComponent(category).replace(/%20/g, '\\+')}`));

      const productCategories = page.locator('.product-category');
      await expect(productCategories.first()).toBeVisible();

      // Use textContent rather than innerText as the page shows categories in upper case
      for (const text of await productCategories.allTextContents()) {
        expect(text.trim()).toBe(category);
      }
    });
  }

  // Testing that search and category filter work together
  test('that search and category filter can be combined', async ({ page }) => {
    await page.getByRole('textbox', { name: 'Search products' }).fill('Lego');
    await page.getByRole('combobox', { name: 'Category' }).selectOption('Toys');
    await page.getByRole('button', { name: 'Search' }).click();

    // There are no Lego products in the Toys category
    await expect(page.getByRole('article')).toHaveCount(0);
    await expect(page.getByText('No products found.')).toBeVisible();
  });

  // Testing that products can be sorted by category A to Z and Z to A
  for (const [option, expected] of [
    ['Category (A–Z)', [...categories].sort()],
    ['Category (Z–A)', [...categories].sort().reverse()],
  ] as const) {
    test(`that products can be sorted by ${option}`, async ({ page }) => {
      await page.getByRole('combobox', { name: 'Sort by' }).selectOption({ label: option });
      await page.getByRole('button', { name: 'Search' }).click();

      // Wait for the sorted page to load before reading the results
      await expect(page).toHaveURL(/sort=category-/);
      await expect(page.getByRole('article').first()).toBeVisible();

      const productCategories = (await page.locator('.product-category').allTextContents()).map(text => text.trim());

      // Remove repeated categories to get the order the categories appear in
      const categoryOrder = productCategories.filter((category, index) => category !== productCategories[index - 1]);
      expect(categoryOrder).toEqual(expected);
    });
  }
});
