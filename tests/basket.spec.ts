import { test as base } from '@playwright/test';
import { test, expect } from './helpers';
import { inStockProduct, secondInStockProduct } from './testVariables'; //Import our testing variables

// Turn a price like "£29.99" into pence so we can do maths with it
const toPence = (price: string) => Math.round(parseFloat(price.replace('£', '')) * 100);
const toPrice = (pence: number) => `£${(pence / 100).toFixed(2)}`;

// Testing that a user can't access the basket without logging in
base('that the basket page cannot be accessed while logged out', async ({ page }) => {
  
  // Navigate to our basket page
  await page.goto('basket');

  // It should redirect to the login page because we're not logged in
  await expect(page).toHaveURL(/login\?returnTo=%2Fbasket/);
});

// Testing the basket for a logged in user
// Tests in this file share one logged in user per worker (to avoid the login rate limit)
// and run one after another, so the basket is emptied before each test
test.describe('basket while logged in', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('basket');
    const removeButtons = page.getByRole('button', { name: /^Remove .* from basket$/ });
    while (await removeButtons.count() > 0) {
      const count = await removeButtons.count();
      await removeButtons.first().click();
      await expect(removeButtons).toHaveCount(count - 1);
    }
    await page.goto('product_browse');
  });

  test('that an empty basket has a zero total and cannot be checked out', async ({ page }) => {
    await expect(page.getByRole('link', { name: 'View basket, 0 items' })).toBeVisible();

    await page.goto('basket');

    await expect(page.getByRole('heading', { name: 'Basket', level: 1 })).toBeVisible();
    await expect(page.getByRole('article')).toHaveCount(0);
    await expect(page.locator('.basket-total')).toHaveText('£0.00');
    await expect(page.getByRole('button', { name: 'Checkout' })).toBeDisabled();
  });

  test('that a product can be added to the basket', async ({ page }) => {
    await page.goto(`products/${inStockProduct.id}`);
    await page.getByRole('button', { name: 'Add To Basket' }).click();

    // The header basket count should update
    await expect(page.getByRole('link', { name: 'View basket, 1 items' })).toBeVisible();

    await page.getByRole('link', { name: /View basket/ }).click();
    await expect(page).toHaveURL(/basket/);

    const item = page.getByRole('article').filter({ hasText: inStockProduct.name });
    await expect(item.getByRole('heading', { name: inStockProduct.name })).toBeVisible();
    await expect(item.getByText('Quantity: 1')).toBeVisible();
    await expect(item.locator('.item-total')).toHaveText(inStockProduct.price);
    await expect(page.locator('.basket-total')).toHaveText(inStockProduct.price);
    await expect(page.getByRole('link', { name: 'Checkout' })).toBeVisible();
  });

  test('that the selected quantity is added to the basket', async ({ page }) => {
    await page.goto(`products/${inStockProduct.id}`);
    await page.getByRole('button', { name: 'Increase selected quantity' }).click();
    await page.getByRole('button', { name: 'Increase selected quantity' }).click();
    await expect(page.getByTestId('quantity')).toHaveText('3');
    await page.getByRole('button', { name: 'Add To Basket' }).click();

    await expect(page.getByRole('link', { name: 'View basket, 3 items' })).toBeVisible();

    await page.goto('basket');
    await expect(page.getByText('Quantity: 3')).toBeVisible();
    await expect(page.locator('.basket-total')).toHaveText(toPrice(toPence(inStockProduct.price) * 3));
  });

  test('that the quantity can be changed in the basket', async ({ page }) => {
    await page.goto(`products/${inStockProduct.id}`);
    await page.getByRole('button', { name: 'Add To Basket' }).click();
    await page.goto('basket');

    const item = page.getByRole('article').filter({ hasText: inStockProduct.name });

    await page.getByRole('button', { name: `Increase quantity of ${inStockProduct.name}` }).click();
    await expect(page.getByTestId('status')).toHaveText('Basket updated.');
    await expect(item.getByText('Quantity: 2')).toBeVisible();
    await expect(page.locator('.basket-total')).toHaveText(toPrice(toPence(inStockProduct.price) * 2));

    await page.getByRole('button', { name: `Decrease quantity of ${inStockProduct.name}` }).click();
    await expect(item.getByText('Quantity: 1')).toBeVisible();
    await expect(page.locator('.basket-total')).toHaveText(inStockProduct.price);
  });

  test('that a product can be removed from the basket', async ({ page }) => {
    await page.goto(`products/${inStockProduct.id}`);
    await page.getByRole('button', { name: 'Add To Basket' }).click();
    await page.goto('basket');
    await expect(page.getByRole('article')).toHaveCount(1);

    await page.getByRole('button', { name: `Remove ${inStockProduct.name} from basket` }).click();

    await expect(page.getByTestId('status')).toHaveText('Basket updated.');
    await expect(page.getByRole('article')).toHaveCount(0);
    await expect(page.locator('.basket-total')).toHaveText('£0.00');
    await expect(page.getByRole('button', { name: 'Checkout' })).toBeDisabled();
  });

  test('that the basket total adds up multiple products', async ({ page }) => {
    for (const product of [inStockProduct, secondInStockProduct]) {
      await page.goto(`products/${product.id}`);
      await page.getByRole('button', { name: 'Add To Basket' }).click();
      await expect(page).toHaveURL(/product_browse/);
    }

    await page.goto('basket');

    await expect(page.getByRole('article')).toHaveCount(2);
    await expect(page.locator('.basket-total')).toHaveText(
      toPrice(toPence(inStockProduct.price) + toPence(secondInStockProduct.price))
    );
  });
});
