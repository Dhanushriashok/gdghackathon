import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Custom lazy-loader backend that pulls translations from our Node.js API endpoint
const customBackend = {
  type: 'backend' as const,
  init: () => {},
  read: async (language: string, _namespace: string, callback: (err: any, data: any) => void) => {
    try {
      const response = await fetch(`/api/translations/${language}`);
      if (!response.ok) {
        throw new Error(`Failed to load translation JSON for language: ${language}`);
      }
      const data = await response.json();
      callback(null, data);
    } catch (err) {
      console.error('[i18n Backend Error] Could not load language lazy-file:', err);
      callback(err, null);
    }
  }
};

i18n
  .use(customBackend)
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    fallbackLng: 'en',
    debug: false,
    interpolation: {
      escapeValue: false, // React already safeguards from XSS
    },
    react: {
      useSuspense: false, // Disable suspense to prevent complete screen flickering during dynamic loading
    },
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
    }
  });

export default i18n;
