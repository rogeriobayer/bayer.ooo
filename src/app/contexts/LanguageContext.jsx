"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';

const LanguageContext = createContext();

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

export const LanguageProvider = ({ children, initialLanguage = 'en' }) => {
  const [currentLanguage, setCurrentLanguage] = useState(initialLanguage);

  useEffect(() => {
    try {
      const savedLanguage = localStorage.getItem('language');
      if (savedLanguage) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- Restore browser-only preferences after hydration, preserving the server language initially.
        setCurrentLanguage(savedLanguage);
        document.documentElement.lang = savedLanguage;
      }
    } catch (e) {
      // localStorage not available
    }
  }, []);

  const changeLanguage = useCallback((newLanguage) => {
    setCurrentLanguage(newLanguage);
    try {
      localStorage.setItem('language', newLanguage);
    } catch (e) {
      // localStorage not available
    }
    document.documentElement.lang = newLanguage;
  }, []);

  return (
    <LanguageContext value={{ currentLanguage, changeLanguage }}>
      {children}
    </LanguageContext>
  );
};

export default LanguageContext;
