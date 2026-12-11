import { translations } from '@/app/data/translations';
import { nutritionFields, portionTableKeys, formatNutritionValue, getNutritionServing, getNutritionPortions } from '@/app/lib/nutrition';

export default function NutritionFacts({ nutrition, lang = 'en' }) {
  if (!nutrition) return null;
  const t = key => translations[lang]?.[`nutrition.${key}`] || translations.en[`nutrition.${key}`];
  const format = value => formatNutritionValue(value, lang);
  const serving = getNutritionServing(nutrition, lang);
  const fields = Object.entries(nutritionFields).filter(([key]) => key !== 'calories' && typeof nutrition[key] === 'number');
  const columns = getNutritionPortions(nutrition);

  return <section aria-labelledby="nutrition-title" className="mt-14 space-y-10">
    <div className="max-w-md border-2 border-current p-5 text-base-content">
      <h2 id="nutrition-title" className="text-3xl font-heading font-bold leading-none mb-2">{t('title')}</h2>
      <p className="text-sm">{t('per')} {serving}</p>
      <p className="text-sm mt-1">{format(nutrition.servingsPerLoaf)} {t('servingsPerLoaf')}</p>
      <div className="flex items-baseline justify-between gap-3 border-t-8 border-current mt-3 pt-2 pb-1">
        <span className="font-bold text-xl">{t('calories')}</span>
        <span className="text-4xl font-bold tabular-nums">{format(nutrition.calories)}</span>
      </div>
      <p className="border-t-4 border-current pt-2 pb-1 text-right text-xs font-bold">{t('dailyValue')}*</p>
      <dl>{fields.map(([key, field]) => <div key={key} className={`flex justify-between gap-4 border-t border-current/30 py-1.5 text-sm ${field.indent ? 'pl-4' : ''}`}>
        <dt className={field.strong ? 'font-bold' : ''}>{t(key)} <span className="tabular-nums whitespace-nowrap">{format(nutrition[key])} {field.unit}</span></dt>
        <dd className="font-bold tabular-nums">{typeof nutrition.dailyValues?.[key] === 'number' ? `${format(nutrition.dailyValues[key])}%` : null}</dd>
      </div>)}</dl>
      <p className="border-t-4 border-current pt-3 mt-1 text-xs leading-relaxed">*{t('reference')}{nutrition.estimated && <> {t('estimated')}</>}</p>
    </div>
    <div>
      <h3 id="nutrition-portions" className="text-xl font-heading text-base-content mb-4">{t('portions')}</h3>
      <div className="overflow-x-auto rounded-lg border border-base-300/50 focus-visible:outline-2 focus-visible:outline-primary" role="region" aria-labelledby="nutrition-portions" tabIndex={0}>
        <table className="w-full min-w-[520px] border-collapse text-sm text-secondary">
          <caption className="sr-only">{t('portions')}</caption>
          <thead className="bg-base-200 text-base-content"><tr>
            <th scope="col" className="px-4 py-3 text-left font-medium">{t('nutrient')}</th>
            {columns.map((column, index) => <th key={index} scope="col" className="px-4 py-3 text-right font-medium">{column.label || t(column.labelKey)}</th>)}
          </tr></thead>
          <tbody>{portionTableKeys.filter(key => columns.some(column => typeof column.values[key] === 'number')).map(key => <tr key={key} className="border-t border-base-300/40">
            <th scope="row" className="text-left font-normal px-4 py-3">{t(key)}</th>
            {columns.map((column, index) => <td key={index} className="px-4 py-3 text-right tabular-nums whitespace-nowrap">{typeof column.values[key] === 'number' ? <>{format(column.values[key])}{key === 'calories' ? '' : ` ${nutritionFields[key].unit}`}</> : '—'}</td>)}
          </tr>)}</tbody>
        </table>
      </div>
      {nutrition.estimated && <p className="text-xs text-muted mt-3">{t('estimated')}</p>}
    </div>
    {nutrition.ingredientCalories?.length > 0 && <div>
      <h3 className="text-xl font-heading text-base-content mb-4">{t('byIngredient')}</h3>
      <dl className="divide-y divide-base-300/40 border-y border-base-300/40">
        {nutrition.ingredientCalories.map((item, index) => <div key={index} className="flex justify-between gap-4 py-3 text-sm text-secondary">
          <dt>{item.ingredient}</dt><dd className="font-medium text-base-content tabular-nums whitespace-nowrap">{format(item.calories)} kcal</dd>
        </div>)}
      </dl>
      {nutrition.ingredientNote && <p className="text-xs text-muted mt-3 leading-relaxed">{nutrition.ingredientNote}</p>}
    </div>}
  </section>;
}
