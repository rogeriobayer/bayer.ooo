"use client";

import NutritionFacts from './NutritionFacts';
import { useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { translations } from '@/app/data/translations';
import { useLanguage } from '@/app/contexts/LanguageContext';
import { getRecipeCategoryTitle, getRecipeTotalTime } from '@/app/lib/recipe-content';

// A translated slug determines the document language, including direct visits.
export default function RecipeArticle({ recipe, categories }) {
  const { changeLanguage } = useLanguage();
  useEffect(() => { changeLanguage(recipe.lang); }, [recipe.lang, changeLanguage]);
  const totalTime = getRecipeTotalTime(recipe);
  const timings = [['prepTime', recipe.prepTime], ['cookTime', recipe.cookTime], ['totalTime', totalTime]].filter(([, value]) => typeof value === 'number').map(([key, value]) => [key, `${value} min`]);
  const t = key => translations[recipe.lang][`recipes.${key}`];
  return <article lang={recipe.lang} className="max-w-2xl mx-auto px-6">
    <Link href="/recipes" className="inline-flex text-sm text-muted hover:text-base-content mb-8">← {t('back')}</Link>
    <header className="mb-10">
      <p className="text-xs uppercase tracking-widest text-muted mb-4">{recipe.categories.map(id => getRecipeCategoryTitle(id, recipe.lang, categories)).join(' · ')}</p>
      <h1 className="font-heading text-4xl md:text-5xl leading-tight text-base-content mb-5">{recipe.title}</h1>
      {recipe.excerpt && <p className="text-lg text-secondary leading-relaxed">{recipe.excerpt}</p>}
      {recipe.cover && <div className="relative aspect-[4/3] mt-8"><Image src={recipe.cover} alt={recipe.coverAlt || recipe.title} fill preload sizes="(max-width: 672px) 100vw, 672px" className="rounded-xl object-cover" /></div>}
      <dl className="grid grid-cols-2 sm:grid-cols-4 gap-6 border-y border-base-300/40 py-6 mt-8">
        {[...timings, ['servings', recipe.servings]].map(([key, value]) => <div key={key}><dt className="text-xs text-muted uppercase tracking-wider mb-2">{t(key)}</dt><dd className="text-base-content font-medium">{value}</dd></div>)}
      </dl>
      {recipe.timeNote && <p className="mt-4 text-sm text-muted leading-relaxed">{recipe.timeNote}</p>}
    </header>
    <section aria-labelledby="ingredients" className="rounded-xl border border-base-300/40 bg-base-200/40 p-6 mb-12">
      <h2 id="ingredients" className="text-2xl font-heading mb-5">{t('ingredients')}</h2>
      <ul className="space-y-3 text-secondary">{recipe.ingredients.map((ingredient, index) => <li key={index} className="flex gap-3"><span aria-hidden="true" className="text-primary">·</span><span className="min-w-0 ingredient-text"><ReactMarkdown allowedElements={['p', 'a', 'strong', 'em']} unwrapDisallowed components={{ p: ({ children }) => <span>{children}</span> }}>{ingredient}</ReactMarkdown></span></li>)}</ul>
      {recipe.ingredientNote && <div className="ingredient-text mt-6 text-sm text-muted leading-relaxed"><ReactMarkdown>{recipe.ingredientNote}</ReactMarkdown></div>}
    </section>
    <section aria-labelledby="instructions">
      <h2 id="instructions" className="text-2xl font-heading mb-6">{t('instructions')}</h2>
      <div className="prose-custom recipe-body text-secondary"><ReactMarkdown remarkPlugins={[remarkGfm]}>{recipe.content}</ReactMarkdown></div>
    </section>
    <NutritionFacts nutrition={recipe.nutrition} lang={recipe.lang} />
  </article>;
}
