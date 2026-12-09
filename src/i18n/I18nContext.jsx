import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { formatAgo } from '../utils/helpers.js';
import { JA } from './content.ja.js';
import { UI, fill } from './ui.js';

const KEY = 'ahahust_locale';
const I18nContext = createContext(null);

function readLocale() {
  try {
    return localStorage.getItem(KEY) === 'ja' ? 'ja' : 'vi';
  } catch {
    return 'vi';
  }
}

export function I18nProvider({ children }) {
  const [locale, setLocale] = useState(readLocale);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, locale);
    } catch {
      /* ngôn ngữ vẫn đổi trong phiên này */
    }
    document.documentElement.lang = locale === 'ja' ? 'ja' : 'vi';
  }, [locale]);

  const api = useMemo(() => {
    const t = (key, vars) => fill(UI[locale]?.[key] ?? UI.vi[key] ?? key, vars);
    const tx = (text) => {
      if (text == null) return '';
      const value = String(text);
      if (locale !== 'ja') return value;
      if (Object.prototype.hasOwnProperty.call(JA, value)) return JA[value];
      const session = value.match(/^Buổi\s*(\d+)$/);
      if (session) return `第${session[1]}回`;
      return value;
    };
    const ago = (iso) => formatAgo(iso, locale);
    const toggleLocale = () => setLocale((value) => (value === 'ja' ? 'vi' : 'ja'));
    return { locale, toggleLocale, t, tx, ago };
  }, [locale]);

  return <I18nContext.Provider value={api}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const value = useContext(I18nContext);
  if (!value) throw new Error('I18nProvider is missing');
  return value;
}
