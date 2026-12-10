export const categories = [
  { id: 'baking', translations: { en: { title: 'Baking' }, pt: { title: 'Panificação' } } },
  { id: 'salads', translations: { en: { title: 'Salads' } } },
];
const bread = { title: 'Bread', slug: 'bread', lang: 'en', prepTime: 15, cookTime: 30, servings: '1 loaf', ingredients: ['300 g flour', '200 ml water'], categories: ['baking'], content: '1. Mix.\n\n![Dough](/images/recipes/dough.jpg)\n\n2. Bake.', excerpt: 'A simple loaf.' };
export const recipes = [
  { id: 'bread', translations: { en: bread, pt: { ...bread, lang: 'pt', title: 'Pão', slug: 'pao' } } },
  { id: 'salad', translations: { en: { ...bread, title: 'Salad', slug: 'salad', cookTime: 0, categories: ['salads'] } } },
];
