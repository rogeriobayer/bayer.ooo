const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const yaml = require('js-yaml');
const matter = require('./front-matter');
const { buildRecipesData } = require('./build-recipes-data');

const recipe = { title: 'Bread', slug: 'bread', prepTime: 15, cookTime: 30, servings: '1 loaf', ingredients: ['300 g flour'], categories: ['baking'] };
function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'recipe-content-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const write = (folder, file, data, content = '1. Mix.\n\n![Dough](/images/recipes/dough.jpg)\n\n2. Bake.') => {
    fs.mkdirSync(path.join(root, 'content', folder), { recursive: true });
    fs.writeFileSync(path.join(root, 'content', folder, file), `---\n${yaml.dump(data)}---\n${content}`);
  };
  write('recipe-categories', 'baking.en.md', { title: 'Baking', slug: 'baking' }, '');
  return { root, write };
}

test('YAML parser handles BOM, CRLF, dates, lists, multiline strings and body images', () => {
  const parsed = matter('\uFEFF---\r\ntitle: Bread\r\nexcerpt: |\r\n  First line\r\n  Second line\r\ningredients:\r\n  - flour\r\ndate: 2026-12-09\r\n---\r\n![Dough](/dough.jpg)\r\n\r\n---\r\nKeep this rule.');
  assert.equal(parsed.data.title, 'Bread');
  assert.deepEqual(parsed.data.ingredients, ['flour']);
  assert.match(parsed.data.excerpt, /Second line/);
  assert.match(parsed.content, /!\[Dough\]/);
  assert.match(parsed.content, /---\r\nKeep this rule/);
  assert.deepEqual(matter('No metadata'), { data: {}, content: 'No metadata' });
  assert.throws(() => matter('---\ntitle: Broken'), /Unclosed/);
  assert.throws(() => matter('---\n- wrong\n---\nBody'), /mapping/);
});

test('recipes group separate language documents by ID while retaining localized slugs and images', t => {
  const { root, write } = fixture(t);
  write('recipes', 'bread.en.md', recipe);
  write('recipes', 'bread.pt.md', { ...recipe, title: 'Pão', slug: 'pao' });
  write('recipes', 'unpublished.en.md', { title: 'Draft', draft: true });
  const data = buildRecipesData(root);
  assert.equal(data.recipes.length, 1);
  assert.equal(data.recipes[0].translations.en.slug, 'bread');
  assert.equal(data.recipes[0].translations.pt.slug, 'pao');
  assert.match(data.recipes[0].translations.en.content, /images\/recipes/);
  assert.equal(data.recipeCategories[0].id, 'baking');
});

test('invalid category references, ambiguous URLs and invalid times fail before deployment', t => {
  const { root, write } = fixture(t);
  write('recipes', 'bread.en.md', { ...recipe, categories: ['missing'] });
  assert.throws(() => buildRecipesData(root), /existing recipe categories/);
  write('recipes', 'bread.en.md', { ...recipe, prepTime: -1 });
  assert.throws(() => buildRecipesData(root), /prepTime/);
  write('recipes', 'bread.en.md', recipe);
  write('recipes', 'another.en.md', recipe);
  assert.throws(() => buildRecipesData(root), /duplicate slug/);
});

test('CMS has distinct collections and localized recipe URLs', () => {
  const config = yaml.load(fs.readFileSync('public/admin/config.yml', 'utf8'));
  const recipes = config.collections.find(collection => collection.name === 'recipes');
  const blog = config.collections.find(collection => collection.name === 'blog');
  assert.notEqual(recipes.folder, blog.folder);
  assert.equal(recipes.fields.find(field => field.name === 'slug').i18n, true);
  assert.equal(recipes.fields.find(field => field.name === 'categories').collection, 'recipe-categories');
  assert.equal(recipes.fields.find(field => field.name === 'body').widget, 'markdown');
});
