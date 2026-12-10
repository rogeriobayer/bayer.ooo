"use client";

import { usePathname, useRouter } from "next/navigation";
import { recipeRoutes } from "@/app/lib/recipe-routes";
import { useLanguage } from '../contexts/LanguageContext';

const languages = [
  { code: 'en', flag: '🇺🇸' },
  { code: 'pt', flag: '🇧🇷' },
  { code: 'fr', flag: '🇫🇷' }
];

export const LanguageSelector = () => {
  const { currentLanguage, changeLanguage } = useLanguage();

  const pathname = usePathname();
  const router = useRouter();
  const recipeSlug = pathname?.match(/^\/recipes\/([^/]+)\/?$/)?.[1];
  const recipe = recipeSlug ? recipeRoutes[recipeSlug] : null;
  const selectLanguage = (lang) => {
    const translation = recipe?.[lang];
    if (recipe && !translation) return;
    changeLanguage(lang);
    if (translation) router.push(`/recipes/${translation}`);
  };

  return (
    <div className="flex items-center gap-1">
      {languages.map((lang) => (
        <button
          key={lang.code}
          onClick={() => selectLanguage(lang.code)}
          disabled={Boolean(recipe && !recipe[lang.code])}
          className={`disabled:opacity-30 disabled:cursor-not-allowed p-2 rounded-lg text-base transition-all duration-200 ${
            currentLanguage === lang.code
              ? 'bg-blue-100 shadow-sm dark:bg-blue-900/40'
              : 'hover:bg-base-200'
          }`}
          aria-label={`Change language to ${lang.code}`}
        >
          <span>{lang.flag}</span>
        </button>
      ))}
    </div>
  );
};

export default LanguageSelector;
