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
sitemap. Published recipes include French Bread – Bread Machine and Rustic Bread, each with English, Portuguese and French documents. Photos live in `public/images/recipes/french-bread/` and `public/images/recipes/rustic-bread/`.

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
