import { describe, it, expect } from 'vitest';
import { getNutritionPortions, getNutritionServing, nutritionToJsonLd } from './nutrition';
import { getRecipeTotalTime } from './recipe-content';
import { recipes } from './recipes-data';

const nutrition = recipes.find(recipe => recipe.id === 'french-bread-bread-machine').translations.en.nutrition;

describe('Nutrition and recipe metadata', () => {
  it('keeps supplied rounded values instead of calculating 4.6 × 14', () => {
    const columns = getNutritionPortions(nutrition);
    expect(columns[1].values.protein).toBe(9.1);
    expect(columns[2].values.protein).toBe(64);
    expect(columns[2].values.calories).toBe(1780);
    expect(getNutritionServing(nutrition)).toBe('1 slice (1/14 of loaf)');
  });
  it('compares cider by volume and scales a batch without loaf labels', () => {
    const cider = recipes.find(recipe => recipe.id === 'hot-apple-cider');
    for (const lang of ['en', 'pt', 'fr']) {
      const facts = cider.translations[lang].nutrition;
      expect(facts.servingsPerBatch).toBe(4);
      expect(getNutritionPortions(facts).map(column => column.values.calories)).toEqual([114, 228, 456]);
      expect(getNutritionPortions({ ...facts, portions: undefined }).at(-1)).toMatchObject({
        labelKey: 'entireBatch', values: { calories: 456 },
      });
    }
  });
  it('can scale a known weight when explicit comparisons are not supplied', () => {
    const columns = getNutritionPortions({ servingLabel: '1 slice', servingSize: 50, servingsPerLoaf: 18, calories: 135, fat: 2.3 });
    expect(columns[1].values.fat).toBe(4.6);
    expect(columns[2].values.fat).toBe(41.4);
    expect(getNutritionServing({ servingLabel: '1 slice', servingSize: 50 })).toBe('1 slice (50 g)');
  });
  it('outputs per-serving units and omits unprovided nutrients from JSON-LD', () => {
    const data = nutritionToJsonLd(nutrition);
    expect(data).toMatchObject({ '@type': 'NutritionInformation', calories: '127 calories', servingSize: '1 slice (1/14 of loaf)', proteinContent: '4.6 g', sodiumContent: '263 mg', transFatContent: '0 g' });
    expect(data).not.toHaveProperty('potassiumContent');
    expect(nutritionToJsonLd()).toBeUndefined();
  });
  it('does not invent zero-minute machine cycles or totals', () => {
    expect(getRecipeTotalTime({})).toBeNull();
    expect(getRecipeTotalTime({ prepTime: 10 })).toBeNull();
    expect(getRecipeTotalTime({ prepTime: 0, cookTime: 0 })).toBe(0);
  });
});
