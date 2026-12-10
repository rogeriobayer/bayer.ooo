import { recipes, recipeCategories } from './recipes-data';

export function getAllRecipes() { return recipes; }
export function getRecipeCategories() { return recipeCategories; }
export function getRecipeBySlug(slug) {
  return recipes.find(recipe => Object.values(recipe.translations).some(translation => translation.slug === slug)) || null;
}
export function getAllRecipeSlugs() {
  return recipes.flatMap(recipe => Object.values(recipe.translations).map(({ slug }) => ({ slug })));
}
