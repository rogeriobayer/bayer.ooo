import { nutritionToJsonLd } from '@/app/lib/nutrition';
import { getRecipeTotalTime } from '@/app/lib/recipe-content';
import { notFound } from 'next/navigation';
import Header from '@/app/components/Header';
import Footer from '@/app/components/Footer';
import RecipeArticle from '@/app/components/Recipes/RecipeArticle';
import { getRecipeBySlug, getAllRecipeSlugs, getRecipeCategories } from '@/app/lib/recipes';

// Recipes are published at build time; unknown slugs must not enter runtime generation.
export const dynamicParams = false;

export function generateStaticParams() { return getAllRecipeSlugs(); }

function findTranslation(slug) {
  const recipe = getRecipeBySlug(slug);
  return recipe && Object.values(recipe.translations).find(item => item.slug === slug);
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const recipe = getRecipeBySlug(slug);
  const item = findTranslation(slug);
  if (!item) return {};
  const languages = Object.fromEntries(Object.values(recipe.translations).map(item => [item.lang, `https://bayer.ooo/recipes/${item.slug}`]));
  return {
    title: item.title, description: item.excerpt,
    alternates: { canonical: `https://bayer.ooo/recipes/${item.slug}`, languages },
    openGraph: { title: item.title, description: item.excerpt, type: 'article', url: `https://bayer.ooo/recipes/${item.slug}`, images: item.cover ? [item.cover] : [] },
  };
}

export default async function RecipePage({ params }) {
  const { slug } = await params;
  const item = findTranslation(slug);
  if (!item) notFound();
  const jsonLd = {
    '@context': 'https://schema.org', '@type': 'Recipe', name: item.title,
    description: item.excerpt, inLanguage: item.lang,
    image: item.cover ? [new URL(item.cover, 'https://bayer.ooo').href] : undefined,
    author: { '@type': 'Person', name: item.author || 'Rogério Bayer' },
    prepTime: typeof item.prepTime === 'number' ? `PT${item.prepTime}M` : undefined,
    cookTime: typeof item.cookTime === 'number' ? `PT${item.cookTime}M` : undefined,
    totalTime: getRecipeTotalTime(item) !== null ? `PT${getRecipeTotalTime(item)}M` : undefined,
    recipeYield: item.servings,
    nutrition: nutritionToJsonLd(item.nutrition),
    recipeIngredient: item.ingredients, recipeInstructions: item.content,
    recipeCategory: item.categories,
  };
  return <div className="min-h-screen bg-base-100 flex flex-col overflow-x-clip">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
    <Header /><main className="flex-1 pt-20 pb-20"><RecipeArticle recipe={item} categories={getRecipeCategories()} /></main><Footer />
  </div>;
}
