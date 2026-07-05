import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSettings } from '../context/SettingsContext';
import { SUPPORTED_LANGUAGES } from '../i18n/languages';
import { 
  Globe, 
  Moon, 
  Sun, 
  Volume2, 
  Type, 
  Eye, 
  ShieldCheck, 
  Download, 
  Sparkles, 
  Layout, 
  Bell, 
  KeyRound, 
  Undo2, 
  CheckCircle2, 
  Save 
} from 'lucide-react';

export default function SettingsPanel() {
  const { t } = useTranslation();
  const { settings, updateSetting, resetSettings } = useSettings();
  
  // Settings Tab
  const [activeSubTab, setActiveSubTab] = useState<'general' | 'ai' | 'notifications' | 'privacy'>('general');
  
  // Local state for Change Password
  const [passwordForm, setPasswordForm] = useState({
    newPassword: '',
    confirmPassword: ''
  });
  const [passwordStatus, setPasswordStatus] = useState<{ status: 'idle' | 'loading' | 'success' | 'error'; message: string }>({
    status: 'idle',
    message: ''
  });

  // Local Save toast feedback
  const [showToast, setShowToast] = useState(false);

  const triggerSaveFeedback = () => {
    setShowToast(true);
    setTimeout(() => {
      setShowToast(false);
    }, 3000);
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordForm.newPassword || !passwordForm.confirmPassword) {
      setPasswordStatus({ status: 'error', message: 'Please enter all fields.' });
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordStatus({ status: 'error', message: 'Passwords do not match.' });
      return;
    }
    
    setPasswordStatus({ status: 'loading', message: '' });
    // Simulate API update call
    setTimeout(() => {
      setPasswordStatus({ status: 'success', message: 'Password updated successfully.' });
      setPasswordForm({ newPassword: '', confirmPassword: '' });
    }, 1200);
  };

  return (
    <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl backdrop-blur-sm max-w-5xl mx-auto" id="settings-panel-container">
      {/* Settings Panel Top Header */}
      <div className="p-6 border-b border-zinc-850 bg-zinc-950/40 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <Globe className="w-5 h-5 text-indigo-400" />
            {t('settings_title', 'App Settings')}
          </h2>
          <p className="text-xs text-zinc-400 mt-1 leading-relaxed max-w-2xl">
            {t('settings_subtitle', 'Configure and customize your Lexis parliamentary workstation, system preferences, and security permissions.')}
          </p>
        </div>
        
        {/* Restore defaults button */}
        <button
          onClick={() => {
            resetSettings();
            triggerSaveFeedback();
          }}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-zinc-900 border border-zinc-800 hover:bg-zinc-850 hover:text-zinc-200 text-xs font-semibold text-zinc-400 rounded-lg transition-all active:scale-95 cursor-pointer self-start sm:self-auto"
          id="btn-restore-defaults"
        >
          <Undo2 className="w-3.5 h-3.5" />
          {t('settings_reset_btn', 'Restore System Defaults')}
        </button>
      </div>

      {/* Settings Grid Content */}
      <div className="grid grid-cols-1 md:grid-cols-4 min-h-[480px]">
        {/* Side Tab Controller */}
        <div className="md:col-span-1 border-r border-zinc-850 bg-zinc-950/20 p-4 space-y-1">
          <button
            onClick={() => setActiveSubTab('general')}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold transition-all ${
              activeSubTab === 'general'
                ? 'bg-zinc-900/80 text-indigo-400 border border-zinc-800/80 shadow-sm'
                : 'text-zinc-400 hover:bg-zinc-900/30 hover:text-zinc-200'
            }`}
          >
            <Globe className="w-4 h-4 shrink-0" />
            {t('settings_tab_general', 'General Preference')}
          </button>

          <button
            onClick={() => setActiveSubTab('ai')}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold transition-all ${
              activeSubTab === 'ai'
                ? 'bg-zinc-900/80 text-indigo-400 border border-zinc-800/80 shadow-sm'
                : 'text-zinc-400 hover:bg-zinc-900/30 hover:text-zinc-200'
            }`}
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            {t('settings_tab_ai', 'AI & Voice Preferences')}
          </button>

          <button
            onClick={() => setActiveSubTab('notifications')}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold transition-all ${
              activeSubTab === 'notifications'
                ? 'bg-zinc-900/80 text-indigo-400 border border-zinc-800/80 shadow-sm'
                : 'text-zinc-400 hover:bg-zinc-900/30 hover:text-zinc-200'
            }`}
          >
            <Bell className="w-4 h-4 shrink-0" />
            {t('settings_tab_notifications', 'Notifications & Layout')}
          </button>

          <button
            onClick={() => setActiveSubTab('privacy')}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold transition-all ${
              activeSubTab === 'privacy'
                ? 'bg-zinc-900/80 text-indigo-400 border border-zinc-800/80 shadow-sm'
                : 'text-zinc-400 hover:bg-zinc-900/30 hover:text-zinc-200'
            }`}
          >
            <ShieldCheck className="w-4 h-4 shrink-0" />
            {t('settings_tab_security', 'Privacy & Security')}
          </button>
        </div>

        {/* Tab Form Panel Workspace */}
        <div className="md:col-span-3 p-6 space-y-6">
          
          {/* ================= SUB-TAB 1: GENERAL PREFERENCE ================= */}
          {activeSubTab === 'general' && (
            <div className="space-y-6 animate-fade-in" id="settings-general-panel">
              
              {/* Language Selection */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-indigo-400" />
                  {t('settings_language', 'Language Selection')}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {SUPPORTED_LANGUAGES.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => {
                        updateSetting('language', lang.code);
                        triggerSaveFeedback();
                      }}
                      className={`flex flex-col items-start px-3 py-2 rounded-lg border text-left transition-all ${
                        settings.language === lang.code
                          ? 'bg-indigo-600/10 border-indigo-500/80 text-indigo-400 font-semibold'
                          : 'bg-zinc-950 border-zinc-850 text-zinc-400 hover:bg-zinc-900 hover:border-zinc-800'
                      }`}
                    >
                      <span className="text-[11px] text-zinc-500 font-mono tracking-wider">{lang.name}</span>
                      <span className="text-xs font-medium text-zinc-200 mt-0.5">{lang.nativeName}</span>
                    </button>
                  ))}
                </div>
                <p className="text-[10px] text-zinc-500 italic mt-1">
                  {t('settings_language_desc', 'Set the primary interface language for Lexis. Lazy loads translation bundles.')}
                </p>
              </div>

              {/* Theme Settings Toggle */}
              <div className="pt-4 border-t border-zinc-850 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-1.5">
                    {settings.theme === 'dark' ? <Moon className="w-3.5 h-3.5 text-indigo-400" /> : <Sun className="w-3.5 h-3.5 text-amber-500" />}
                    {t('settings_theme', 'Visual Theme')}
                  </h4>
                  <p className="text-[10px] text-zinc-500">{t('settings_theme_desc', 'Switch between Light and Dark interface modes.')}</p>
                </div>
                <div className="flex bg-zinc-950 border border-zinc-850 p-1 rounded-lg">
                  <button
                    onClick={() => {
                      updateSetting('theme', 'light');
                      triggerSaveFeedback();
                    }}
                    className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-semibold transition-all ${
                      settings.theme === 'light'
                        ? 'bg-white text-zinc-950 shadow-sm'
                        : 'text-zinc-500 hover:text-zinc-300'
                    }`}
                  >
                    <Sun className="w-3.5 h-3.5" />
                    {t('settings_theme_light', 'Light Mode')}
                  </button>
                  <button
                    onClick={() => {
                      updateSetting('theme', 'dark');
                      triggerSaveFeedback();
                    }}
                    className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-semibold transition-all ${
                      settings.theme === 'dark'
                        ? 'bg-zinc-800 text-white'
                        : 'text-zinc-500 hover:text-zinc-300'
                    }`}
                  >
                    <Moon className="w-3.5 h-3.5" />
                    {t('settings_theme_dark', 'Dark Mode')}
                  </button>
                </div>
              </div>

              {/* Font Size Scaling */}
              <div className="pt-4 border-t border-zinc-850 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Type className="w-3.5 h-3.5 text-indigo-400" />
                    {t('settings_font_size', 'Font Size')}
                  </h4>
                  <p className="text-[10px] text-zinc-500">{t('settings_font_size_desc', 'Scale typography for comfortable reading of dense legislative text.')}</p>
                </div>
                <div className="flex bg-zinc-950 border border-zinc-850 p-1 rounded-lg font-mono text-[11px]">
                  <button
                    onClick={() => {
                      updateSetting('fontSize', 'small');
                      triggerSaveFeedback();
                    }}
                    className={`px-3 py-1.5 rounded-md transition-all ${
                      settings.fontSize === 'small' ? 'bg-indigo-600 text-white' : 'text-zinc-500 hover:text-zinc-300'
                    }`}
                  >
                    {t('settings_font_small', 'Small')} (A-)
                  </button>
                  <button
                    onClick={() => {
                      updateSetting('fontSize', 'medium');
                      triggerSaveFeedback();
                    }}
                    className={`px-3 py-1.5 rounded-md transition-all ${
                      settings.fontSize === 'medium' ? 'bg-indigo-600 text-white' : 'text-zinc-500 hover:text-zinc-300'
                    }`}
                  >
                    {t('settings_font_medium', 'Medium')} (A)
                  </button>
                  <button
                    onClick={() => {
                      updateSetting('fontSize', 'large');
                      triggerSaveFeedback();
                    }}
                    className={`px-3 py-1.5 rounded-md transition-all ${
                      settings.fontSize === 'large' ? 'bg-indigo-600 text-white' : 'text-zinc-500 hover:text-zinc-300'
                    }`}
                  >
                    {t('settings_font_large', 'Large')} (A+)
                  </button>
                </div>
              </div>

              {/* Accessibility Toggle */}
              <div className="pt-4 border-t border-zinc-850 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Eye className="w-3.5 h-3.5 text-indigo-400" />
                    {t('settings_accessibility', 'Accessibility Mode')}
                  </h4>
                  <p className="text-[10px] text-zinc-500">{t('settings_accessibility_desc', 'Enable high contrast, screen reader attributes, and enhanced touch targets.')}</p>
                </div>
                <button
                  onClick={() => {
                    updateSetting('accessibilityMode', !settings.accessibilityMode);
                    triggerSaveFeedback();
                  }}
                  className={`w-10 h-5 rounded-full p-0.5 transition-colors cursor-pointer ${
                    settings.accessibilityMode ? 'bg-indigo-500' : 'bg-zinc-800'
                  }`}
                >
                  <div className={`w-4 h-4 bg-white rounded-full shadow-md transform transition-transform ${
                    settings.accessibilityMode ? 'translate-x-5' : 'translate-x-0'
                  }`} />
                </button>
              </div>

              {/* Region Selection */}
              <div className="pt-4 border-t border-zinc-850 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                    {t('settings_region', 'Region & Jurisdiction')}
                  </h4>
                  <p className="text-[10px] text-zinc-500">{t('settings_region_desc', 'Localizes regional calendars, fiscal currencies, and legislative precedents.')}</p>
                </div>
                <select
                  value={settings.regionSelection}
                  onChange={(e) => {
                    updateSetting('regionSelection', e.target.value);
                    triggerSaveFeedback();
                  }}
                  className="bg-zinc-950 border border-zinc-850 hover:border-zinc-800 rounded-lg py-1.5 px-3 text-xs focus:outline-none text-zinc-200 font-mono"
                >
                  <option value="IN">India (₹ INR)</option>
                  <option value="US">United States ($ USD)</option>
                  <option value="UK">United Kingdom (£ GBP)</option>
                  <option value="EU">European Union (€ EUR)</option>
                </select>
              </div>

            </div>
          )}

          {/* ================= SUB-TAB 2: AI & VOICE PREFERENCES ================= */}
          {activeSubTab === 'ai' && (
            <div className="space-y-6 animate-fade-in" id="settings-ai-panel">
              
              {/* Voice Assistant Toggle */}
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Volume2 className="w-3.5 h-3.5 text-indigo-400" />
                    {t('settings_voice', 'Voice Assistant ON/OFF')}
                  </h4>
                  <p className="text-[10px] text-zinc-500">{t('settings_voice_desc', 'Enable or disable audio readout and vocal suggestions.')}</p>
                </div>
                <button
                  onClick={() => {
                    updateSetting('voiceAssistant', !settings.voiceAssistant);
                    triggerSaveFeedback();
                  }}
                  className={`w-10 h-5 rounded-full p-0.5 transition-colors cursor-pointer ${
                    settings.voiceAssistant ? 'bg-indigo-500' : 'bg-zinc-800'
                  }`}
                >
                  <div className={`w-4 h-4 bg-white rounded-full shadow-md transform transition-transform ${
                    settings.voiceAssistant ? 'translate-x-5' : 'translate-x-0'
                  }`} />
                </button>
              </div>

              {/* AI Speech input recognition language */}
              <div className="pt-4 border-t border-zinc-850 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                    {t('settings_speech_lang', 'Speech Recognition Language')}
                  </h4>
                  <p className="text-[10px] text-zinc-500">{t('settings_speech_lang_desc', 'Preferred language for voice dictate inputs and speech translation.')}</p>
                </div>
                <select
                  value={settings.speechRecognitionLanguage}
                  onChange={(e) => {
                    updateSetting('speechRecognitionLanguage', e.target.value);
                    triggerSaveFeedback();
                  }}
                  className="bg-zinc-950 border border-zinc-850 hover:border-zinc-800 rounded-lg py-1.5 px-3 text-xs focus:outline-none text-zinc-200 font-mono"
                >
                  <option value="en-US">English (US)</option>
                  <option value="en-IN">English (India)</option>
                  <option value="ta-IN">Tamil (தமிழ் - இந்தியா)</option>
                  <option value="hi-IN">Hindi (हिन्दी - भारत)</option>
                  <option value="te-IN">Telugu (తెలుగు - भारत)</option>
                </select>
              </div>

              {/* Auto Translate Toggle */}
              <div className="pt-4 border-t border-zinc-850 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                    {t('settings_auto_translate', 'Auto-Translate Bills')}
                  </h4>
                  <p className="text-[10px] text-zinc-500">{t('settings_auto_translate_desc', 'Automatically translate newly loaded bills and debate briefs into your active language.')}</p>
                </div>
                <button
                  onClick={() => {
                    updateSetting('autoTranslate', !settings.autoTranslate);
                    triggerSaveFeedback();
                  }}
                  className={`w-10 h-5 rounded-full p-0.5 transition-colors cursor-pointer ${
                    settings.autoTranslate ? 'bg-indigo-500' : 'bg-zinc-800'
                  }`}
                >
                  <div className={`w-4 h-4 bg-white rounded-full shadow-md transform transition-transform ${
                    settings.autoTranslate ? 'translate-x-5' : 'translate-x-0'
                  }`} />
                </button>
              </div>

              {/* AI Voice Type Accents */}
              <div className="pt-4 border-t border-zinc-850 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                    {t('settings_ai_voice', 'AI Voice Language / Accent')}
                  </h4>
                  <p className="text-[10px] text-zinc-500">{t('settings_ai_voice_desc', 'Preferred synthetic voice agent for readout playback.')}</p>
                </div>
                <select
                  value={settings.aiVoiceLanguage}
                  onChange={(e) => {
                    updateSetting('aiVoiceLanguage', e.target.value);
                    triggerSaveFeedback();
                  }}
                  className="bg-zinc-950 border border-zinc-850 hover:border-zinc-800 rounded-lg py-1.5 px-3 text-xs focus:outline-none text-zinc-200 font-mono"
                >
                  <option value="en-US-Standard-A">English US Accent (Female)</option>
                  <option value="en-US-Neural-B">English US Accent (Male)</option>
                  <option value="en-GB-Standard-C">British Accent (Soprano)</option>
                  <option value="ta-IN-Wavenet-A">Tamil Indian Vocal Accents</option>
                  <option value="hi-IN-Wavenet-A">Hindi Indian Voice (Male)</option>
                </select>
              </div>

              {/* Preferred AI Engine Model */}
              <div className="pt-4 border-t border-zinc-850 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                    {t('settings_ai_model', 'Preferred AI Engine Model')}
                  </h4>
                  <p className="text-[10px] text-zinc-500">{t('settings_ai_model_desc', 'Toggle between ultra-fast or maximum-precision Gemini engines.')}</p>
                </div>
                <select
                  value={settings.preferredAiModel}
                  onChange={(e) => {
                    updateSetting('preferredAiModel', e.target.value);
                    triggerSaveFeedback();
                  }}
                  className="bg-zinc-950 border border-zinc-850 hover:border-zinc-800 rounded-lg py-1.5 px-3 text-xs focus:outline-none text-zinc-200 font-mono"
                >
                  <option value="gemini-2.5-flash">Gemini 2.5 Flash (Default Swift Audit)</option>
                  <option value="gemini-2.5-pro">Gemini 2.5 Pro (Deep Judicial Critique)</option>
                </select>
              </div>

            </div>
          )}

          {/* ================= SUB-TAB 3: NOTIFICATIONS & LAYOUT ================= */}
          {activeSubTab === 'notifications' && (
            <div className="space-y-6 animate-fade-in" id="settings-notifications-panel">
              
              {/* Push notifications */}
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Bell className="w-3.5 h-3.5 text-indigo-400" />
                    {t('settings_push', 'Enable Push Notifications')}
                  </h4>
                  <p className="text-[10px] text-zinc-500">{t('settings_push_desc', 'Receive real-time dockets, bill updates, and vote schedule alerts.')}</p>
                </div>
                <button
                  onClick={() => {
                    updateSetting('notifications', {
                      ...settings.notifications,
                      push: !settings.notifications.push
                    });
                    triggerSaveFeedback();
                  }}
                  className={`w-10 h-5 rounded-full p-0.5 transition-colors cursor-pointer ${
                    settings.notifications.push ? 'bg-indigo-500' : 'bg-zinc-800'
                  }`}
                >
                  <div className={`w-4 h-4 bg-white rounded-full shadow-md transform transition-transform ${
                    settings.notifications.push ? 'translate-x-5' : 'translate-x-0'
                  }`} />
                </button>
              </div>

              {/* Email Alerts */}
              <div className="pt-4 border-t border-zinc-850 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                    {t('settings_email_alerts', 'Email Briefing Delivery')}
                  </h4>
                  <p className="text-[10px] text-zinc-500">Receive summary briefs and vote alignments daily directly in your inbox.</p>
                </div>
                <button
                  onClick={() => {
                    updateSetting('notifications', {
                      ...settings.notifications,
                      email: !settings.notifications.email
                    });
                    triggerSaveFeedback();
                  }}
                  className={`w-10 h-5 rounded-full p-0.5 transition-colors cursor-pointer ${
                    settings.notifications.email ? 'bg-indigo-500' : 'bg-zinc-800'
                  }`}
                >
                  <div className={`w-4 h-4 bg-white rounded-full shadow-md transform transition-transform ${
                    settings.notifications.email ? 'translate-x-5' : 'translate-x-0'
                  }`} />
                </button>
              </div>

              {/* Summary Length default */}
              <div className="pt-4 border-t border-zinc-850 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                    {t('settings_summary_len', 'Default AI Summary Length')}
                  </h4>
                  <p className="text-[10px] text-zinc-500">{t('settings_summary_len_desc', 'Determines word counts and depth of initial bill analyzer summaries.')}</p>
                </div>
                <div className="flex bg-zinc-950 border border-zinc-850 p-1 rounded-lg">
                  {(['short', 'medium', 'long'] as const).map((len) => (
                    <button
                      key={len}
                      onClick={() => {
                        updateSetting('defaultSummaryLength', len);
                        triggerSaveFeedback();
                      }}
                      className={`px-3.5 py-1.5 rounded-md text-xs font-semibold capitalize transition-all ${
                        settings.defaultSummaryLength === len
                          ? 'bg-indigo-600 text-white'
                          : 'text-zinc-500 hover:text-zinc-300'
                      }`}
                    >
                      {t(`settings_summary_${len}`, len)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Layout options */}
              <div className="pt-4 border-t border-zinc-850 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Layout className="w-3.5 h-3.5 text-indigo-400" />
                    {t('settings_layout', 'Dashboard Layout')}
                  </h4>
                  <p className="text-[10px] text-zinc-500">{t('settings_layout_desc', 'Choose how panels and graphs are prioritized on the home screen.')}</p>
                </div>
                <div className="flex bg-zinc-950 border border-zinc-850 p-1 rounded-lg">
                  {(['default', 'grid', 'compact'] as const).map((lay) => (
                    <button
                      key={lay}
                      onClick={() => {
                        updateSetting('dashboardLayout', lay);
                        triggerSaveFeedback();
                      }}
                      className={`px-3.5 py-1.5 rounded-md text-xs font-semibold capitalize transition-all ${
                        settings.dashboardLayout === lay
                          ? 'bg-indigo-600 text-white'
                          : 'text-zinc-500 hover:text-zinc-300'
                      }`}
                    >
                      {t(`settings_layout_${lay}`, lay)}
                    </button>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* ================= SUB-TAB 4: PRIVACY & SECURITY ================= */}
          {activeSubTab === 'privacy' && (
            <div className="space-y-6 animate-fade-in" id="settings-privacy-panel">
              
              {/* Share diagnostics */}
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
                    {t('settings_privacy', 'Privacy Settings')}
                  </h4>
                  <p className="text-[10px] text-zinc-500">{t('settings_analytics', 'Share usage diagnostics and logs to improve Lexis.')}</p>
                </div>
                <button
                  onClick={() => {
                    updateSetting('privacySettings', {
                      ...settings.privacySettings,
                      shareAnalytics: !settings.privacySettings.shareAnalytics
                    });
                    triggerSaveFeedback();
                  }}
                  className={`w-10 h-5 rounded-full p-0.5 transition-colors cursor-pointer ${
                    settings.privacySettings.shareAnalytics ? 'bg-indigo-500' : 'bg-zinc-800'
                  }`}
                >
                  <div className={`w-4 h-4 bg-white rounded-full shadow-md transform transition-transform ${
                    settings.privacySettings.shareAnalytics ? 'translate-x-5' : 'translate-x-0'
                  }`} />
                </button>
              </div>

              {/* Encrypt Drafts */}
              <div className="pt-4 border-t border-zinc-850 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                    {t('settings_encrypt_local', 'Local Storage Cryptography')}
                  </h4>
                  <p className="text-[10px] text-zinc-500">{t('settings_encrypt', 'Encrypt legal drafting records in browser local storage.')}</p>
                </div>
                <button
                  onClick={() => {
                    updateSetting('privacySettings', {
                      ...settings.privacySettings,
                      encryptDrafts: !settings.privacySettings.encryptDrafts
                    });
                    triggerSaveFeedback();
                  }}
                  className={`w-10 h-5 rounded-full p-0.5 transition-colors cursor-pointer ${
                    settings.privacySettings.encryptDrafts ? 'bg-indigo-500' : 'bg-zinc-800'
                  }`}
                >
                  <div className={`w-4 h-4 bg-white rounded-full shadow-md transform transition-transform ${
                    settings.privacySettings.encryptDrafts ? 'translate-x-5' : 'translate-x-0'
                  }`} />
                </button>
              </div>

              {/* Download preference */}
              <div className="pt-4 border-t border-zinc-850 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Download className="w-3.5 h-3.5 text-indigo-400" />
                    {t('settings_downloads', 'Default Download Format')}
                  </h4>
                  <p className="text-[10px] text-zinc-500">{t('settings_downloads_desc', 'Preferred file extension when exporting bills, briefs, or legal drafts.')}</p>
                </div>
                <div className="flex bg-zinc-950 border border-zinc-850 p-1 rounded-lg uppercase font-mono text-[11px]">
                  {(['pdf', 'docx', 'json'] as const).map((fmt) => (
                    <button
                      key={fmt}
                      onClick={() => {
                        updateSetting('downloadPreferences', fmt);
                        triggerSaveFeedback();
                      }}
                      className={`px-3 py-1.5 rounded-md transition-all ${
                        settings.downloadPreferences === fmt ? 'bg-indigo-600 text-white' : 'text-zinc-500 hover:text-zinc-300'
                      }`}
                    >
                      {fmt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Change Password Form */}
              <form onSubmit={handlePasswordChange} className="pt-4 border-t border-zinc-850 space-y-3.5" id="settings-password-form">
                <div>
                  <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-indigo-400" />
                    {t('settings_auth', 'Account Security')}
                  </h4>
                  <p className="text-[10px] text-zinc-500">{t('settings_auth_desc', 'Manage your administrative session credentials and keys.')}</p>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] text-zinc-400 font-mono uppercase tracking-wider">{t('settings_new_pwd', 'New Password')}</label>
                    <input
                      type="password"
                      value={passwordForm.newPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                      placeholder="••••••••••••"
                      className="w-full bg-zinc-950 border border-zinc-850 focus:border-indigo-500 rounded-lg py-2 px-3 text-xs focus:outline-none text-zinc-100 placeholder-zinc-700"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-zinc-400 font-mono uppercase tracking-wider">{t('settings_confirm_pwd', 'Confirm New Password')}</label>
                    <input
                      type="password"
                      value={passwordForm.confirmPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                      placeholder="••••••••••••"
                      className="w-full bg-zinc-950 border border-zinc-850 focus:border-indigo-500 rounded-lg py-2 px-3 text-xs focus:outline-none text-zinc-100 placeholder-zinc-700"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4">
                  {passwordStatus.status !== 'idle' && (
                    <div className={`text-[10px] font-semibold ${
                      passwordStatus.status === 'success' ? 'text-emerald-400' :
                      passwordStatus.status === 'error' ? 'text-red-400' : 'text-zinc-500 animate-pulse'
                    }`}>
                      {passwordStatus.status === 'loading' ? 'Encrypting & updating credentials...' : passwordStatus.message}
                    </div>
                  )}
                  <button
                    type="submit"
                    disabled={passwordStatus.status === 'loading'}
                    className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 disabled:cursor-not-allowed text-xs font-semibold text-white rounded-lg transition-all active:scale-95 ml-auto cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    {t('settings_update_btn', 'Update Password')}
                  </button>
                </div>
              </form>

            </div>
          )}

        </div>
      </div>

      {/* Save Settings Overlay/Toast confirmation feedback */}
      {showToast && (
        <div className="fixed bottom-6 right-6 z-[120] bg-emerald-950/95 border border-emerald-500/40 p-4 rounded-xl shadow-2xl backdrop-blur-md max-w-sm flex items-center gap-3 animate-slide-up" id="settings-save-toast">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <div className="text-xs">
            <h4 className="font-bold text-emerald-300">Workstation Synchronized</h4>
            <p className="text-emerald-200/80 text-[10px] mt-0.5">{t('settings_success_toast', 'Settings successfully saved to local storage and synchronized.')}</p>
          </div>
        </div>
      )}
    </div>
  );
}
