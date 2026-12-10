import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import RecipeList from './RecipeList';
import RecipeArticle from './RecipeArticle';
import LanguageSelector from '../LanguageSelector';
import { recipes, categories } from '@/test/fixtures/recipes';
const navigation = vi.hoisted(() => ({ pathname: '/', push: vi.fn() }));
vi.mock('next/navigation', () => ({ usePathname: () => navigation.pathname, useRouter: () => ({ push: navigation.push }) }));
vi.mock('@/app/lib/recipe-routes', () => ({ recipeRoutes: { bread: { en: 'bread', pt: 'pao' } } }));

describe('Recipe browsing and preparation', () => {
  it('filters recipes by category and displays total preparation time', () => {
    render(<RecipeList recipes={recipes} categories={categories} />);
    expect(screen.getByRole('link', { name: /Bread/ })).toHaveAttribute('href', '/recipes/bread');
    expect(screen.getByText(/Total time: 45 min/)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'salads' } });
    expect(screen.queryByRole('heading', { name: 'Bread' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Salad' })).toBeInTheDocument();
  });
  it('renders the localized empty state', () => {
    render(<RecipeList recipes={[]} categories={categories} />);
    expect(screen.getByText(/recipe notebook is still empty/)).toBeInTheDocument();
  });
  it('renders quantities, cooking times and images between Markdown steps', () => {
    render(<RecipeArticle recipe={recipes[0].translations.en} categories={categories} />);
    expect(screen.getByText('300 g flour')).toBeInTheDocument();
    expect(screen.getByText('45 min')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Dough' })).toHaveAttribute('src', '/images/recipes/dough.jpg');
    expect(screen.getByText('Mix.')).toBeInTheDocument();
    expect(screen.getByText('Bake.')).toBeInTheDocument();
  });
  it('opens a translated slug and disables languages without a document', () => {
    navigation.pathname = '/recipes/bread';
    render(<LanguageSelector />);
    fireEvent.click(screen.getByRole('button', { name: 'Change language to pt' }));
    expect(navigation.push).toHaveBeenCalledWith('/recipes/pao');
    expect(screen.getByRole('button', { name: 'Change language to fr' })).toBeDisabled();
    navigation.pathname = '/';
  });
});
