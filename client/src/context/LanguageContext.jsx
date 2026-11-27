import React, { createContext, useContext, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import i18n, { SUPPORTED_LANGUAGES } from '../i18n/i18n';

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  const { t, i18n: i18nInstance } = useTranslation();
  const [lang, setLangState] = useState(i18nInstance.language || 'en');

  useEffect(() => {
    const handleLangChange = (newLang) => {
      setLangState(newLang);
    };
    i18nInstance.on('languageChanged', handleLangChange);
    return () => {
      i18nInstance.off('languageChanged', handleLangChange);
    };
  }, [i18nInstance]);

  const setLang = (code) => {
    i18nInstance.changeLanguage(code);
    setLangState(code);
  };

  const toggleLanguage = () => {
    setLang(lang === 'en' ? 'hi' : 'en');
  };

  const currentLanguage = SUPPORTED_LANGUAGES.find(l => l.code === lang) || SUPPORTED_LANGUAGES[0];
  const isRtl = currentLanguage.dir === 'rtl';

  return (
    <LanguageContext.Provider value={{ 
      lang, 
      setLang, 
      toggleLanguage, 
      t, 
      languages: SUPPORTED_LANGUAGES,
      currentLanguage,
      isRtl
    }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
