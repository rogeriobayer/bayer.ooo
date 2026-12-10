import { headers } from 'next/headers';
import { detectLocale, getTranslation } from '@/app/lib/locale';
import Header from '@/app/components/Header';
import Footer from '@/app/components/Footer';
import PageHeader from '@/app/components/PageHeader';
import RecipeList from '@/app/components/Recipes/RecipeList';
import { getAllRecipes, getRecipeCategories } from '@/app/lib/recipes';

export const dynamic = 'force-static';

export async function generateMetadata() {
  const locale = detectLocale((await headers()).get('accept-language') || '');
  return {
    title: getTranslation(locale, 'recipes.title'),
    description: getTranslation(locale, 'recipes.description'),
    alternates: { canonical: 'https://bayer.ooo/recipes' },
  };
}

export default function RecipesPage() {
  return <div className="min-h-screen bg-base-100 flex flex-col overflow-x-clip">
    <Header />
    <main className="flex-1 pt-20 pb-20"><div className="max-w-2xl mx-auto px-6">
      <PageHeader titleKey="recipes.title" descriptionKey="recipes.description" />
      <RecipeList recipes={getAllRecipes()} categories={getRecipeCategories()} />
    </div></main>
    <Footer />
  </div>;
}
