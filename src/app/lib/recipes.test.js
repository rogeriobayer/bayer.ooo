import { describe, it, expect, vi } from 'vitest';
import { recipes, categories } from '@/test/fixtures/recipes';
vi.mock('./recipes-data', async () => {
  const fixture = await import('@/test/fixtures/recipes');
  return { recipes: fixture.recipes, recipeCategories: fixture.categories };
});
import { getAllRecipes, getRecipeCategories, getRecipeBySlug, getAllRecipeSlugs } from './recipes';
import { getRecipeTranslation, getRecipeCategoryTitle } from './recipe-content';

describe('Localized recipe documents', () => {
  it('finds the same recipe by each localized URL and returns null for unknown URLs', () => {
    expect(getRecipeBySlug('bread')).toEqual(getRecipeBySlug('pao'));
    expect(getRecipeBySlug('missing')).toBeNull();
    expect(getAllRecipeSlugs()).toEqual([{ slug: 'bread' }, { slug: 'pao' }, { slug: 'salad' }]);
    expect(getAllRecipes()).toEqual(recipes);
    expect(getRecipeCategories()).toEqual(categories);
  });
  it('uses translated content, falls back for incomplete translations and resolves category names', () => {
    expect(getRecipeTranslation(recipes[0], 'pt').title).toBe('Pão');
    expect(getRecipeTranslation(recipes[0], 'fr').title).toBe('Bread');
    expect(getRecipeTranslation({ translations: { pt: recipes[0].translations.pt } }, 'fr').title).toBe('Pão');
    expect(getRecipeCategoryTitle('baking', 'pt', categories)).toBe('Panificação');
    expect(getRecipeCategoryTitle('missing', 'en', categories)).toBe('missing');
  });
});
