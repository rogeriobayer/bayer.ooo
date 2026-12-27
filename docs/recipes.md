# Recipes

Recipes live at `/recipes`, linked only from the footer. The index follows the
blog's typography, theme and language controls, with category filter chips. Recipe cards omit yield and loaf-size labels. Individual
recipes have ingredients, preparation/cooking/total times, yield, a cover and
Markdown instructions with inline images. Blog posts and recipe content are
independent collections.

## Content and translations

Use the existing Decap GitHub connector at `/admin`. Create categories under
**Categorias de receitas**, then documents under **Receitas**. Upload recipe
images to `/images/recipes`; they do not share the blog's media folder. The
existing authentication configuration is reused, without changes to its service.

Files are separate per language: `content/recipes/<id>.en.md`, `<id>.pt.md`, and
`<id>.fr.md`. The filename ID groups translations and stays the same in all
languages. The front matter `slug` is localized and determines the URL, for
example `/recipes/homemade-bread`, `/recipes/pao-caseiro` and
`/recipes/pain-maison`. Each published document must have a unique URL slug.
The filename suffix determines the language; a separate `lang` field is unnecessary.

Changing language on a detail page navigates to the corresponding slug.
Languages with no published translation are disabled there. The index falls back
to English, then the first published translation, like the blog. Canonical URLs,
hreflang metadata and the sitemap describe the translated detail URLs.

Categories also have separate Markdown documents under
`content/recipe-categories/<category-id>.<locale>.md` with `title` and `slug`
fields. Keep the category slug equal to its filename ID in every language;
translate the title. Recipes reference these IDs using the CMS relation picker.
An initial `baking` category is included in all three languages.

## Creating a recipe without the CMS

For example, create `content/recipes/homemade-bread.en.md`:

```markdown
---
id: homemade-bread
title: Homemade bread
slug: homemade-bread
draft: true
excerpt: A simple loaf for everyday meals.
author: Rogério Bayer
prepTime: 20
cookTime: 35
servings: 1 loaf
categories:
  - baking
ingredients:
  - 500 g bread flour
  - 320 ml water
  - 7 g instant yeast
  - 10 g salt
---

1. Mix and knead the ingredients.
2. Let the dough rise until doubled in size.

![The shaped dough before baking](/images/recipes/shaped-dough.jpg)

3. Shape, proof and bake until cooked through.
```

This is a format example, not a tested recipe. Supply complete instructions and
upload the referenced image before publishing. Add corresponding `.pt.md` and
`.fr.md` files using the same ID and their own titles, slugs, ingredients and
instructions. Times, when known, are nonnegative integer minutes and include active preparation and
cooking; describe resting/proofing separately in the instructions. Set
`draft: false` to publish each document. The CMS duplicates this setting across
translations when editing it. Drafts are excluded from routes, the index and
sitemap. Published recipes include French Bread – Bread Machine and Rustic Bread - Ciabatta style, each with English, Portuguese and French documents. Photos live in `public/images/recipes/french-bread/` and `public/images/recipes/rustic-bread/`.

`npm run build:data` generates recipe data and a small URL map for the language
selector. These are build outputs, just like blog data. Builds validate required
fields, category references and URL uniqueness. `npm run test:content` exercises
the YAML parser and content model without starting Next.js.

## Nutrition facts

The optional `nutrition` object contains amounts **per serving**. `servingLabel`
(e.g. `1 slice`), `servingsPerLoaf` or `servingsPerBatch`, and `calories` are required. Use the optional
`servingNote` for a fraction such as `1/14 of loaf`; `servingSize` is optional and
must only contain a known weight in grams. Do not infer the slice weight from a
bread machine's loaf-size setting. Omit `prepTime`/`cookTime` when the machine's
duration is unknown and describe the timing with `timeNote` instead.

Nutrient amounts are numbers: `fat`, `saturatedFat`, `transFat`, `carbohydrate`,
`fibre`, `sugars`, `protein` use grams; `cholesterol`, `sodium`, `potassium`,
`calcium`, `iron` use milligrams. Omit unknown values; zero is a real value.
`dailyValues` stores author-provided Canadian daily-value percentages by nutrient
key. Percentages are displayed as supplied and are never computed by the renderer.
`estimated` may record the source of the values; estimate notes are not displayed.

`portions` is an optional list of `{ label, values }` objects. Use it to preserve
explicit rounded estimates for each portion, such as 1 slice, 2 slices and an
entire loaf. In the bread-machine recipe, 2 slices have 9.1 g protein and the loaf has
64 g, independently of the rounded 4.6 g per slice. The renderer must not replace
these supplied amounts by multiplication. When `portions` is omitted, the table
scales per-serving amounts to 100 g (only if a weight is known) and the entire loaf.

`ingredientCalories` optionally lists `{ ingredient, calories }`, with translated
ingredient names and kcal values for the entire recipe. `ingredientNote` inside
`nutrition` explains any approximation. The published bread-machine recipe omits the ingredient calorie breakdown.
The root `ingredientNote` supports Markdown links and substitution guidance.

The same optional nutrition data is also rendered into Recipe JSON-LD using
[Schema.org NutritionInformation](https://schema.org/NutritionInformation).
Missing durations and nutrient amounts are omitted from structured data.

## Hot spiced apple cider

The 1 L recipe uses half a 2 L jug from Metro. Estimate four 250 mL mugs using
[Farm Boy Sweet Apple Cider](https://www.farmboy.ca/products/farm-boy-sweet-apple-cider-2-l/)
as a comparable Canadian label. The estimate assumes no evaporation or nutrient
transfer from the strained fruit and spices. It excludes optional sweeteners and
garnishes. Scale the label by two for 500 mL and four for 1 L. Sugars use the
Canadian 100 g daily value. Photos are in `public/images/recipes/hot-apple-cider/`.

## Writing patterns for AI contributors

Read AGENTS.md before editing. Follow the published French Bread recipe for
concise, practical writing and the shared nutrition presentation. Keep each
recipe's ingredients, instructions, timing notes and translations consistent.
Preserve localized URLs when renaming a title. Do not add inferred preparation
times, slice weights, health claims or unrelated technical implementation notes
to the reader-facing copy.

### Rustic Bread - Ciabatta style nutrition assumptions

The recipe yields **two equal loaves**, with an assumed **14 slices per loaf**
(28 slices per batch). The label describes one slice (1/14 of one loaf); the
comparison table shows one slice, two slices and one entire loaf, not the batch.
No finished loaf or slice weight has been measured, so omit `servingSize`.

Estimates use the written gram quantities: 600 g flour, 20 g olive oil, 9 g salt,
7 g dry yeast (2¼ tsp) and 3.5 g honey (½ tsp). Water contributes no nutrients.
Gram quantities take precedence over the recipe's approximate cup/spoon measures.
Generic USDA ingredient data are used, rather than assuming a specific brand:

- [USDA bread flour, NDB 20083](https://www.ars.usda.gov/ARSUserFiles/80400535/Data/SR/SR28/reports/sr28fg20.pdf): per 100 g, 361 kcal, 11.98 g protein, 72.53 g carbohydrate, 1.66 g fat, 2.4 g fibre, 0.31 g sugars, 2 mg sodium and 0.244 g saturated fat.
- [USDA active dry yeast, FDC 172233](https://fdc.nal.usda.gov/food-details/172233/nutrients): per 100 g, 325 kcal, 40.44 g protein, 41.22 g carbohydrate, 7.61 g fat, 26.9 g fibre, 51 mg sodium and 1.001 g saturated fat.
- [USDA olive oil, FDC 171413](https://fdc.nal.usda.gov/food-details/171413/nutrients): per 100 g, 884 kcal, 100 g fat, 13.808 g saturated fat and 2 mg sodium.
- [USDA honey, FDC 169640](https://fdc.nal.usda.gov/food-details/169640/nutrients): per 100 g, 304 kcal, 0.3 g protein, 82.4 g carbohydrate, 82.11 g sugars and 4 mg sodium.
- Table salt supplies approximately 38,758 mg sodium per 100 g.

The full batch totals approximately 2,376 kcal, 74.7 g protein, 440.9 g
carbohydrate, 30.5 g fat, 16.3 g fibre, 4.7 g sugars and 3,504 mg sodium.
Divide the unrounded batch totals by 28, 14 and 2 for the three comparison
columns, then round calories/sodium to whole numbers and gram amounts to one
decimal. Do not multiply an already rounded slice to obtain loaf totals.
Fermentation losses and extra flour used for dusting are not included.

Canadian Daily Values use [Health Canada's reference table](https://www.canada.ca/en/health-canada/services/technical-documents-labelling-requirements/table-daily-values/nutrition-labelling.html):
75 g fat, 20 g saturated plus trans fat, 28 g fibre, 100 g sugars and 2,300 mg
sodium. Percentages are calculated from unrounded per-slice values and rounded
to whole percentages, matching the existing label presentation.
