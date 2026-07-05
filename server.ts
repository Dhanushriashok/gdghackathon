import express from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { getTranslationsForLanguage, LANGUAGE_NAMES } from './server_translations.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  app.use(express.json());

  // Safe lazy-loader for GoogleGenAI
  const getGeminiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      throw new Error('GEMINI_API_KEY is not configured. Please set your API key in the Secrets panel in AI Studio.');
    }
    return new GoogleGenAI({ apiKey });
  };

  // Safe-guard API call that reports missing keys gracefully
  const handleApiError = (res: express.Response, error: any) => {
    console.error('API Error:', error);
    const msg = error.message || '';
    if (msg.includes('GEMINI_API_KEY') || msg.includes('not configured')) {
      return res.status(401).json({
        error: 'GEMINI_API_KEY_MISSING',
        message: 'GEMINI_API_KEY is missing or invalid. Please configure your Gemini API key in the AI Studio Secrets panel.'
      });
    }
    res.status(500).json({ error: 'INTERNAL_ERROR', message: msg || 'An error occurred during processing.' });
  };

  // API Endpoints

  // 1. Context-Aware General Research Chat
  app.post('/api/chat', async (req, res) => {
    try {
      const { messages, context, language } = req.body;
      const ai = getGeminiClient();
      const targetLangName = LANGUAGE_NAMES[language] || language || 'English';

      const systemInstruction = `You are Lexis AI, a prestigious, highly sophisticated AI Parliamentary Assistant. 
Your goal is to provide accurate, objective, and professional legislative intelligence, research, and analysis.
Current context of active analysis is: ${JSON.stringify(context || {})}
Provide extremely structured, articulate, and legally sound responses to the user's queries. Match the high-class aesthetic of a legislative chambers advisor. Ensure your tone remains professional, clean, and helpful.

CRITICAL: You MUST chat and reply ENTIRELY in ${targetLangName}. Do not translate technical identifiers like docket IDs (e.g. "HB-402") or statutory references unless requested. All conversational responses and explanations must be in ${targetLangName}.`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: messages.map((m: any) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }]
        })),
        config: {
          systemInstruction
        }
      });

      res.json({ content: response.text || '' });
    } catch (error: any) {
      handleApiError(res, error);
    }
  });

  // 2. Legislative Bill Analyzer & Auditor
  app.post('/api/analyze-bill', async (req, res) => {
    try {
      const { title, content, language } = req.body;
      const ai = getGeminiClient();
      const targetLangName = LANGUAGE_NAMES[language] || language || 'English';

      const prompt = `Analyze the following legislative bill and produce a structured analysis.
Bill Title: ${title}
Bill Content: ${content}

CRITICAL: You MUST generate all text fields in the output JSON (including "title", "sponsor", "fiscalImpact", "executiveSummary", "section", "keyProvisions.title", and "keyProvisions.description") ENTIRELY in ${targetLangName}.

Return a JSON object matching this exact schema (no markdown wrapper, return raw JSON string):
{
  "title": "Short descriptive title of the bill",
  "sponsor": "Sponsor of the bill",
  "fiscalImpact": "Estimated budget impact (e.g., +$12.4B or -$450M)",
  "legalRisk": "HIGH" | "MODERATE" | "LOW",
  "auditScore": 92, // integer 1-100 indicating drafting quality
  "executiveSummary": "A concise paragraph summary of the key objectives and impacts.",
  "keyProvisions": [
    { "section": "e.g., Section 4.2", "title": "e.g., Easement Compensation", "description": "Short explanation of conflict or primary purpose" }
  ],
  "sentimentTrend": [
    { "day": "Mon", "support": 45, "oppose": 35, "neutral": 20 },
    { "day": "Tue", "support": 50, "oppose": 32, "neutral": 18 },
    { "day": "Wed", "support": 48, "oppose": 35, "neutral": 17 },
    { "day": "Thu", "support": 58, "oppose": 28, "neutral": 14 },
    { "day": "Fri", "support": 64, "oppose": 22, "neutral": 14 },
    { "day": "Sat", "support": 60, "oppose": 25, "neutral": 15 },
    { "day": "Sun", "support": 65, "oppose": 20, "neutral": 15 }
  ]
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json'
        }
      });

      res.json(JSON.parse(response.text || '{}'));
    } catch (error: any) {
      handleApiError(res, error);
    }
  });

  // 3. Debate Briefing Generator
  app.post('/api/prep-debate', async (req, res) => {
    try {
      const { title, context, stance, language } = req.body;
      const ai = getGeminiClient();
      const targetLangName = LANGUAGE_NAMES[language] || language || 'English';

      const prompt = `Prepare a debate brief for the bill or legislative topic: "${title}".
Context details: ${context}
User's desired debate stance: ${stance} (SUPPORT, OPPOSE, or NEUTRAL)

CRITICAL: You MUST generate all text fields in the output JSON (including "keyArguments", "opposingClaim", "rebuttal", and "speakingNotes") ENTIRELY in ${targetLangName}.

Return a JSON object with this exact schema (no markdown wrapper, return raw JSON string):
{
  "keyArguments": ["Direct point 1 with reasoning", "Direct point 2 with reasoning", "Direct point 3 with reasoning"],
  "counterArguments": [
    { "opposingClaim": "Common critique or concern from the other side", "rebuttal": "Polished, persuasive response to defuse this concern" }
  ],
  "speakingNotes": ["Concise, catchy phrase for opening", "Statistical or emotional anchor point", "Strong closing call to action"]
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json'
        }
      });

      res.json(JSON.parse(response.text || '{}'));
    } catch (error: any) {
      handleApiError(res, error);
    }
  });

  // 4. Legal Language Drafter & Simplifier
  app.post('/api/draft-legal', async (req, res) => {
    try {
      const { title, instructions, existingDraft, language } = req.body;
      const ai = getGeminiClient();
      const targetLangName = LANGUAGE_NAMES[language] || language || 'English';

      const prompt = `Assist with legal drafting and language audit.
Topic or Bill: ${title}
Drafting / Modification Instructions: ${instructions}
Existing Draft (if any): ${existingDraft || 'None'}

CRITICAL: You MUST generate all text fields in the output JSON (including "draftedText", "plainEnglishExplanation", and "auditComments") ENTIRELY in ${targetLangName}.

Return a JSON object with this exact schema (no markdown wrapper, return raw JSON string):
{
  "draftedText": "The drafted legal section in proper, formal legislative language with section numbers and formal formatting",
  "plainEnglishExplanation": "An explanation of this draft in clear, simple language suitable for a constituent newsletter or town hall",
  "auditComments": ["Drafting audit note 1 (e.g. compliance, potential loophole, clarity score)", "Drafting audit note 2"]
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json'
        }
      });

      res.json(JSON.parse(response.text || '{}'));
    } catch (error: any) {
      handleApiError(res, error);
    }
  });

  // 5. Constituency Grievance Classifier
  app.post('/api/classify-grievance', async (req, res) => {
    try {
      const { grievanceText, language } = req.body;
      const ai = getGeminiClient();
      const targetLangName = LANGUAGE_NAMES[language] || language || 'English';

      const prompt = `Classify the following citizen grievance or community complaint, extract major issues, and draft an official reply.
Grievance Text: ${grievanceText}

CRITICAL: You MUST generate all text fields in the output JSON (including "category", "keyIssues", and "draftResponse") ENTIRELY in ${targetLangName}.

Return a JSON object with this exact schema (no markdown wrapper, return raw JSON string):
{
  "category": "Department/Category (e.g., Public Works & Infrastructure, Environmental Protection, Healthcare & Well-being, Education, Revenue & Taxation)",
  "sentiment": "FRUSTRATED" | "CONCERNED" | "INQUIRING" | "POSITIVE",
  "urgency": "HIGH" | "MEDIUM" | "LOW",
  "keyIssues": ["Extracted core concern 1", "Extracted core concern 2"],
  "draftResponse": "A highly polished, diplomatic, and compassionate official letter to the constituent from the office of Hon. S. Sterling, outlining clear steps for resolution."
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json'
        }
      });

      res.json(JSON.parse(response.text || '{}'));
    } catch (error: any) {
      handleApiError(res, error);
    }
  });

  // 6. i18n Lazy-loaded Translation Bundle Endpoint
  app.get('/api/translations/:lng', async (req, res) => {
    try {
      const { lng } = req.params;
      let ai: GoogleGenAI | null = null;
      try {
        ai = getGeminiClient();
      } catch (e) {
        // Fallback to static dictionaries if API key is not yet set
      }
      const dict = await getTranslationsForLanguage(lng, ai);
      res.json(dict);
    } catch (error: any) {
      console.error('Failed to load translations:', error);
      res.status(500).json({ error: 'FAILED_TO_LOAD_TRANSLATIONS' });
    }
  });

  // 7. AI-Powered On-Demand Text Block Translation
  app.post('/api/translate', async (req, res) => {
    try {
      const { text, targetLanguage } = req.body;
      if (!text) {
        return res.status(400).json({ error: 'MISSING_TEXT', message: 'Text to translate is required.' });
      }
      const ai = getGeminiClient();
      const targetLangName = LANGUAGE_NAMES[targetLanguage] || targetLanguage || 'English';

      const prompt = `You are a premium AI translator specializing in legislative, executive, and public administration vocabulary.
Translate the following text precisely into ${targetLangName}.
Preserve numbers, dates, monetary symbols, proper legislative structures, and any markdown formatting intact.
Return ONLY the translated content without any conversational chat wrappers, comments, or intro/outro sentences.

Text to translate:
${text}`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
      });

      res.json({ translatedText: response.text || '' });
    } catch (error: any) {
      handleApiError(res, error);
    }
  });

  // Serve static assets in production, otherwise spin up Vite server middleware
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) return next();
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  }

  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
  });
}

startServer();
