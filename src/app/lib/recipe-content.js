export function getRecipeTranslation(recipe, lang) {
  return recipe.translations[lang] || recipe.translations.en || Object.values(recipe.translations)[0];
}
export function getRecipeCategoryTitle(id, lang, categories) {
  const category = categories.find(category => category.id === id);
  return category ? getRecipeTranslation(category, lang).title : id;
}

export function getRecipeTotalTime(recipe) {
  return typeof recipe.prepTime === 'number' && typeof recipe.cookTime === 'number'
    ? recipe.prepTime + recipe.cookTime : null;
}
