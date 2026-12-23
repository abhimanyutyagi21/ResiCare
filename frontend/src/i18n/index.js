import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en.json';
import hi from './hi.json';

export const LANG_KEY = 'resicare_lang';
export const LANGUAGES = ['en', 'hi'];

// Saved choice first, then the browser language, then English.
function initialLanguage() {
  const saved = localStorage.getItem(LANG_KEY);
  if (LANGUAGES.includes(saved)) return saved;
  return (navigator.language || 'en').toLowerCase().startsWith('hi') ? 'hi' : 'en';
}

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, hi: { translation: hi } },
  lng: initialLanguage(),
  fallbackLng: 'en',
  interpolation: { escapeValue: false }, // React already escapes
});

const applyLanguage = (lng) => { document.documentElement.lang = lng; };
applyLanguage(i18n.language);
i18n.on('languageChanged', (lng) => { localStorage.setItem(LANG_KEY, lng); applyLanguage(lng); });

export default i18n;
