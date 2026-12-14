<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Content writing patterns

Before writing or editing content, read the existing documents in that collection
and follow their tone, structure, terminology, punctuation and formatting. Use
clear, practical language and keep technical details relevant to the reader.

For recipes, follow [docs/recipes.md](docs/recipes.md) and use
`content/recipes/french-bread-bread-machine.en.md` as the reference for writing
and nutrition formatting. Keep English, Portuguese and French documents in sync,
with natural translations, matching quantities and stable IDs and URL slugs.
Use descriptive titles with the bread style or method, concise excerpts,
imperative instructions, and explicit temperatures and resting times. Preserve
an existing recipe's step structure unless the requested change requires it.

Supply nutrition through the existing front matter and shared NutritionFacts
component: per-serving label, portion comparison table and supplied Canadian
Daily Value percentages. Distinguish one loaf from a multi-loaf batch. Record
estimate sources and serving assumptions in docs/recipes.md; set `estimated: true`
for calculated values. Do not invent slice weights or copy another recipe's
nutrient amounts. Follow the French Bread presentation: no ingredient calorie
breakdown or extra estimate text in the recipe UI.

Edit source content and generator scripts, then regenerate data with
`npm run build:data`. Do not edit generated data directly. Update existing tests
when titles, nutrition or other expected published content changes.
