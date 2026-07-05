import { GoogleGenAI } from '@google/genai';

// Predefined translation dictionary templates
export const BASE_TRANSLATIONS: Record<string, Record<string, string>> = {
  en: {
    "app_title": "Lexis AI",
    "app_subtitle": "AI Parliamentary Assistant",
    "nav_dashboard": "Dashboard",
    "nav_summarization": "Bill Summarization",
    "nav_debate": "Debate Preparation",
    "nav_drafting": "Legal Drafting",
    "nav_grievance": "Grievance Classifier",
    "nav_admin": "Admin Portal",
    "nav_settings": "App Settings",
    "current_session": "Current Session",
    "compare_bills": "Compare Bills",
    "reset_workspace": "Reset Workspace",
    "secure_logout": "Secure Logout",
    "search_placeholder": "Ask about docket, laws...",
    "assistant_compiling": "Assistant Compiling...",
    "sidebar_legislative_tools": "Legislative Tools",
    "sidebar_constituency": "Constituency",
    "sidebar_control_tower": "Control Tower",
    
    "settings_title": "App Settings",
    "settings_subtitle": "Configure and customize your Lexis parliamentary workstation, system preferences, and security permissions.",
    "settings_tab_general": "General Preference",
    "settings_tab_ai": "AI & Voice Preferences",
    "settings_tab_notifications": "Notifications & Layout",
    "settings_tab_security": "Privacy & Security",
    
    "settings_language": "Language Selection",
    "settings_language_desc": "Set the primary interface language for Lexis. Lazy loads translation bundles.",
    "settings_theme": "Visual Theme",
    "settings_theme_desc": "Switch between Light and Dark interface modes.",
    "settings_theme_light": "Light Mode",
    "settings_theme_dark": "Dark Mode",
    
    "settings_voice": "Voice Assistant ON/OFF",
    "settings_voice_desc": "Enable or disable audio readout and vocal suggestions.",
    "settings_speech_lang": "Speech Recognition Language",
    "settings_speech_lang_desc": "Preferred language for voice dictate inputs and speech translation.",
    "settings_font_size": "Font Size",
    "settings_font_size_desc": "Scale typography for comfortable reading of dense legislative text.",
    "settings_font_small": "Small",
    "settings_font_medium": "Medium",
    "settings_font_large": "Large",
    "settings_accessibility": "Accessibility Mode",
    "settings_accessibility_desc": "Enable high contrast, screen reader attributes, and enhanced touch targets.",
    
    "settings_privacy": "Privacy Settings",
    "settings_analytics": "Share usage diagnostics and logs to improve Lexis.",
    "settings_encrypt": "Encrypt legal drafting records in browser local storage.",
    "settings_downloads": "Default Download Format",
    "settings_downloads_desc": "Preferred file extension when exporting bills, briefs, or legal drafts.",
    "settings_summary_len": "Default AI Summary Length",
    "settings_summary_len_desc": "Determines word counts and depth of initial bill analyzer summaries.",
    "settings_summary_short": "Short",
    "settings_summary_medium": "Medium",
    "settings_summary_long": "Long",
    
    "settings_layout": "Dashboard Layout",
    "settings_layout_desc": "Choose how panels and graphs are prioritized on the home screen.",
    "settings_layout_default": "Standard",
    "settings_layout_grid": "Bento Grid",
    "settings_layout_compact": "Compact Stats",
    "settings_region": "Region & Jurisdiction",
    "settings_region_desc": "Localizes regional calendars, fiscal currencies, and legislative precedents.",
    "settings_auto_translate": "Auto-Translate Bills",
    "settings_auto_translate_desc": "Automatically translate newly loaded bills and debate briefs into your active language.",
    
    "settings_ai_voice": "AI Voice Language / Accent",
    "settings_ai_voice_desc": "Preferred synthetic voice agent for readout playback.",
    "settings_ai_model": "Preferred AI Engine Model",
    "settings_ai_model_desc": "Toggle between ultra-fast or maximum-precision Gemini engines.",
    "settings_push": "Enable Push Notifications",
    "settings_push_desc": "Receive real-time dockets, bill updates, and vote schedule alerts.",
    
    "settings_auth": "Account Security",
    "settings_auth_desc": "Manage your administrative session credentials and keys.",
    "settings_change_pwd": "Change Password",
    "settings_new_pwd": "New Password",
    "settings_confirm_pwd": "Confirm New Password",
    "settings_update_btn": "Update Password",
    "settings_success_toast": "Settings successfully saved to local storage and synchronized.",
    "settings_reset_btn": "Restore System Defaults",
    
    "translate_bill_btn": "Translate Bill Analysis",
    "translating_loader": "AI Translating Content...",
    "active_selected_docket": "Active Selected Docket",
    "primary_sponsor": "Primary Sponsor",
    "fiscal_impact": "Fiscal Impact",
    "legal_risk": "Legal Risk",
    "audit_score": "Audit Score",
    "executive_summary": "Executive Summary",
    "key_provisions": "Key Provisions",
    "sentiment_trend": "Sentiment Trend Analysis"
  },
  ta: {
    "app_title": "லெக்சிஸ் AI",
    "app_subtitle": "AI நாடாளுமன்ற உதவியாளர்",
    "nav_dashboard": "டாஷ்போர்டு",
    "nav_summarization": "மசோதா சுருக்கம்",
    "nav_debate": "விவாத தயாரிப்பு",
    "nav_drafting": "சட்ட வரைவு",
    "nav_grievance": "குறை தீர்க்கும் வகைப்படுத்தி",
    "nav_admin": "நிர்வாக போர்டல்",
    "nav_settings": "பயன்பாட்டு அமைப்புகள்",
    "current_session": "நடப்பு அமர்வு",
    "compare_bills": "மசோதாக்களை ஒப்பிடுக",
    "reset_workspace": "பணிமண்டலத்தை மீட்டமை",
    "secure_logout": "பாதுகாப்பான வெளியேற்றம்",
    "search_placeholder": "மசோதாக்கள், சட்டங்கள் பற்றி கேட்கவும்...",
    "assistant_compiling": "உதவியாளர் தொகுக்கிறார்...",
    "sidebar_legislative_tools": "சட்டமன்ற கருவிகள்",
    "sidebar_constituency": "தொகுதி",
    "sidebar_control_tower": "கட்டுப்பாட்டு கோபுரம்",
    "settings_title": "பயன்பாட்டு அமைப்புகள்",
    "settings_subtitle": "உங்கள் லெக்சிஸ் நாடாளுமன்ற பணிநிலையம், கணினி விருப்பத்தேர்வுகள் மற்றும் பாதுகாப்பு அனுமதிகளை உள்ளமைக்கவும்.",
    "settings_tab_general": "பொது விருப்பத்தேர்வு",
    "settings_tab_ai": "AI & குரல் விருப்பங்கள்",
    "settings_tab_notifications": "அறிவிப்புகள் & தளவமைப்பு",
    "settings_tab_security": "தனியுரிமை & பாதுகாப்பு",
    "settings_language": "மொழி தேர்வு",
    "settings_language_desc": "லெக்சிஸின் முதன்மை இடைமுக மொழியை அமைக்கவும். மொழிபெயர்ப்புகளை ஏதேனும் தேவையின் போது ஏற்றும்.",
    "settings_theme": "காட்சி தீம்",
    "settings_theme_desc": "ஒளி மற்றும் இருண்ட பயன்முறைகளுக்கு இடையே மாறவும்.",
    "settings_theme_light": "ஒளி பயன்முறை",
    "settings_theme_dark": "இருண்ட பயன்முறை",
    "settings_voice": "குரல் உதவியாளர் ஆன்/ஆஃப்",
    "settings_voice_desc": "ஆடியோ வாசிப்பு மற்றும் குரல் பரிந்துரைகளை இயக்கவும் அல்லது முடக்கவும்.",
    "settings_speech_lang": "பேச்சு அங்கீகார மொழி",
    "settings_speech_lang_desc": "குரல் வழி உள்ளீடுகள் மற்றும் பேச்சு மொழிபெயர்ப்பிற்கான விருப்பமான மொழி.",
    "settings_font_size": "எழுத்து அளவு",
    "settings_font_size_desc": "சட்ட நூல்களை எளிதாகப் படிக்க எழுத்துக்களை அளவிடவும்.",
    "settings_font_small": "சிறிய",
    "settings_font_medium": "நடுத்தர",
    "settings_font_large": "பெரிய",
    "settings_accessibility": "அணுகல் பயன்முறை",
    "settings_accessibility_desc": "உயர் மாறுபாடு மற்றும் மேம்பட்ட தொடு இலக்குகளை இயக்கவும்.",
    "settings_privacy": "தனியுரிமை அமைப்புகள்",
    "settings_analytics": "லெக்சிஸை மேம்படுத்த பயன்பாட்டு விவரங்களை பகிரவும்.",
    "settings_encrypt": "சட்ட வரைவு பதிவுகளை உலாவி சேமிப்பகத்தில் குறியாக்கம் செய்யவும்.",
    "settings_downloads": "இயல்புநிலை பதிவிறக்க வடிவம்",
    "settings_downloads_desc": "மசோதாக்கள் அல்லது சட்ட வரைவுகளை ஏற்றுமதி செய்யும் போது விருப்பமான கோப்பு வடிவம்.",
    "settings_summary_len": "இயல்புநிலை AI சுருக்க நீளம்",
    "settings_summary_len_desc": "மசோதா பகுப்பாய்வியின் ஆரம்ப சுருக்கங்களின் நீளத்தை தீர்மானிக்கிறது.",
    "settings_summary_short": "குறுகிய",
    "settings_summary_medium": "நடுத்தர",
    "settings_summary_long": "நீண்ட",
    "settings_layout": "டாஷ்போர்டு தளவமைப்பு",
    "settings_layout_desc": "முதன்மைத் திரையில் பேனல்கள் எவ்வாறு முன்னுரிமை அளிக்கப்படுகின்றன என்பதைத் தேர்வுசெய்யவும்.",
    "settings_layout_default": "தரநிலை",
    "settings_layout_grid": "பெண்டோ கட்டம்",
    "settings_layout_compact": "கச்சிதமான புள்ளிவிவரங்கள்",
    "settings_region": "பிராந்தியம் & அதிகார வரம்பு",
    "settings_region_desc": "பிராந்திய காலெண்டர்கள், நாணயங்கள் மற்றும் சட்ட முன்னுதாரணங்களை மாற்றியமைக்கிறது.",
    "settings_auto_translate": "மசோதாக்களை தானாக மொழிபெயர்க்கவும்",
    "settings_auto_translate_desc": "புதிதாக ஏற்றப்பட்ட மசோதாக்கள் மற்றும் விவாத குறிப்புகளை உங்கள் செயலில் உள்ள மொழியில் தானாகவே மொழிபெயர்க்கவும்.",
    "settings_ai_voice": "AI குரல் மொழி / உச்சரிப்பு",
    "settings_ai_voice_desc": "ஆடியோ வாசிப்பிற்கான விருப்பமான செயற்கை குரல் முகவர்.",
    "settings_ai_model": "விருப்பமான AI இயந்திர மாதிரி",
    "settings_ai_model_desc": "வேகமான அல்லது அதிக துல்லியமான ஜெமினி என்ஜின்களுக்கு இடையே மாறவும்.",
    "settings_push": "புஷ் அறிவிப்புகளை இயக்கு",
    "settings_push_desc": "நிகழ்நேர மசோதா புதுப்பிப்புகள் மற்றும் வாக்கு அட்டவணை விழிப்பூட்டல்களைப் பெறவும்.",
    "settings_auth": "கணக்கு பாதுகாப்பு",
    "settings_auth_desc": "உங்கள் நிர்வாக அமர்வு சான்றுகள் மற்றும் விசைகளை நிர்வகிக்கவும்.",
    "settings_change_pwd": "கடவுச்சொல்லை மாற்று",
    "settings_new_pwd": "புதிய கடவுச்சொல்",
    "settings_confirm_pwd": "புதிய கடவுச்சொல்லை உறுதிப்படுத்துக",
    "settings_update_btn": "கடவுச்சொல்லைப் புதுப்பி",
    "settings_success_toast": "அமைப்புகள் வெற்றிகரமாக சேமிக்கப்பட்டு ஒத்திசைக்கப்பட்டன.",
    "settings_reset_btn": "அமைப்புகளை மீட்டமை",
    "translate_bill_btn": "மசோதா பகுப்பாய்வை மொழிபெயர்க்கவும்",
    "translating_loader": "AI உள்ளடக்கத்தை மொழிபெயர்க்கிறது...",
    "active_selected_docket": "செயலில் உள்ள தேர்ந்தெடுக்கப்பட்ட மசோதா",
    "primary_sponsor": "முதன்மை ஆதரவாளர்",
    "fiscal_impact": "நிதி தாக்கம்",
    "legal_risk": "சட்ட ஆபத்து",
    "audit_score": "தணிக்கை மதிப்பெண்",
    "executive_summary": "நிர்வாக சுருக்கம்",
    "key_provisions": "முக்கிய விதிகள்",
    "sentiment_trend": "மனநிலை போக்கு பகுப்பாய்வு"
  },
  hi: {
    "app_title": "लेक्सिस AI",
    "app_subtitle": "AI संसदीय सहायक",
    "nav_dashboard": "डैशबोर्ड",
    "nav_summarization": "विधेयक सारांश",
    "nav_debate": "वाद-विवाद तैयारी",
    "nav_drafting": "कानूनी प्रारूपण",
    "nav_grievance": "शिकायत वर्गीकरण",
    "nav_admin": "व्यवस्थापक पोर्टल",
    "nav_settings": "ऐप सेटिंग्स",
    "current_session": "वर्तमान सत्र",
    "compare_bills": "विधेयकों की तुलना करें",
    "reset_workspace": "वर्कस्पेस रीसेट करें",
    "secure_logout": "सुरक्षित लॉगआउट",
    "search_placeholder": "विधेयकों, कानूनों के बारे में पूछें...",
    "assistant_compiling": "सहायक संकलन कर रहा है...",
    "sidebar_legislative_tools": "विधायी उपकरण",
    "sidebar_constituency": "निर्वाचन क्षेत्र",
    "sidebar_control_tower": "कंट्रोल टॉवर",
    "settings_title": "ऐप सेटिंग्स",
    "settings_subtitle": "अपने लेक्सिस संसदीय वर्कस्टेशन, सिस्टम प्राथमिकताओं और सुरक्षा अनुमतियों को कॉन्फ़िगर करें।",
    "settings_tab_general": "सामान्य प्राथमिकता",
    "settings_tab_ai": "AI और आवाज प्राथमिकताएं",
    "settings_tab_notifications": "सूचनाएं और लेआउट",
    "settings_tab_security": "गोपनीयता और सुरक्षा",
    "settings_language": "भाषा चयन",
    "settings_language_desc": "लेक्सिस के लिए प्राथमिक इंटरफ़ेस भाषा सेट करें। अनुवाद बंडल मांग पर लोड होते हैं।",
    "settings_theme": "दृश्य थीम",
    "settings_theme_desc": "लाइट और डार्क इंटरफ़ेस मोड के बीच स्विच करें।",
    "settings_theme_light": "लाइट मोड",
    "settings_theme_dark": "डार्क मोड",
    "settings_voice": "वॉयस असिस्टेंट ऑन/ऑफ",
    "settings_voice_desc": "ऑडियो रीडआउट और वोकल सुझावों को सक्षम या अक्षम करें।",
    "settings_speech_lang": "भाषण पहचान भाषा",
    "settings_speech_lang_desc": "वॉयस डिक्टेट इनपुट और स्पीच ट्रांसलेशन के लिए पसंदीदा भाषा।",
    "settings_font_size": "फ़ॉन्ट आकार",
    "settings_font_size_desc": "सघन विधायी पाठ को आराम से पढ़ने के लिए टाइपोग्राफी को स्केल करें।",
    "settings_font_small": "छोटा",
    "settings_font_medium": "मध्यम",
    "settings_font_large": "बड़ा",
    "settings_accessibility": "एक्सेसिबिलिटी मोड",
    "settings_accessibility_desc": "उच्च कंट्रास्ट, स्क्रीन रीडर विशेषताएँ और उन्नत स्पर्श लक्ष्य सक्षम करें।",
    "settings_privacy": "गोपनीयता सेटिंग्स",
    "settings_analytics": "लेक्सिस को बेहतर बनाने के लिए उपयोग निदान और लॉग साझा करें।",
    "settings_encrypt": "ब्राउज़र लोकल स्टोरेज में कानूनी ड्राफ्टिंग रिकॉर्ड एन्क्रिप्ट करें।",
    "settings_downloads": "डिफ़ॉल्ट डाउनलोड प्रारूप",
    "settings_downloads_desc": "विधेयकों, ब्रीफ या कानूनी ड्राफ्ट निर्यात करते समय पसंदीदा फ़ाइल प्रारूप।",
    "settings_summary_len": "डिफ़ॉल्ट AI सारांश लंबाई",
    "settings_summary_len_desc": "विधेयक विश्लेषक के शुरुआती सारांशों की लंबाई निर्धारित करता है।",
    "settings_summary_short": "छोटा",
    "settings_summary_medium": "मध्यम",
    "settings_summary_long": "लंबा",
    "settings_layout": "डैशबोर्ड लेआउट",
    "settings_layout_desc": "चुनें कि होम स्क्रीन पर पैनलों और ग्राफ़ को कैसे प्राथमिकता दी जाए।",
    "settings_layout_default": "मानक",
    "settings_layout_grid": "बेंटो ग्रिड",
    "settings_layout_compact": "कॉम्पैक्ट आंकड़े",
    "settings_region": "क्षेत्र और अधिकार क्षेत्र",
    "settings_region_desc": "क्षेत्रीय कैलेंडर, राजकोषीय मुद्राओं और विधायी मिसालों को स्थानीयकृत करता है।",
    "settings_auto_translate": "विधेयकों का स्वतः अनुवाद",
    "settings_auto_translate_desc": "नव लोड किए गए विधेयकों और विवाद पत्रों का आपकी सक्रिय भाषा में स्वतः अनुवाद करें।",
    "settings_ai_voice": "AI वॉयस एक्सेंट",
    "settings_ai_voice_desc": "रीडआउट प्लेबैक के लिए पसंदीदा कृत्रिम वॉयस एजेंट।",
    "settings_ai_model": "पसंदीदा AI इंजन मॉडल",
    "settings_ai_model_desc": "अल्ट्रा-फास्ट या अधिकतम-सटीक जेमिनी इंजन के बीच टॉगल करें।",
    "settings_push": "पुश नोटिफिकेशन सक्षम करें",
    "settings_push_desc": "वास्तविक समय में विधेयक अपडेट और मतदान कार्यक्रम अलर्ट प्राप्त करें।",
    "settings_auth": "खाता सुरक्षा",
    "settings_auth_desc": "अपने प्रशासनिक सत्र क्रेडेंशियल और कुंजियों को प्रबंधित करें।",
    "settings_change_pwd": "पासवर्ड बदलें",
    "settings_new_pwd": "नया पासवर्ड",
    "settings_confirm_pwd": "नए पासवर्ड की पुष्टि करें",
    "settings_update_btn": "पासवर्ड अपडेट करें",
    "settings_success_toast": "सेटिंग्स सफलतापूर्वक स्थानीय स्टोरेज में सहेज ली गईं।",
    "settings_reset_btn": "सिस्टम डिफ़ॉल्ट पुनर्स्थापित करें",
    "translate_bill_btn": "विधेयक विश्लेषण का अनुवाद करें",
    "translating_loader": "AI सामग्री का अनुवाद कर रहा है...",
    "active_selected_docket": "सक्रिय चयनित विधेयक",
    "primary_sponsor": "प्राथमिक प्रायोजक",
    "fiscal_impact": "राजकोषीय प्रभाव",
    "legal_risk": "कानूनी जोखिम",
    "audit_score": "ऑडिट स्कोर",
    "executive_summary": "कार्यकारी सारांश",
    "key_provisions": "प्रमुख प्रावधान",
    "sentiment_trend": "प्रवृत्ति विश्लेषण"
  }
};

// Map ISO language codes to full names for Gemini prompts
export const LANGUAGE_NAMES: Record<string, string> = {
  en: "English",
  ta: "Tamil",
  hi: "Hindi",
  te: "Telugu",
  kn: "Kannada",
  ml: "Malayalam",
  bn: "Bengali",
  mr: "Marathi",
  gu: "Gujarati",
  pa: "Punjabi"
};

// In-memory dynamic translation cache to protect from daily rate limits and serve instant results
const dynamicTranslationsCache: Record<string, Record<string, string>> = {};

/**
 * Fetches or dynamically generates the translation dictionary for the target language code.
 */
export async function getTranslationsForLanguage(lng: string, aiClient: GoogleGenAI | null): Promise<Record<string, string>> {
  // 1. Check if we have pre-defined values
  if (BASE_TRANSLATIONS[lng]) {
    return BASE_TRANSLATIONS[lng];
  }

  // 2. Check if we already dynamically generated and cached it
  if (dynamicTranslationsCache[lng]) {
    return dynamicTranslationsCache[lng];
  }

  // 3. Fallback: If we have an AI client, dynamically translate the English dictionary to the target language
  if (aiClient) {
    try {
      const targetLanguageName = LANGUAGE_NAMES[lng] || lng;
      console.log(`[AI Translation] Lazy-translating vocabulary from English to ${targetLanguageName} (${lng})...`);
      
      const englishTemplateString = JSON.stringify(BASE_TRANSLATIONS.en, null, 2);
      const prompt = `You are a professional legislative translator. Translate the following JSON dictionary values from English into ${targetLanguageName}. Keep the JSON keys exactly the same. Only translate the string values. Do not wrap the output in markdown. Return raw JSON string.

English Template:
${englishTemplateString}`;

      const response = await aiClient.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json'
        }
      });

      const translatedDict = JSON.parse(response.text || '{}');
      
      // Basic safeguard validation
      if (translatedDict && Object.keys(translatedDict).length > 0) {
        // Cache the newly translated dictionary
        dynamicTranslationsCache[lng] = translatedDict;
        return translatedDict;
      }
    } catch (err) {
      console.error(`[AI Translation Failed] Could not generate dynamic i18n file for ${lng}:`, err);
    }
  }

  // 4. Ultimate fallback: Return English
  return BASE_TRANSLATIONS.en;
}
