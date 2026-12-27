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
  await expect(article.getByRole('heading', { name: 'Calories by ingredient' })).toHaveCount(0);
  await expect(article.getByText('Estimated nutritional information.', { exact: true })).toHaveCount(0);
  await expect(article).not.toContainText(/Substitutes absorb water differently|preparation recommendations/);
  await expect(article.getByText(/Aim for a soft, supple dough/)).toBeVisible();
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

test('category chips work with the keyboard and cards omit loaf sizes', async ({ page }) => {
  await page.goto('/recipes');
  const filters = page.getByRole('group', { name: 'Category', exact: true });
  const all = filters.getByRole('button', { name: 'All categories', exact: true });
  const baking = filters.getByRole('button', { name: 'Baking', exact: true });
  await expect(all).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('combobox')).toHaveCount(0);
  const cards = page.locator('main article');
  const cider = cards.filter({ hasText: 'Hot Spiced Apple Cider' });
  await expect(cider).toBeVisible();
  await expect(cards.filter({ hasText: 'French Bread – Bread Machine' })).not.toContainText(/900\s*g|1 loaf/);
  await expect(cards.filter({ hasText: 'Rustic Bread' })).not.toContainText('2 loaves');
  await baking.focus();
  await page.keyboard.press('Enter');
  await expect(baking).toHaveAttribute('aria-pressed', 'true');
  await expect(all).toHaveAttribute('aria-pressed', 'false');
  await expect(cider).toHaveCount(0);
  await expect(cards.filter({ hasText: 'Rustic Bread' })).toBeVisible();
  await all.focus();
  await page.keyboard.press('Space');
  await expect(all).toHaveAttribute('aria-pressed', 'true');
  await expect(baking).toHaveAttribute('aria-pressed', 'false');
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

const rusticTranslations = [
  { language: 'en', slug: 'rustic-bread', title: 'Rustic Bread - Ciabatta style', ingredients: 'Ingredients', method: 'Method', yield: '2 loaves', flour: '600 g bread flour (4 cups)' },
  { language: 'pt', slug: 'pao-rustico', title: 'Pão rústico - Estilo ciabatta', ingredients: 'Ingredientes', method: 'Modo de preparo', yield: '2 pães', flour: '600 g de farinha de trigo para pão (4 xícaras)' },
  { language: 'fr', slug: 'pain-rustique', title: 'Pain rustique - Style ciabatta', ingredients: 'Ingrédients', method: 'Préparation', yield: '2 pains', flour: '600 g de farine à pain (4 tasses)' },
];

for (const recipe of rusticTranslations) {
  test(`rustic bread has complete content and metadata on a direct ${recipe.language} visit`, async ({ page }) => {
    // A localized URL must take precedence over a previously saved language.
    await page.addInitScript(() => localStorage.setItem('language', 'en'));
    const response = await page.goto(`/recipes/${recipe.slug}`);
    expect(response?.status()).toBe(200);
    const article = page.locator('main article');
    await expect(article).toHaveAttribute('lang', recipe.language);
    await expect(page.locator('html')).toHaveAttribute('lang', recipe.language);
    await expect(article.getByRole('heading', { name: recipe.title, exact: true })).toBeVisible();
    await expect(page).toHaveTitle(`${recipe.title} | Rogério Bayer`);
    const ingredients = article.getByRole('region', { name: recipe.ingredients, exact: true });
    await expect(ingredients.getByRole('listitem')).toHaveCount(6);
    await expect(ingredients.getByText(recipe.flour, { exact: true })).toBeVisible();
    const method = article.getByRole('region', { name: recipe.method, exact: true });
    await expect(method.getByRole('listitem')).toHaveCount(8);
    await expect(method).toContainText('230°C (450°F)');
    await expect(method).toContainText(/22[– à]+25/);
    await expect(article.getByText(recipe.yield, { exact: true })).toBeVisible();
    await expect(article.locator('#nutrition-title')).toBeVisible();
    await expect(article.locator('table')).toBeVisible();
    const photo = article.getByRole('img');
    await expect(photo).toHaveAttribute('alt', /.+/);
    await expect.poll(() => photo.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://bayer.ooo/recipes/${recipe.slug}`);
    for (const alternate of rusticTranslations) {
      await expect(page.locator(`link[rel="alternate"][hreflang="${alternate.language}"]`)).toHaveAttribute('href', `https://bayer.ooo/recipes/${alternate.slug}`);
    }
    const schema = await page.locator('script[type="application/ld+json"]').evaluateAll(nodes => nodes.map(node => JSON.parse(node.textContent || '{}')).find(item => item['@type'] === 'Recipe'));
    expect(schema).toMatchObject({ name: recipe.title, inLanguage: recipe.language, recipeYield: recipe.yield });
    expect(schema.recipeIngredient).toHaveLength(6);
    expect(schema.image).toEqual(['https://bayer.ooo/images/recipes/rustic-bread/loaves.webp']);
    expect(schema.nutrition).toMatchObject({ '@type': 'NutritionInformation', calories: '85 calories', proteinContent: '2.7 g', sodiumContent: '125 mg' });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}

test('rustic bread opens from its card, switches localized slugs and returns to the index', async ({ page }) => {
  await page.goto('/recipes');
  await page.getByRole('link').filter({ has: page.getByRole('heading', { name: 'Rustic Bread - Ciabatta style', exact: true }) }).click();
  await expect(page).toHaveURL(/\/recipes\/rustic-bread$/);
  for (const recipe of [rusticTranslations[1], rusticTranslations[2], rusticTranslations[0]]) {
    await page.getByRole('button', { name: `Change language to ${recipe.language}` }).click();
    await expect(page).toHaveURL(new RegExp(`/recipes/${recipe.slug}$`));
    await expect(page.getByRole('heading', { level: 1, name: recipe.title, exact: true })).toBeVisible();
  }
  await page.getByRole('link', { name: '← All recipes', exact: true }).click();
  await expect(page).toHaveURL(/\/recipes$/);
  await expect(page.getByRole('heading', { name: 'Hot Spiced Apple Cider' })).toBeVisible();
});

test('hot cider uses batch nutrition and localized drink pages', async ({ page }) => {
  await page.goto('/recipes');
  await page.getByRole('button', { name: 'Drinks', exact: true }).click();
  await expect(page.getByRole('heading', { name: /Rustic Bread/ })).toHaveCount(0);
  await page.getByRole('heading', { name: 'Hot Spiced Apple Cider' }).click();
  const article = page.locator('main article');
  await expect(article).toContainText('4 servings per batch');
  for (const [lang, slug] of [['en', 'hot-apple-cider'], ['pt', 'apple-cider-quente'], ['fr', 'jus-de-pomme-chaud-aux-epices']]) {
    if (lang !== 'en') await page.getByRole('button', { name: 'Change language to ' + lang }).click();
    await expect(page).toHaveURL(new RegExp('/recipes/' + slug + '$'));
    await expect(article).toContainText('Metro');
    await expect(article.locator('img')).toHaveCount(2);
    await expect(article.locator('table')).toContainText('456');
  }
});
