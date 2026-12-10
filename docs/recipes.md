# Recipes

Recipes live at `/recipes`, linked only from the footer. The index follows the
blog's typography, theme and language controls, with a category filter. Individual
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
instructions. Times are integer minutes and include active preparation and
cooking; describe resting/proofing separately in the instructions. Set
`draft: false` to publish each document. The CMS duplicates this setting across
translations when editing it. Drafts are excluded from routes, the index and
sitemap. No example recipes are published by this change.

`npm run build:data` generates recipe data and a small URL map for the language
selector. These are build outputs, just like blog data. Builds validate required
fields, category references and URL uniqueness. `npm run test:content` exercises
the YAML parser and content model without starting Next.js.
