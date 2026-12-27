const fs = require('node:fs');
const path = require('node:path');
const matter = require('./front-matter');
const nutritionFields = require('../src/app/lib/nutrition-fields.json');
const LOCALES = ['en', 'pt', 'fr'];
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function readCollection(root, folder, validate) {
  const dir = path.join(root, 'content', folder);
  if (!fs.existsSync(dir)) return [];
  const entries = new Map();
  const usedSlugs = new Set();
  for (const file of fs.readdirSync(dir).sort()) {
    const match = file.match(/^(.+)\.(en|pt|fr)\.md$/);
    if (!match) continue;
    const [, id, lang] = match;
    const { data, content } = matter(fs.readFileSync(path.join(dir, file), 'utf8'));
    if (data.draft) continue;
    const slug = data.slug || id;
    if (!slugPattern.test(slug)) throw new Error(`${folder}/${file}: invalid slug`);
    // Recipe URLs have no locale prefix, so slugs must be unambiguous globally.
    const slugKey = folder === 'recipes' ? slug : `${lang}/${slug}`;
    if (usedSlugs.has(slugKey)) throw new Error(`${folder}/${file}: duplicate slug ${slug}`);
    usedSlugs.add(slugKey);
    const entry = { ...data, slug, lang, content };
    if (!entry.title?.trim()) throw new Error(`${folder}/${file}: title is required`);
    validate?.(entry, file);
    if (!entries.has(id)) entries.set(id, { id, translations: {} });
    entries.get(id).translations[lang] = entry;
  }
  return [...entries.values()];
}

function buildRecipesData(root = process.cwd()) {
  const categories = readCollection(root, 'recipe-categories');
  const categoryIds = new Set(categories.map(category => category.id));
  const recipes = readCollection(root, 'recipes', (entry, file) => {
    for (const field of ['prepTime', 'cookTime']) {
      if (entry[field] != null && (!Number.isInteger(entry[field]) || entry[field] < 0)) throw new Error(`${file}: ${field} must be minutes >= 0`);
    }
    if (entry.nutrition != null) {
      const nutrition = entry.nutrition;
      const invalid = reason => { throw new Error(`${file}: invalid nutrition: ${reason}`); };
      if (typeof nutrition !== 'object' || Array.isArray(nutrition)) invalid('expected an object');
      if (typeof nutrition.servingLabel !== 'string' || !nutrition.servingLabel.trim()) invalid('servingLabel is required');
      if (nutrition.servingsPerBatch != null && nutrition.servingsPerLoaf != null) invalid('choose one serving count');
      const countKey = nutrition.servingsPerBatch != null ? 'servingsPerBatch' : 'servingsPerLoaf';
      for (const key of ['servingSize', countKey]) {
        if (key === 'servingSize' && nutrition[key] == null) continue;
        if (!Number.isFinite(nutrition[key]) || nutrition[key] <= 0) invalid(`${key} must be greater than zero`);
      }
      if (nutrition.calories == null) invalid('calories are required');
      for (const key of Object.keys(nutritionFields)) {
        if (nutrition[key] != null && (!Number.isFinite(nutrition[key]) || nutrition[key] < 0)) invalid(`${key} must be a nonnegative number`);
      }
      for (const key of ['servingNote', 'ingredientNote']) {
        if (nutrition[key] != null && typeof nutrition[key] !== 'string') invalid(`${key} must be text`);
      }
      if (nutrition.portions != null) {
        if (!Array.isArray(nutrition.portions) || nutrition.portions.length < 1) invalid('portions must be a nonempty list');
        for (const portion of nutrition.portions) {
          if (typeof portion.label !== 'string' || !portion.label.trim()) invalid('each portion needs a label');
          if (!portion.values || typeof portion.values !== 'object' || Array.isArray(portion.values)) invalid('each portion needs nutrient values');
          for (const [key, value] of Object.entries(portion.values)) {
            if (value == null) continue;
            if (!Object.hasOwn(nutritionFields, key) || !Number.isFinite(value) || value < 0) invalid(`invalid portion value for ${key}`);
          }
        }
      }
      if (nutrition.ingredientCalories != null) {
        if (!Array.isArray(nutrition.ingredientCalories)) invalid('ingredientCalories must be a list');
        for (const item of nutrition.ingredientCalories) {
          if (typeof item.ingredient !== 'string' || !item.ingredient.trim() || !Number.isFinite(item.calories) || item.calories < 0) invalid('ingredient calorie entries need a label and nonnegative calories');
        }
      }
      if (nutrition.estimated != null && typeof nutrition.estimated !== 'boolean') invalid('estimated must be a boolean');
      if (nutrition.dailyValues != null) {
        if (typeof nutrition.dailyValues !== 'object' || Array.isArray(nutrition.dailyValues)) invalid('dailyValues must be an object');
        for (const [key, value] of Object.entries(nutrition.dailyValues)) {
          if (value == null) continue;
          if (!Object.hasOwn(nutritionFields, key) || !Number.isFinite(nutrition[key]) || !Number.isFinite(value) || value < 0) invalid(`daily value for ${key} must refer to a nutrient with a nonnegative amount and percentage`);
        }
      }
    }
    if (!entry.servings?.trim() || !entry.content.trim()) throw new Error(`${file}: servings and instructions are required`);
    if (!Array.isArray(entry.ingredients) || !entry.ingredients.length || entry.ingredients.some(item => typeof item !== 'string' || !item.trim())) throw new Error(`${file}: ingredients are required`);
    if (!Array.isArray(entry.categories) || !entry.categories.length || entry.categories.some(id => !categoryIds.has(id))) throw new Error(`${file}: select existing recipe categories`);
  });
  return { recipes, recipeCategories: categories };
}

if (require.main === module) {
  const data = buildRecipesData();
  fs.writeFileSync(path.join(process.cwd(), 'src/app/lib/recipes-data.js'),
    `// Auto-generated by scripts/build-recipes-data.js\n// Do not edit manually\n\nexport const recipes = ${JSON.stringify(data.recipes, null, 2)};\n\nexport const recipeCategories = ${JSON.stringify(data.recipeCategories, null, 2)};\n`);
  const routes = Object.fromEntries(data.recipes.flatMap(recipe => {
    const translations = Object.fromEntries(Object.entries(recipe.translations).map(([lang, item]) => [lang, item.slug]));
    return Object.values(translations).map(slug => [slug, translations]);
  }));
  fs.writeFileSync(path.join(process.cwd(), 'src/app/lib/recipe-routes.js'),
    `// Auto-generated by scripts/build-recipes-data.js\nexport const recipeRoutes = ${JSON.stringify(routes, null, 2)};\n`);
  console.log(`Generated recipe data with ${data.recipes.length} recipes`);
}
module.exports = { buildRecipesData, LOCALES };
