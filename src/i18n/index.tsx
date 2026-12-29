import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import en from './en.json';
import tr from './tr.json';

export type Locale = 'en' | 'tr';
type Dictionary = typeof en;

const DICTS: Record<Locale, Dictionary> = { en, tr };

function detectInitialLocale(): Locale {
  if (typeof window === 'undefined') return 'en';
  if (window.location.pathname.startsWith('/tr')) return 'tr';
  const stored = window.localStorage.getItem('openswiss:locale');
  if (stored === 'en' || stored === 'tr') return stored;
  return 'en';
}

interface I18nContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  t: Dictionary;
  dateLocale: string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(detectInitialLocale);

  useEffect(() => {
    document.documentElement.lang = locale;
    window.localStorage.setItem('openswiss:locale', locale);
  }, [locale]);

  const setLocale = (next: Locale) => {
    setLocaleState(next);
    const url = new URL(window.location.href);
    const cleanPath = url.pathname.replace(/^\/tr(?=\/|$)/, '') || '/';
    url.pathname = next === 'tr' ? `/tr${cleanPath === '/' ? '' : cleanPath}` : cleanPath;
    window.history.replaceState({}, '', url.toString());
  };

  const value: I18nContextValue = {
    locale,
    setLocale,
    t: DICTS[locale],
    dateLocale: locale === 'tr' ? 'tr-TR' : 'en-GB',
  };

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider');
  return ctx;
}
