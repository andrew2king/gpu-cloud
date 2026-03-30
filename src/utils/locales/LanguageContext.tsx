import React, { createContext, useContext, useState, ReactNode } from 'react';
import { zhCN } from './zhCN';
import { enUS } from './enUS';

type Language = 'zhCN' | 'enUS';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: typeof zhCN;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

interface LanguageProviderProps {
  children: ReactNode;
}

export const LanguageProvider: React.FC<LanguageProviderProps> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('zhCN'); // 默认设置为中文

  const t = language === 'zhCN' ? zhCN : enUS;

  const value = {
    language,
    setLanguage,
    t,
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};