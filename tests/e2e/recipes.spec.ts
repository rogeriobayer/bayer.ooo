import { test, expect } from '@playwright/test';
import { translations } from '../../src/app/data/translations.js';

test('recipes are linked only from the footer and the index follows the selected language', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('header a[href="/recipes"]')).toHaveCount(0);
  const recipes = page.locator('footer a[href="/recipes"]');
  await expect(recipes).toHaveCount(1);
  await recipes.click();
  await expect(page).toHaveURL(/\/recipes$/);
  for (const language of ['en', 'pt', 'fr'] as const) {
    await page.getByRole('button', { name: `Change language to ${language}` }).click();
    await expect(page.getByRole('heading', { level: 1, name: translations[language]['recipes.title'] })).toBeVisible();
  }
  await expect(page.locator('header a[href="/recipes"]')).toHaveCount(0);
  await expect(page.locator('footer a[href="/recipes"]')).toHaveCount(1);
});

test('unknown recipe slugs return 404', async ({ page }) => {
  const response = await page.goto('/recipes/this-recipe-does-not-exist');
  expect(response?.status()).toBe(404);
});
