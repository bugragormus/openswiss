import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import en from './en.json';
import tr from './tr.json';
import de from './de.json';
import fr from './fr.json';
import it from './it.json';

export type Locale = 'en' | 'tr' | 'de' | 'fr' | 'it';
export const SUPPORTED_LOCALES: Locale[] = ['en', 'tr', 'de', 'fr', 'it'];

type Dictionary = typeof en;

const DICTS: Record<Locale, Dictionary> = { en, tr, de, fr, it };

const DATE_LOCALES: Record<Locale, string> = {
  en: 'en-GB',
  tr: 'tr-TR',
  de: 'de-CH',
  fr: 'fr-CH',
  it: 'it-CH',
};

function detectInitialLocale(): Locale {
  if (typeof window === 'undefined') return 'en';
  const match = window.location.pathname.match(/^\/(tr|de|fr|it)(?=\/|$)/);
  if (match) return match[1] as Locale;
  const stored = window.localStorage.getItem('openswiss:locale');
  if (stored && SUPPORTED_LOCALES.includes(stored as Locale)) return stored as Locale;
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
    const cleanPath = url.pathname.replace(/^\/(tr|de|fr|it)(?=\/|$)/, '') || '/';
    url.pathname = next === 'en' ? cleanPath : `/${next}${cleanPath === '/' ? '' : cleanPath}`;
    window.history.replaceState({}, '', url.toString());
  };

  const value: I18nContextValue = {
    locale,
    setLocale,
    t: DICTS[locale],
    dateLocale: DATE_LOCALES[locale],
  };

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider');
  return ctx;
}
