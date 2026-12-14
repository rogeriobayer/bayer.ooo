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
    fireEvent.click(screen.getByRole('button', { name: 'Salads' }));
    expect(screen.getByRole('button', { name: 'Salads' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.queryByRole('heading', { name: 'Bread' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Salad' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'All categories' })).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(screen.getByRole('button', { name: 'Baking' }));
    expect(screen.getByRole('heading', { name: 'Bread' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Salad' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'All categories' }));
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'All categories' })).toHaveAttribute('aria-pressed', 'true');
  });
  it('omits unused category chips and yield labels from cards', () => {
    render(<RecipeList recipes={[recipes[0]]} categories={categories} />);
    expect(screen.getByRole('group', { name: 'Category' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Salads' })).not.toBeInTheDocument();
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
    expect(screen.queryByText('1 loaf')).not.toBeInTheDocument();
  });
  it('renders the localized empty state', () => {
    render(<RecipeList recipes={[]} categories={categories} />);
    expect(screen.getByText(/recipe notebook is still empty/)).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'Category' })).not.toBeInTheDocument();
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
