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

test('bread recipe renders photos, links, nutrition and localized slugs', async ({ page }) => {
  const response = await page.goto('/recipes/french-bread-bread-machine');
  expect(response?.status()).toBe(200);
  const article = page.locator('main article');
  await expect(article.getByRole('heading', { name: 'French Bread – Bread Machine', exact: true })).toBeVisible();
  await expect(article.getByText('Per 1 slice (1/14 of loaf)')).toBeVisible();
  const nutrition = article.getByRole('table', { name: 'Nutritional values by portion' });
  await expect(nutrition.getByRole('row', { name: /Protein/ })).toContainText('9.1 g');
  await expect(nutrition.getByRole('row', { name: /Calories/ })).toContainText('1,780');
  await expect(article.getByRole('heading', { name: 'Calories by ingredient' })).toBeVisible();
  await expect(article.getByRole('link', { name: 'Bulk Barn Soy Milk Powder', exact: true }).first()).toHaveAttribute('href', 'https://www.bulkbarn.ca/en/Products/All/Soy-Milk-Powder-1229');
  const photos = article.locator('img');
  await expect(photos).toHaveCount(3);
  for (const photo of await photos.all()) {
    await photo.scrollIntoViewIfNeeded();
    await expect.poll(() => photo.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true);
  }
  const jsonLd = await page.locator('script[type="application/ld+json"]').evaluateAll(nodes => nodes.map(node => JSON.parse(node.textContent || '{}')).find(item => item['@type'] === 'Recipe'));
  expect(jsonLd.nutrition.calories).toBe('127 calories');
  expect(jsonLd.nutrition.servingSize).toBe('1 slice (1/14 of loaf)');
  expect(jsonLd).not.toHaveProperty('cookTime');
  expect(jsonLd).not.toHaveProperty('totalTime');
  await page.getByRole('button', { name: 'Change language to pt' }).click();
  await expect(page).toHaveURL(/\/recipes\/pao-frances-maquina-de-pao$/);
  await expect(article.getByRole('heading', { name: 'Informação nutricional' })).toBeVisible();
  await page.getByRole('button', { name: 'Change language to fr' }).click();
  await expect(page).toHaveURL(/\/recipes\/pain-francais-machine-a-pain$/);
  await expect(article.getByRole('heading', { name: 'Valeur nutritive' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
