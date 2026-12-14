"use client";

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useTranslation } from '@/app/hooks/useTranslation';
import { getRecipeTranslation, getRecipeCategoryTitle, getRecipeTotalTime } from '@/app/lib/recipe-content';

export default function RecipeList({ recipes, categories }) {
  const { t, currentLanguage } = useTranslation();
  const [category, setCategory] = useState('');
  const available = categories.filter(item => recipes.some(recipe => getRecipeTranslation(recipe, currentLanguage).categories.includes(item.id)));
  const filtered = recipes.filter(recipe => !category || getRecipeTranslation(recipe, currentLanguage).categories.includes(category));

  return <>
    {available.length > 0 && <div role="group" aria-label={t('recipes.category')} className="flex flex-wrap gap-2 mb-10">
      {[{ id: '', title: t('recipes.all') }, ...available.map(item => ({ id: item.id, title: getRecipeCategoryTitle(item.id, currentLanguage, categories) }))].map(item =>
        <button key={item.id} type="button" aria-pressed={category === item.id} onClick={() => setCategory(item.id)}
          className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${category === item.id ? 'border-base-content bg-base-content text-base-100' : 'border-base-300 bg-base-100 text-secondary hover:border-base-content hover:text-base-content'}`}>
          {item.title}
        </button>
      )}
    </div>}
    {filtered.length === 0 ? <p className="py-16 text-muted text-center border-y border-base-300/30">{t('recipes.empty')}</p> :
      <div className="grid gap-8 sm:grid-cols-2">{filtered.map(recipe => {
        const item = getRecipeTranslation(recipe, currentLanguage);
        const totalTime = getRecipeTotalTime(item);
        return <article key={recipe.id} lang={item.lang} className="group border-b border-base-300/40 pb-8">
          <Link href={`/recipes/${item.slug}`} className="block rounded-xl focus-visible:outline-2 focus-visible:outline-primary">
            {item.cover && <div className="relative aspect-[4/3] mb-5 overflow-hidden rounded-xl bg-base-200"><Image src={item.cover} alt={item.coverAlt || item.title} fill sizes="(max-width: 640px) 100vw, 320px" className="object-cover transition-transform duration-300 group-hover:scale-105" /></div>}
            <p className="text-xs uppercase tracking-widest text-muted mb-3">{item.categories.map(id => getRecipeCategoryTitle(id, item.lang, categories)).join(' · ')}</p>
            <h2 className="text-2xl font-heading text-base-content group-hover:text-primary transition-colors mb-3">{item.title}</h2>
            <p className="text-secondary leading-relaxed mb-4">{item.excerpt}</p>
            {totalTime !== null && <p className="text-sm text-muted">{t('recipes.totalTime')}: {totalTime} min</p>}
          </Link>
        </article>;
      })}</div>}
  </>;
}
