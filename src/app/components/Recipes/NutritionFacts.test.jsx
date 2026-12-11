import { render, screen, within } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import NutritionFacts from './NutritionFacts';
import { recipes } from '@/app/lib/recipes-data';

const bread = recipes.find(recipe => recipe.id === 'french-bread-bread-machine');

describe('Nutrition facts from the published bread recipe', () => {
  it('preserves the supplied serving amounts and rounded comparison values', () => {
    render(<NutritionFacts nutrition={bread.translations.en.nutrition} />);
    expect(screen.getByText('Per 1 slice (1/14 of loaf)')).toBeInTheDocument();
    expect(screen.getByText('14 servings per loaf')).toBeInTheDocument();
    const table = screen.getByRole('table', { name: 'Nutritional values by portion' });
    expect(within(table).getByRole('row', { name: /Protein/ })).toHaveTextContent('4.6 g9.1 g64 g');
    expect(within(table).getByRole('row', { name: /Calories/ })).toHaveTextContent('1272541,780');
    expect(within(table).getByRole('row', { name: /Fat/ })).toHaveTextContent('2.5 g5.1 g35.5 g');
    expect(within(table).getByRole('row', { name: /Sodium/ })).toHaveTextContent('263 mg526 mg3,680 mg');
    expect(screen.queryByText('100 g')).not.toBeInTheDocument();
    expect(screen.queryByText('50 g')).not.toBeInTheDocument();
  });
  it('renders the ingredient breakdown, estimate note and real zero values', () => {
    render(<NutritionFacts nutrition={{ ...bread.translations.en.nutrition, dailyValues: { transFat: 0 } }} />);
    expect(screen.getByText('910 kcal')).toBeInTheDocument();
    expect(screen.getByText('0 kcal')).toBeInTheDocument();
    expect(screen.getByText('0 g')).toBeInTheDocument();
    expect(screen.getByText('0%')).toBeInTheDocument();
    expect(screen.getByText(/Ingredient estimates sum to 1,762/)).toBeInTheDocument();
  });
  it('localizes labels and numbers for Portuguese and French', () => {
    const { rerender } = render(<NutritionFacts nutrition={bread.translations.pt.nutrition} lang="pt" />);
    expect(screen.getByRole('heading', { name: 'Informação nutricional' })).toBeInTheDocument();
    expect(screen.getByText('Por 1 fatia (1/14 do pão)')).toBeInTheDocument();
    expect(screen.getByText('1.780')).toBeInTheDocument();
    rerender(<NutritionFacts nutrition={bread.translations.fr.nutrition} lang="fr" />);
    expect(screen.getByRole('heading', { name: 'Valeur nutritive' })).toBeInTheDocument();
    expect(screen.getByText('Pour 1 tranche (1/14 du pain)')).toBeInTheDocument();
  });
  it('omits nutrition for recipes without data', () => {
    const { container } = render(<NutritionFacts />);
    expect(container).toBeEmptyDOMElement();
  });
});
