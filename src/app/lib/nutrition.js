import nutritionFields from './nutrition-fields.json';

export { nutritionFields };
export const portionTableKeys = ['calories', 'protein', 'carbohydrate', 'fat', 'fibre', 'sugars', 'sodium', 'cholesterol'];

export function scaleNutrient(value, factor) {
  return Math.round(value * factor * 1e6) / 1e6;
}

export function formatNutritionValue(value, lang = 'en') {
  return new Intl.NumberFormat(lang, { maximumFractionDigits: 2 }).format(value);
}

export function nutritionToJsonLd(nutrition) {
  if (!nutrition) return undefined;
  const result = {
    '@type': 'NutritionInformation',
    servingSize: getNutritionServing(nutrition),
  };
  for (const [key, field] of Object.entries(nutritionFields)) {
    if (field.schema && typeof nutrition[key] === 'number') {
      result[field.schema] = `${nutrition[key]} ${key === 'calories' ? 'calories' : field.unit}`;
    }
  }
  return result;
}

export function getNutritionServing(nutrition, lang = 'en') {
  const detail = nutrition.servingNote || (nutrition.servingSize != null ? `${formatNutritionValue(nutrition.servingSize, lang)} g` : '');
  return `${nutrition.servingLabel}${detail ? ` (${detail})` : ''}`;
}

export function getNutritionPortions(nutrition) {
  if (nutrition.portions?.length) return nutrition.portions;
  const values = Object.fromEntries(Object.keys(nutritionFields).filter(key => typeof nutrition[key] === 'number').map(key => [key, nutrition[key]]));
  const scale = factor => Object.fromEntries(Object.entries(values).map(([key, value]) => [key, scaleNutrient(value, factor)]));
  return [
    { label: nutrition.servingLabel, values },
    ...(nutrition.servingSize != null ? [{ label: '100 g', values: scale(100 / nutrition.servingSize) }] : []),
    nutrition.servingsPerBatch != null
      ? { labelKey: 'entireBatch', values: scale(nutrition.servingsPerBatch) }
      : { labelKey: 'entireLoaf', values: scale(nutrition.servingsPerLoaf) },
  ];
}
