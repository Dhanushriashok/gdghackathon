import React, { createContext, useContext, useState, useEffect } from 'react';
import i18n from '../i18n/config';
import { SUPPORTED_LANGUAGES } from '../i18n/languages';

export interface AppSettings {
  language: string;
  theme: 'light' | 'dark';
  notifications: {
    push: boolean;
    email: boolean;
    weeklyDigest: boolean;
  };
  voiceAssistant: boolean;
  speechRecognitionLanguage: string;
  fontSize: 'small' | 'medium' | 'large';
  accessibilityMode: boolean;
  privacySettings: {
    shareAnalytics: boolean;
    encryptDrafts: boolean;
  };
  downloadPreferences: 'pdf' | 'docx' | 'json';
  defaultSummaryLength: 'short' | 'medium' | 'long';
  dashboardLayout: 'default' | 'grid' | 'compact';
  regionSelection: string;
  autoTranslate: boolean;
  aiVoiceLanguage: string;
  preferredAiModel: string;
}

interface SettingsContextType {
  settings: AppSettings;
  updateSetting: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => void;
  resetSettings: () => void;
}

const DEFAULT_SETTINGS: AppSettings = {
  language: 'en',
  theme: 'dark',
  notifications: {
    push: true,
    email: true,
    weeklyDigest: false,
  },
  voiceAssistant: false,
  speechRecognitionLanguage: 'en-US',
  fontSize: 'medium',
  accessibilityMode: false,
  privacySettings: {
    shareAnalytics: true,
    encryptDrafts: false,
  },
  downloadPreferences: 'pdf',
  defaultSummaryLength: 'medium',
  dashboardLayout: 'default',
  regionSelection: 'IN',
  autoTranslate: true,
  aiVoiceLanguage: 'en-US-Standard-A',
  preferredAiModel: 'gemini-3.5-flash',
};

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem('lexis_app_settings');
    if (saved) {
      try {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
      } catch (e) {
        console.error('Failed to parse settings:', e);
      }
    }
    return DEFAULT_SETTINGS;
  });

  const updateSetting = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    setSettings((prev) => {
      const updated = { ...prev, [key]: value };
      localStorage.setItem('lexis_app_settings', JSON.stringify(updated));
      return updated;
    });
  };

  const resetSettings = () => {
    setSettings(DEFAULT_SETTINGS);
    localStorage.setItem('lexis_app_settings', JSON.stringify(DEFAULT_SETTINGS));
  };

  // Sync with i18next and set HTML dir & lang attributes
  useEffect(() => {
    if (settings.language) {
      i18n.changeLanguage(settings.language);
      
      const currentLang = SUPPORTED_LANGUAGES.find(l => l.code === settings.language);
      const dir = currentLang?.dir || 'ltr';
      document.documentElement.setAttribute('dir', dir);
      document.documentElement.setAttribute('lang', settings.language);
    }
  }, [settings.language]);

  // Sync light/dark theme classes with the root document element
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'light') {
      root.classList.add('light');
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
    } else {
      root.classList.add('dark');
      root.classList.remove('light');
      root.style.colorScheme = 'dark';
    }
  }, [settings.theme]);

  // Sync scale font size class on the root
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('text-[14px]', 'text-[16px]', 'text-[18px]');
    if (settings.fontSize === 'small') {
      root.classList.add('text-[14px]');
    } else if (settings.fontSize === 'large') {
      root.classList.add('text-[18px]');
    } else {
      root.classList.add('text-[16px]');
    }
  }, [settings.fontSize]);

  return (
    <SettingsContext.Provider value={{ settings, updateSetting, resetSettings }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
