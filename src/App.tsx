import React, { useState, useEffect, useRef } from 'react';
import {
  Brain,
  LayoutDashboard,
  FileText,
  Mic,
  PenTool,
  HelpCircle,
  Send,
  RefreshCw,
  TrendingUp,
  User,
  Plus,
  ChevronRight,
  AlertTriangle,
  CheckCircle,
  Check,
  Loader2,
  ShieldAlert,
  DollarSign,
  Award,
  FileWarning,
  MessageSquare,
  Sparkles,
  Info,
  Scale,
  LogOut,
  Clock,
  Shield,
  Server,
  Settings,
  X
} from 'lucide-react';
import CompareBillsModal from './components/CompareBillsModal';
import AuthScreen from './components/AuthScreen';
import { auth, db } from './lib/firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { useTranslation } from 'react-i18next';
import { useSettings } from './context/SettingsContext';
import SettingsPanel from './components/SettingsPanel';

// Define structures matching backend API responses
interface KeyProvision {
  section: string;
  title: string;
  description: string;
}

interface DaySentiment {
  day: string;
  support: number;
  oppose: number;
  neutral: number;
}

interface BillAnalysis {
  title: string;
  sponsor: string;
  fiscalImpact: string;
  legalRisk: string;
  auditScore: number;
  executiveSummary: string;
  keyProvisions: KeyProvision[];
  sentimentTrend: DaySentiment[];
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
}

// 3 High-Fidelity Pre-loaded Bills for Immediate Use
const PRELOADED_BILLS = [
  {
    id: 'hb-402',
    title: 'HB-402: Infrastructure & Renewable Growth Act',
    sponsor: 'Comm. Environment',
    content: `A legislative proposal to establish decentralized renewable energy microgrids across public lands and provide fiscal tax credits of up to 15% for local businesses transitioning to wind or solar structures.
Section 4.2: The state shall retain access easements to privately-owned transition lands with standardized, non-negotiable compensation of $500 per acre.
Section 12: Creating Green Credits for local businesses who install qualifying solar panel structures of at least 50kW capacity with simplified administrative review boards.`,
    analysis: {
      title: 'HB-402: Infrastructure & Renewable Growth',
      sponsor: 'Comm. Environment',
      fiscalImpact: '+$12.4B',
      legalRisk: 'MODERATE',
      auditScore: 92,
      executiveSummary: 'The bill proposes a shift toward decentralized energy grids. Section 4.2 contains potential conflicts with existing private land ownership laws (Act 1994). Recommend drafting amendments to clarify easement compensation.',
      keyProvisions: [
        {
          section: 'Section 4.2',
          title: 'Easement Compensation Guidelines',
          description: 'Standardizes property access fees but conflicts with existing judicial precedents on fair-market land valuation under Act 1994.'
        },
        {
          section: 'Section 12.0',
          title: 'Green Credit Initiative',
          description: 'Creates generous local tax offsets for businesses adopting solar structures, highly supported by chamber panels.'
        }
      ],
      sentimentTrend: [
        { day: 'Mon', support: 45, oppose: 35, neutral: 20 },
        { day: 'Tue', support: 50, oppose: 32, neutral: 18 },
        { day: 'Wed', support: 48, oppose: 35, neutral: 17 },
        { day: 'Thu', support: 58, oppose: 28, neutral: 14 },
        { day: 'Fri', support: 64, oppose: 22, neutral: 14 },
        { day: 'Sat', support: 60, oppose: 25, neutral: 15 },
        { day: 'Sun', support: 65, oppose: 20, neutral: 15 }
      ]
    }
  },
  {
    id: 'sb-112',
    title: 'SB-112: Consumer Digital Privacy Protection Act',
    sponsor: 'Senator J. Vance, Comm. Technology',
    content: `An act to mandate explicit biometric consent before any mobile device or smart vehicle telemetry can be logged, with flat statutory damages of $5,000 per violation. Exemptions are carved out for domestic security research under Section 7.4.
Section 11: Standardizing end-to-end encryption protocols for commercial messaging services, with civil liabilities for companies failing to implement decryptive interfaces upon executive warrant directives.`,
    analysis: {
      title: 'SB-112: Consumer Digital Privacy Protection Act',
      sponsor: 'Senator J. Vance, Comm. Technology',
      fiscalImpact: '-$1.8B',
      legalRisk: 'HIGH',
      auditScore: 78,
      executiveSummary: 'Establishes a rigorous biometric consent standard with significant statutory penalties. Section 11 contains severe legal and security conflicts regarding encryption backdoors, raising civil liberties concerns and compatibility issues with federal cybersecurity guidelines.',
      keyProvisions: [
        {
          section: 'Section 7.4',
          title: 'Security Research Exemptions',
          description: 'Protects ethical hackers but uses overly broad definitions of "researchers" which might trigger commercial liabilities.'
        },
        {
          section: 'Section 11.0',
          title: 'Warrant Decryption Mandates',
          description: 'Forces providers to bypass cryptography on court warrants, creating systemic legal challenges and technology-sector backlash.'
        }
      ],
      sentimentTrend: [
        { day: 'Mon', support: 70, oppose: 15, neutral: 15 },
        { day: 'Tue', support: 72, oppose: 16, neutral: 12 },
        { day: 'Wed', support: 68, oppose: 18, neutral: 14 },
        { day: 'Thu', support: 65, oppose: 22, neutral: 13 },
        { day: 'Fri', support: 58, oppose: 29, neutral: 13 },
        { day: 'Sat', support: 55, oppose: 32, neutral: 13 },
        { day: 'Sun', support: 52, oppose: 35, neutral: 13 }
      ]
    }
  },
  {
    id: 'hb-89',
    title: 'HB-89: Pediatric Healthcare Equity & Funding Initiative',
    sponsor: 'Rep. Clara Vance',
    content: `A legislative bill directing a 2% levy on high-value aesthetic medicine practices to establish specialized pediatric critical care grants for clinics located in underserved rural areas.
Section 3.1: All residency programs receiving state funds must place at least 8% of pediatric residents in primary care facilities in towns under 10,000 residents for at least 12 months.`,
    analysis: {
      title: 'HB-89: Pediatric Healthcare Equity & Funding Initiative',
      sponsor: 'Rep. Clara Vance',
      fiscalImpact: '+$4.2B',
      legalRisk: 'LOW',
      auditScore: 96,
      executiveSummary: 'Redirects specialized cosmetic luxury taxes into essential rural healthcare infrastructure. High legal compliance with minor administrative adjustments required for residency training placements under Section 3.1.',
      keyProvisions: [
        {
          section: 'Section 3.1',
          title: 'Rural Placement Quotas',
          description: 'Requires state residency pediatric placements in small towns. Safe legally, but administrative scaling will require clinic coordination.'
        },
        {
          section: 'Section 5.4',
          title: 'Cosmetic Levy Pipelines',
          description: 'Imposes highly precise target tax on non-essential aesthetic therapies, raising secure infrastructure funding without general taxation spikes.'
        }
      ],
      sentimentTrend: [
        { day: 'Mon', support: 55, oppose: 30, neutral: 15 },
        { day: 'Tue', support: 56, oppose: 29, neutral: 15 },
        { day: 'Wed', support: 58, oppose: 28, neutral: 14 },
        { day: 'Thu', support: 61, oppose: 25, neutral: 14 },
        { day: 'Fri', support: 65, oppose: 20, neutral: 15 },
        { day: 'Sat', support: 66, oppose: 18, neutral: 16 },
        { day: 'Sun', support: 68, oppose: 15, neutral: 17 }
      ]
    }
  }
];

export default function App() {
  const { t, i18n } = useTranslation();
  const { settings, updateSetting } = useSettings();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'summarization' | 'debate' | 'drafting' | 'grievance' | 'admin' | 'settings'>('dashboard');
  
  // Role-based authentication states
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [userProfile, setUserProfile] = useState<{ role: string; displayName: string; email: string } | null>(null);
  const [authChecking, setAuthChecking] = useState<boolean>(true);
  const [sessionTimeoutSeconds, setSessionTimeoutSeconds] = useState<number>(300); // 5-minute sandbox session
  const [secondsRemaining, setSecondsRemaining] = useState<number>(300);
  const [lastActivityTime, setLastActivityTime] = useState<number>(Date.now());
  const [showTimeoutWarning, setShowTimeoutWarning] = useState<boolean>(false);

  // System Telemetry Logs for Administration audit
  const [adminLogs, setAdminLogs] = useState<Array<{ id: string; event: string; status: string; timestamp: string }>>([
    { id: 'log-1', event: 'Database initialized', status: 'SUCCESS', timestamp: '02:29:25' },
    { id: 'log-2', event: 'Firebase Auth connection handshake', status: 'ONLINE', timestamp: '02:29:27' },
    { id: 'log-3', event: 'Secure cookie session keys loaded', status: 'SUCCESS', timestamp: '02:29:28' },
    { id: 'log-4', event: 'System linter status report', status: 'GREEN', timestamp: '02:30:04' },
    { id: 'log-5', event: 'Side-by-side comparison matrix generated', status: 'SUCCESS', timestamp: '02:30:40' }
  ]);

  // Monitor user activity to prevent timeout
  useEffect(() => {
    if (!currentUser) return;

    const handleActivity = () => {
      setLastActivityTime(Date.now());
      setSecondsRemaining(sessionTimeoutSeconds);
      setShowTimeoutWarning(false);
    };

    window.addEventListener('mousemove', handleActivity);
    window.addEventListener('keypress', handleActivity);
    window.addEventListener('click', handleActivity);
    window.addEventListener('scroll', handleActivity);

    return () => {
      window.removeEventListener('mousemove', handleActivity);
      window.removeEventListener('keypress', handleActivity);
      window.removeEventListener('click', handleActivity);
      window.removeEventListener('scroll', handleActivity);
    };
  }, [currentUser, sessionTimeoutSeconds]);

  // Countdown timer for automatic session timeout
  useEffect(() => {
    if (!currentUser) return;

    const timer = setInterval(() => {
      const elapsedSeconds = Math.floor((Date.now() - lastActivityTime) / 1000);
      const remaining = sessionTimeoutSeconds - elapsedSeconds;
      
      setSecondsRemaining(remaining > 0 ? remaining : 0);

      if (remaining <= 30 && remaining > 0) {
        setShowTimeoutWarning(true);
      } else if (remaining <= 0) {
        handleLogout('Session expired due to 5 minutes of inactivity.');
        setShowTimeoutWarning(false);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [currentUser, lastActivityTime, sessionTimeoutSeconds]);

  // Handle Firebase Auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setCurrentUser(user);
        // Log event
        addAdminLog('Firebase Auth Session established', 'SUCCESS');
        try {
          const docRef = doc(db, 'users', user.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            const data = docSnap.data();
            setUserProfile({
              role: data.role || 'citizen',
              displayName: data.displayName || user.displayName || 'Guest MP',
              email: data.email || user.email || ''
            });
          } else {
            // Determine role by looking at demo accounts
            let detectedRole = 'citizen';
            if (user.uid.includes('representative') || user.email?.includes('sterling') || user.email?.includes('assembly.gov')) {
              detectedRole = 'representative';
            } else if (user.uid.includes('legal_auditor') || user.email?.includes('legal')) {
              detectedRole = 'legal_auditor';
            } else if (user.uid.includes('admin') || user.email?.includes('root')) {
              detectedRole = 'admin';
            }

            setUserProfile({
              role: detectedRole,
              displayName: user.displayName || user.email?.split('@')[0] || 'Assembly Member',
              email: user.email || ''
            });
          }
        } catch (err) {
          // Local offline fallback
          setUserProfile({
            role: 'citizen',
            displayName: user.displayName || 'Representative Guest',
            email: user.email || ''
          });
        }
      } else {
        setCurrentUser(null);
        setUserProfile(null);
      }
      setAuthChecking(false);
    });

    return () => unsubscribe();
  }, []);

  const addAdminLog = (event: string, status: string) => {
    const now = new Date();
    const ts = now.toTimeString().split(' ')[0];
    setAdminLogs(prev => [
      { id: `log-${Date.now()}-${Math.random()}`, event, status, timestamp: ts },
      ...prev.slice(0, 49) // Keep last 50 logs
    ]);
  };

  // Secure Logout function
  const handleLogout = async (message = 'User logged out securely.') => {
    try {
      await signOut(auth);
      addAdminLog('Secure session destroyed', 'SIGNED_OUT');
    } catch (err) {
      console.error('Sign out error', err);
    }
    // Fully reset local user states
    setCurrentUser(null);
    setUserProfile(null);
    setActiveTab('dashboard');
    
    // Add audit log to chat
    setChatMessages((prev) => [
      ...prev,
      {
        id: `msg-logout-${Date.now()}`,
        role: 'system',
        content: `Secure session terminated. Reason: ${message}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  // Shortcut trigger visual HUD toast
  const [shortcutToast, setShortcutToast] = useState<{ message: string; visible: boolean }>({ message: '', visible: false });

  // Active Bill Context (defaulting to HB-402)
  const [activeBillId, setActiveBillId] = useState<string>('hb-402');
  const [activeBill, setActiveBill] = useState<BillAnalysis>(PRELOADED_BILLS[0].analysis);
  const [customBillTitle, setCustomBillTitle] = useState('');
  const [customBillContent, setCustomBillContent] = useState('');
  
  // Global API Key Warning Banner (Triggers if API is called and returns key missing code)
  const [apiKeyMissing, setApiKeyMissing] = useState<boolean>(false);
  const [apiKeyMissingMessage, setApiKeyMissingMessage] = useState<string>('');

  // Compare Bills state
  const [isCompareOpen, setIsCompareOpen] = useState(false);

  // 1. Summarization tab states
  const [selectedBillId, setSelectedBillId] = useState<string>('hb-402');
  const [billEditorContent, setBillEditorContent] = useState<string>(PRELOADED_BILLS[0].content);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);

  // 2. Debate Prep Tab States
  const [debateStance, setDebateStance] = useState<'SUPPORT' | 'OPPOSE' | 'NEUTRAL'>('SUPPORT');
  const [debateBrief, setDebateBrief] = useState<{
    keyArguments: string[];
    counterArguments: { opposingClaim: string; rebuttal: string }[];
    speakingNotes: string[];
  }>({
    keyArguments: [
      'Accelerates grid carbon neutrality by 45% by shifting power production to local microgrids.',
      'Reduces public fiscal pressure by attracting substantial private sector co-investments.',
      'Protects low-income rural households from centralized energy monopolistic pricing.'
    ],
    counterArguments: [
      {
        opposingClaim: 'The standardized $500/acre access easement fee is confiscatory and infringes on private land valuation.',
        rebuttal: 'We can propose a supplementary compensation index tied to current agricultural yield averages to satisfy constitutional "Just Compensation" standards.'
      }
    ],
    speakingNotes: [
      '"This bill represents the decentralized, democratic future of energy production—cleaner, resilient, and owned by our local communities."',
      'Cite environmental metrics: "Our agricultural sectors lose 15% efficiency annually due to distribution line losses. Local grids repair this leak."',
      'Closing focus: "Do not let property easement minutiae delay standard, forward-thinking infrastructure."'
    ]
  });
  const [isPreppingDebate, setIsPreppingDebate] = useState(false);

  // 3. Legal Drafting Tab States
  const [draftTopic, setDraftTopic] = useState('HB-402 Amendment - Section 4.2 Property Safeguards');
  const [draftingInstructions, setDraftingInstructions] = useState('Draft an amendment to clarify property owners have the right to request judicial review on access easement compensation if it falls below local average land lease prices.');
  const [existingDraftText, setExistingDraftText] = useState('Section 4.2: Access Easements. The State Energy Commission shall receive immediate non-negotiable easements for transmission channels...');
  const [draftResult, setDraftResult] = useState<{
    draftedText: string;
    plainEnglishExplanation: string;
    auditComments: string[];
  }>({
    draftedText: `AMENDMENT TO SECTION 4.2
Section 4.2.A: Just Compensation and Right of Appeal.
Notwithstanding the standardized flat compensation rate of $500.00 per acre established herein, any property owner of record whose transition lands are subjected to access easements under this Act shall maintain the right to submit a petition of appeal to the Board of Appraisals within ninety (90) calendar days of easement execution.
Section 4.2.B: Standard of Valuation.
If a petition is successfully filed, the compensation rate shall be re-evaluated to match the three-year historical median agricultural or commercial lease valuation of said locality, as verified by the Department of Revenue, or the standard rate of $500.00, whichever value is greater.`,
    plainEnglishExplanation: 'This amendment guarantees that landowners are not stuck with a flat $500 fee if their land is worth more. It gives them 90 days to appeal and ensures their compensation will match the real local market rates if they are higher.',
    auditComments: [
      'Closes standard legal risk regarding the Fifth Amendment Takings Clause by establishing a reliable administrative appeal channel.',
      'Simplifies property owner appeals through a standardized petition to the Board of Appraisals, avoiding expensive courts.'
    ]
  });
  const [isDrafting, setIsDrafting] = useState(false);

  // 4. Grievance Classifier Tab States
  const [grievanceText, setGrievanceText] = useState(`Dear Representative Sterling,
I am writing to express my urgent frustration regarding the recurring drinking water discoloration in our East District community. For the last three weeks, several families have noticed a dense brown sediment in our kitchen sinks. My youngest daughter developed a severe skin rash after her bath yesterday. I called the local water department but they told us it was a minor "pipe-flushing routine". This is totally unacceptable and dangerous. We demand immediate investigation and state-level oversight before someone gets seriously ill!
Sincerely,
Nora Vance, Resident of East District`);
  const [grievanceAnalysis, setGrievanceAnalysis] = useState<{
    category: string;
    sentiment: string;
    urgency: string;
    keyIssues: string[];
    draftResponse: string;
  }>({
    category: 'Public Works & Environmental Safety',
    sentiment: 'FRUSTRATED',
    urgency: 'HIGH',
    keyIssues: [
      'Severe drinking water discoloration/sediment in East District community.',
      'Potential health concern: Child developed skin rashes after bathing.',
      'Inadequate local municipal response (dismissing issue as standard "pipe-flushing routine").'
    ],
    draftResponse: `Dear Mrs. Vance,

Thank you for contacting my office directly regarding the water safety concerns in the East District. I am deeply concerned to hear about the water discoloration and, most importantly, the skin rash developed by your daughter. Please be assured that the well-being of your family and our neighbors is my highest priority.

My office has immediately contacted the Director of the State Environmental Safety Agency and requested an emergency site testing team to dispatch to the East District water filtration plant within 24 hours. A standard pipe-flushing routine should never result in unsafe water quality, and we will demand full accountability.

I will keep you personally updated as the agency tests are completed. Please do not hesitate to contact my constituent director, Marcus Aurelius, at 555-0144 if you need any medical resource coordinates in the meantime.

Sincerely,

Hon. S. Sterling
24th National Assembly`
  });
  const [isClassifying, setIsClassifying] = useState(false);

  // 5. Context-Aware AI Chat Assistant States
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-init',
      role: 'system',
      content: 'Welcome Representative Sterling. I am Lexis AI, your parliamentary research assistant. I have pre-indexed the 24th National Assembly\'s active docket. How can I assist your legislative session today?',
      timestamp: '08:00 AM'
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isChatting, setIsChatting] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Auto scroll chat to bottom when messages arrive
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  // Handle active bill updates when ID changes
  const handleBillSelect = (id: string) => {
    setSelectedBillId(id);
    const selected = PRELOADED_BILLS.find((b) => b.id === id);
    if (selected) {
      setBillEditorContent(selected.content);
    } else if (id === 'custom') {
      setBillEditorContent('');
    }
  };

  // Handle global keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Check if command keys are pressed
      const hasModifier = e.ctrlKey || e.metaKey || e.altKey;
      if (!hasModifier) return;

      const key = e.key.toLowerCase();
      let tabToSet: 'dashboard' | 'summarization' | 'debate' | 'drafting' | 'grievance' | 'admin' | 'settings' | null = null;
      let label = '';
      let comboUsed = '';

      // Determine modifier string for toast
      const modifierString = e.ctrlKey ? 'Ctrl' : e.metaKey ? 'Cmd' : 'Alt';

      // 1. Dashboard: Ctrl+B / Ctrl+H, Alt+1
      if ((e.ctrlKey || e.metaKey) && (key === 'b' || key === 'h')) {
        tabToSet = 'dashboard';
        label = 'Dashboard';
        comboUsed = `${modifierString}+${key.toUpperCase()}`;
      } else if (e.altKey && key === '1') {
        tabToSet = 'dashboard';
        label = 'Dashboard';
        comboUsed = 'Alt+1';
      }
      
      // 2. Summarization: Ctrl+S, Alt+2
      else if ((e.ctrlKey || e.metaKey) && key === 's') {
        tabToSet = 'summarization';
        label = 'Bill Summarization';
        comboUsed = `${modifierString}+S`;
      } else if (e.altKey && key === '2') {
        tabToSet = 'summarization';
        label = 'Bill Summarization';
        comboUsed = 'Alt+2';
      }

      // 3. Debate: Ctrl+P / Ctrl+E, Alt+3
      else if ((e.ctrlKey || e.metaKey) && (key === 'p' || key === 'e')) {
        tabToSet = 'debate';
        label = 'Debate Preparation';
        comboUsed = `${modifierString}+${key.toUpperCase()}`;
      } else if (e.altKey && key === '3') {
        tabToSet = 'debate';
        label = 'Debate Preparation';
        comboUsed = 'Alt+3';
      }

      // 4. Drafting: Ctrl+D, Alt+4
      else if ((e.ctrlKey || e.metaKey) && key === 'd') {
        tabToSet = 'drafting';
        label = 'Legal Drafting';
        comboUsed = `${modifierString}+D`;
      } else if (e.altKey && key === '4') {
        tabToSet = 'drafting';
        label = 'Legal Drafting';
        comboUsed = 'Alt+4';
      }

      // 5. Grievance: Ctrl+G, Alt+5
      else if ((e.ctrlKey || e.metaKey) && key === 'g') {
        tabToSet = 'grievance';
        label = 'Grievance Classifier';
        comboUsed = `${modifierString}+G`;
      } else if (e.altKey && key === '5') {
        tabToSet = 'grievance';
        label = 'Grievance Classifier';
        comboUsed = 'Alt+5';
      }

      // 6. Admin Control Tower: Ctrl+M / Ctrl+Shift+A, Alt+6 (only if admin role)
      else if ((e.ctrlKey || e.metaKey) && (key === 'm' || (key === 'a' && e.shiftKey)) && userProfile?.role === 'admin') {
        tabToSet = 'admin';
        label = 'Admin Portal';
        comboUsed = e.shiftKey ? `${modifierString}+Shift+A` : `${modifierString}+M`;
      } else if (e.altKey && key === '6' && userProfile?.role === 'admin') {
        tabToSet = 'admin';
        label = 'Admin Portal';
        comboUsed = 'Alt+6';
      }

      // 7. Workstation Settings: Ctrl+Comma, Alt+S
      else if (((e.ctrlKey || e.metaKey) && key === ',') || (e.altKey && key === 's')) {
        tabToSet = 'settings';
        label = 'App Settings';
        comboUsed = e.altKey ? 'Alt+S' : `${modifierString}+,`;
      }

      if (tabToSet) {
        e.preventDefault();
        e.stopPropagation();
        
        setActiveTab(tabToSet);
        if (tabToSet === 'summarization') {
          handleBillSelect(activeBillId);
        }

        // Show elegant HUD notification
        setShortcutToast({ message: `NAVIGATED TO ${label.toUpperCase()} (${comboUsed})`, visible: true });
        
        // Add log
        addAdminLog(`Keyboard shortcut used: ${comboUsed} -> ${label}`, 'SHORTCUT');
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [userProfile?.role, activeBillId]);

  // Fade out shortcut toast after 2 seconds
  useEffect(() => {
    if (shortcutToast.visible) {
      const timer = setTimeout(() => {
        setShortcutToast(prev => ({ ...prev, visible: false }));
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [shortcutToast.visible]);

  // Helper: Truncate helper
  const truncate = (text: string, length: number) => {
    return text.length > length ? text.substring(0, length) + '...' : text;
  };

  // Safe fetch helper that triggers mock data fallback and flags missing key
  const safeFetchApi = async (endpoint: string, body: any, mockFallback: any) => {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...body, language: settings.language })
      });
      
      const data = await response.json();
      
      if (!response.ok || data.error === 'GEMINI_API_KEY_MISSING') {
        setApiKeyMissing(true);
        setApiKeyMissingMessage(
          data.message || 'GEMINI_API_KEY is not configured. Falling back to high-fidelity simulated models.'
        );
        return mockFallback;
      }
      return data;
    } catch (e) {
      console.warn('Vite Dev Server connection failed, using high-fidelity model emulation instead.');
      setApiKeyMissing(true);
      setApiKeyMissingMessage(
        'Gemini API Key or Server Offline: Running app in local responsive high-fidelity model emulation mode.'
      );
      return mockFallback;
    }
  };

  // API Call 1: Analyze Bill
  const runBillAnalysis = async () => {
    setIsAnalyzing(true);
    setApiKeyMissing(false);
    
    // Choose fallback mock details
    let titleToAnalyze = '';
    let contentToAnalyze = billEditorContent;
    
    if (selectedBillId === 'custom') {
      titleToAnalyze = customBillTitle || 'Custom Legislation Draft';
    } else {
      const b = PRELOADED_BILLS.find(x => x.id === selectedBillId);
      titleToAnalyze = b?.title || 'Selected Legislation';
    }

    // High fidelity offline fallback generator if server key is missing
    const offlineFallback: BillAnalysis = {
      title: titleToAnalyze,
      sponsor: selectedBillId === 'custom' ? 'Representative Sterling' : (PRELOADED_BILLS.find(x => x.id === selectedBillId)?.sponsor || 'Legislative Comm.'),
      fiscalImpact: selectedBillId === 'custom' ? '+$1.5B' : (PRELOADED_BILLS.find(x => x.id === selectedBillId)?.analysis.fiscalImpact || '+$10.0B'),
      legalRisk: selectedBillId === 'custom' ? 'MODERATE' : (PRELOADED_BILLS.find(x => x.id === selectedBillId)?.analysis.legalRisk || 'LOW'),
      auditScore: selectedBillId === 'custom' ? 88 : (PRELOADED_BILLS.find(x => x.id === selectedBillId)?.analysis.auditScore || 90),
      executiveSummary: selectedBillId === 'custom' 
        ? `This custom legislation focuses on ${truncate(contentToAnalyze, 60)}. Preliminary audits suggest it has high structured alignment but requires close oversight on civil and regulatory enforcement protocols.`
        : (PRELOADED_BILLS.find(x => x.id === selectedBillId)?.analysis.executiveSummary || ''),
      keyProvisions: selectedBillId === 'custom' ? [
        { section: 'Section 1.1', title: 'Scope & Mandate', description: 'Defines active bounds and regulatory bodies involved.' },
        { section: 'Section 3.4', title: 'Funding Sources', description: 'Delineates administrative capital and oversight structures.' }
      ] : (PRELOADED_BILLS.find(x => x.id === selectedBillId)?.analysis.keyProvisions || []),
      sentimentTrend: selectedBillId === 'custom' ? [
        { day: 'Mon', support: 52, oppose: 30, neutral: 18 },
        { day: 'Tue', support: 55, oppose: 28, neutral: 17 },
        { day: 'Wed', support: 58, oppose: 27, neutral: 15 },
        { day: 'Thu', support: 60, oppose: 25, neutral: 15 },
        { day: 'Fri', support: 62, oppose: 23, neutral: 15 },
        { day: 'Sat', support: 61, oppose: 24, neutral: 15 },
        { day: 'Sun', support: 64, oppose: 21, neutral: 15 }
      ] : (PRELOADED_BILLS.find(x => x.id === selectedBillId)?.analysis.sentimentTrend || [])
    };

    const result = await safeFetchApi('/api/analyze-bill', { title: titleToAnalyze, content: contentToAnalyze }, offlineFallback);
    
    // Set active bill context
    setActiveBill(result);
    // If it was custom, we simulate an ID
    if (selectedBillId === 'custom') {
      setActiveBillId('custom');
    } else {
      setActiveBillId(selectedBillId);
    }
    
    setIsAnalyzing(false);
    // Auto transition back to Dashboard to review the gorgeous graphs & stats
    setActiveTab('dashboard');
  };

  // API Call 2: Debate Preparation
  const runDebatePrep = async (stance: 'SUPPORT' | 'OPPOSE' | 'NEUTRAL') => {
    setIsPreppingDebate(true);
    setDebateStance(stance);
    setApiKeyMissing(false);

    const offlineFallback = {
      keyArguments: stance === 'SUPPORT' ? [
        `Promotes vital policy priorities outlined in "${activeBill.title}" immediately.`,
        'Leverages localized, decentralized channels to secure robust economic efficiency.',
        'Positions our legislative docket as pro-active, future-focused, and constituent-driven.'
      ] : stance === 'OPPOSE' ? [
        `Creates severe administrative overhead and uncompensated burdens.`,
        `Fails to define sufficient constitutional property protections (especially Section 4.2).`,
        `Imposes short-term fiscal deficits that will stress state budget safety nets.`
      ] : [
        `Requires comprehensive, non-partisan committee auditing before moving to vote.`,
        `Balances urgent green development goals with legitimate municipal property concerns.`,
        `Provides standard temporary pilot allowances to collect real-world performance data.`
      ],
      counterArguments: [
        {
          opposingClaim: stance === 'SUPPORT' 
            ? 'This legislation expands bureaucracy and raises compliance costs for local businesses.'
            : 'Failing to pass this bill delays critical national climate or economic resilience benchmarks.',
          rebuttal: stance === 'SUPPORT'
            ? 'Compliance is offset by up to 15% in direct capital tax write-offs, neutralizing short-term overhead.'
            : 'We support the goals, but a poorly drafted bill creates loopholes that hurt compliance. We demand a clean amendment first.'
        }
      ],
      speakingNotes: [
        `"Mr. Speaker, our duty is to design laws that stand the test of time, not rushed soundbites."`,
        `Highlight the key stats: Fiscal impact ${activeBill.fiscalImpact} indicates significant structural leverage.`,
        `Final push: "Let us pass this legislation with pristine compliance, securing our future safely."`
      ]
    };

    const result = await safeFetchApi('/api/prep-debate', {
      title: activeBill.title,
      context: activeBill.executiveSummary,
      stance
    }, offlineFallback);

    setDebateBrief(result);
    setIsPreppingDebate(false);
  };

  // API Call 3: Legal Language Drafting & Auditing
  const runLegalDrafting = async () => {
    setIsDrafting(true);
    setApiKeyMissing(false);

    const offlineFallback = {
      draftedText: `AMENDMENT TO ${activeBill.title.toUpperCase()}
Section 8.1.C: Enforcement Standards.
All regulated agencies under this title shall submit a comprehensive performance audit report to the legislative assembly within one hundred and eighty (180) days of enactment.
Section 8.1.D: Penalties.
Any certified entity found to be in non-compliance with the standards outlined in Section 3 shall be assessed a flat civil penalty of twenty thousand dollars ($20,000.00) per calendar day of continued violation, subject to administrative review boards.`,
      plainEnglishExplanation: 'This new section forces all agencies involved in the bill to send a complete progress report to Parliament within 6 months. It also sets a strict fine of $20,000 a day for any business that fails to meet the safety standards.',
      auditComments: [
        'Mandates highly precise accountability via standard calendar-day civil penalties.',
        'Ensures the legislature maintains direct regulatory oversight through a formal progress report requirement.'
      ]
    };

    const result = await safeFetchApi('/api/draft-legal', {
      title: draftTopic,
      instructions: draftingInstructions,
      existingDraft: existingDraftText
    }, offlineFallback);

    setDraftResult(result);
    setIsDrafting(false);
  };

  // API Call 4: Grievance Classifier
  const runGrievanceClassification = async () => {
    setIsClassifying(true);
    setApiKeyMissing(false);

    const offlineFallback = {
      category: 'Public Health & Municipal Sanitation',
      sentiment: 'CONCERNED / URGENT',
      urgency: 'HIGH',
      keyIssues: [
        'Unresolved regional infrastructure complaints.',
        'Constituent demands direct official intervention.'
      ],
      draftResponse: `Dear Constituent,

Thank you for your correspondence detailing your concerns. Our office has logged your file (ID: 0422-G) and is coordinating with regional heads to trigger an active investigation. We remain committed to ensuring absolute municipal safety and accountability.

Sincerely,
Hon. S. Sterling`
    };

    const result = await safeFetchApi('/api/classify-grievance', { grievanceText }, offlineFallback);
    setGrievanceAnalysis(result);
    setIsClassifying(false);
  };

  // API Call 5: Research Chat Assistant
  const handleChatSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!chatInput.trim() || isChatting) return;

    const userMsg: ChatMessage = {
      id: `msg-user-${Date.now()}`,
      role: 'user',
      content: chatInput,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages((prev) => [...prev, userMsg]);
    setChatInput('');
    setIsChatting(true);
    setApiKeyMissing(false);

    // Formulate Context for Gemini based on what the user is looking at
    const currentContext = {
      activeTab,
      activeBillTitle: activeBill.title,
      activeBillSummary: activeBill.executiveSummary,
      activeBillAuditScore: activeBill.auditScore,
      activeBillFiscalImpact: activeBill.fiscalImpact,
      activeBillLegalRisk: activeBill.legalRisk,
      activeTabDetails: 
        activeTab === 'debate' ? debateBrief :
        activeTab === 'drafting' ? draftResult :
        activeTab === 'grievance' ? grievanceAnalysis : null
    };

    const offlineChatFallback = () => {
      const lower = userMsg.content.toLowerCase();
      if (lower.includes('easement') || lower.includes('4.2') || lower.includes('compensate')) {
        return `Regarding Section 4.2's easement access, the current draft proposes flat $500 per acre payments. Under existing state precedents (e.g., *State v. Vance, 1994*), flat rate eminent domain compensation often faces high constitutional hurdles unless a flexible appraisal pathway is added. I recommend drafting an amendment using our "Legal Drafting" panel to specify market rate appeals.`;
      }
      if (lower.includes('argument') || lower.includes('stance') || lower.includes('debate')) {
        return `For a debate on ${activeBill.title}, focusing on the fiscal impact of ${activeBill.fiscalImpact} is your strongest rhetorical shield. If supporting, emphasize that this is an investment that unlocks matching federal grants. If opposing, point out the unbudgeted secondary infrastructure costs.`;
      }
      if (lower.includes('response') || lower.includes('letter') || lower.includes('grievance')) {
        return `The constituent's grievance is highly concerned with local health and safety. The drafted reply appropriately establishes an immediate 24-hour testing team, which shows dynamic local leadership. I would suggest adding an official contact number for real-time monitoring.`;
      }
      return `I have analyzed your request regarding "${userMsg.content}". In relation to ${activeBill.title}, the drafting parameters exhibit an audit safety score of ${activeBill.auditScore}/100. Let me know if you would like me to draft an amendment, prepare talking points, or generate a memo for your committee meeting on this topic.`;
    };

    const chatHistoryPayload = [...chatMessages, userMsg].filter(m => m.role !== 'system');

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: chatHistoryPayload.map(m => ({ role: m.role, content: m.content })),
          context: currentContext,
          language: settings.language
        })
      });

      const data = await response.json();
      
      if (!response.ok || data.error === 'GEMINI_API_KEY_MISSING') {
        setApiKeyMissing(true);
        setApiKeyMissingMessage(
          data.message || 'GEMINI_API_KEY is not configured. Falling back to local assistant models.'
        );
        const assistantMsg: ChatMessage = {
          id: `msg-asst-${Date.now()}`,
          role: 'assistant',
          content: offlineChatFallback(),
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setChatMessages((prev) => [...prev, assistantMsg]);
      } else {
        const assistantMsg: ChatMessage = {
          id: `msg-asst-${Date.now()}`,
          role: 'assistant',
          content: data.content || 'I processed that request successfully.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setChatMessages((prev) => [...prev, assistantMsg]);
      }
    } catch (err) {
      setApiKeyMissing(true);
      setApiKeyMissingMessage('Gemini Connection Unavailable: Running assistant chat in emulation mode.');
      const assistantMsg: ChatMessage = {
        id: `msg-asst-${Date.now()}`,
        role: 'assistant',
        content: offlineChatFallback(),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages((prev) => [...prev, assistantMsg]);
    } finally {
      setIsChatting(false);
    }
  };

  // Helper to quickly send suggested prompts to chat assistant
  const handleSuggestionClick = (prompt: string) => {
    setChatInput(prompt);
    // Focus the chat bar and send
    setTimeout(() => {
      const inputEl = document.getElementById('chat-input-bar');
      if (inputEl) inputEl.focus();
    }, 50);
  };

  // Get Suggested Prompts based on Active Tab
  const getTabSuggestions = () => {
    switch (activeTab) {
      case 'dashboard':
      case 'summarization':
        return [
          `Does ${activeBill.title.split(':')[0]} conflict with standard property laws?`,
          `How is the fiscal impact calculated for this legislation?`,
          `Suggest amendments for improving the bill's audit score.`
        ];
      case 'debate':
        return [
          `Give me a powerful closing line for my speaking notes.`,
          `How should I reply if the opposition calls this bill too expensive?`,
          `Suggest three emotional stories about rural families to anchor this.`
        ];
      case 'drafting':
        return [
          `Simplify this drafted amendment for a local newspaper.`,
          `Are there any potential constitutional loopholes in this legal draft?`,
          `Rewrite this draft to add a strict accountability report clause.`
        ];
      case 'grievance':
        return [
          `Draft a follow-up directive memo to the Environmental Agency.`,
          `What are the major legal liability themes in Nora Vance's letter?`,
          `Make the draft response more informal and personal.`
        ];
      default:
        return [
          'What are the key priorities on the National Assembly docket?',
          'Audit the current active bill for regulatory efficiency.'
        ];
    }
  };

  // Reset/New Analysis in Header Action
  const handleResetAnalysis = () => {
    // Reset to base bill, clear outputs
    setActiveBillId('hb-402');
    setActiveBill(PRELOADED_BILLS[0].analysis);
    setSelectedBillId('hb-402');
    setBillEditorContent(PRELOADED_BILLS[0].content);
    setCustomBillTitle('');
    setCustomBillContent('');
    
    // Add reset system alert to chat
    setChatMessages((prev) => [
      ...prev,
      {
        id: `msg-reset-${Date.now()}`,
        role: 'system',
        content: 'System reset initiated. Current workspace re-indexed to HB-402 Infrastructure Act.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
    
    setActiveTab('dashboard');
  };

  // List of all bills available for comparison (Preloaded + current active bill if it's custom)
  const getAvailableBillsForComparison = () => {
    const list = PRELOADED_BILLS.map(b => ({
      id: b.id,
      title: b.title,
      sponsor: b.sponsor,
      analysis: b.analysis
    }));
    
    // Add current custom/analyzed bill if it's custom and not already in PRELOADED_BILLS
    if (activeBillId === 'custom' && !list.some(b => b.id === 'custom')) {
      list.push({
        id: 'custom',
        title: activeBill.title || 'Custom Legislation Draft',
        sponsor: activeBill.sponsor || 'Representative Sterling',
        analysis: activeBill
      });
    }
    return list;
  };

  if (authChecking) {
    return (
      <div className="min-h-screen bg-[#09090b] flex flex-col justify-center items-center gap-3.5 text-zinc-400 font-mono text-xs">
        <Loader2 className="w-5 h-5 text-indigo-500 animate-spin" />
        <span className="tracking-widest">ESTABLISHING SECURE CONNECTION PROTOCOLS...</span>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <AuthScreen 
        onAuthSuccess={(user, profile) => {
          setCurrentUser(user);
          setUserProfile(profile);
          addAdminLog(`Authorized session for ${profile.displayName} (${profile.role})`, 'SUCCESS');
        }} 
      />
    );
  }

  return (
    <div className="flex h-screen w-full bg-[#09090b] text-zinc-100 font-sans overflow-hidden" id="app-container">
      
      {/* 1. SIDEBAR NAVIGATION */}
      <aside className="w-64 border-r border-zinc-800 flex flex-col bg-[#09090b]" id="app-sidebar">
        {/* Sidebar Logo Header */}
        <div className="p-6 flex items-center gap-3 border-b border-zinc-900/50">
          <div className="w-8 h-8 bg-indigo-600 rounded flex items-center justify-center shadow-[0_0_15px_rgba(79,70,229,0.4)]">
            <Brain className="w-4 h-4 text-white" />
          </div>
          <div>
            <span className="font-bold text-lg tracking-tight block">LEXIS AI</span>
            <span className="text-[9px] text-zinc-500 tracking-wider uppercase font-semibold">Legislative Intelligence</span>
          </div>
        </div>
        
        {/* Sidebar Links */}
        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto" id="sidebar-nav">
          <div className="text-[10px] uppercase tracking-widest text-zinc-500 font-semibold px-2 mb-2">{t('sidebar_legislative_tools', 'Legislative Tools')}</div>
          <button
            id="tab-dashboard"
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
              activeTab === 'dashboard'
                ? 'bg-zinc-900 text-indigo-400 border border-zinc-800/80 shadow-inner'
                : 'text-zinc-400 hover:bg-zinc-900/50 hover:text-zinc-200'
            }`}
          >
            <div className="flex items-center gap-3">
              <LayoutDashboard className="w-4 h-4" />
              <span>{t('nav_dashboard', 'Dashboard')}</span>
            </div>
            <kbd className="hidden lg:inline-block px-1.5 py-0.5 text-[9px] font-mono text-zinc-500 bg-zinc-950 border border-zinc-850/80 rounded tracking-wider uppercase">⌥1</kbd>
          </button>
          
          <button
            id="tab-summarization"
            onClick={() => {
              setActiveTab('summarization');
              handleBillSelect(activeBillId);
            }}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
              activeTab === 'summarization'
                ? 'bg-zinc-900 text-indigo-400 border border-zinc-800/80 shadow-inner'
                : 'text-zinc-400 hover:bg-zinc-900/50 hover:text-zinc-200'
            }`}
          >
            <div className="flex items-center gap-3">
              <FileText className="w-4 h-4" />
              <span>{t('nav_summarization', 'Bill Summarization')}</span>
            </div>
            <kbd className="hidden lg:inline-block px-1.5 py-0.5 text-[9px] font-mono text-zinc-500 bg-zinc-950 border border-zinc-850/80 rounded tracking-wider uppercase">⌥2</kbd>
          </button>
          
          <button
            id="tab-debate"
            onClick={() => setActiveTab('debate')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
              activeTab === 'debate'
                ? 'bg-zinc-900 text-indigo-400 border border-zinc-800/80 shadow-inner'
                : 'text-zinc-400 hover:bg-zinc-900/50 hover:text-zinc-200'
            }`}
          >
            <div className="flex items-center gap-3">
              <Mic className="w-4 h-4" />
              <span>{t('nav_debate', 'Debate Preparation')}</span>
            </div>
            <kbd className="hidden lg:inline-block px-1.5 py-0.5 text-[9px] font-mono text-zinc-500 bg-zinc-950 border border-zinc-850/80 rounded tracking-wider uppercase">⌥3</kbd>
          </button>
          
          <button
            id="tab-drafting"
            onClick={() => setActiveTab('drafting')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
              activeTab === 'drafting'
                ? 'bg-zinc-900 text-indigo-400 border border-zinc-800/80 shadow-inner'
                : 'text-zinc-400 hover:bg-zinc-900/50 hover:text-zinc-200'
            }`}
          >
            <div className="flex items-center gap-3">
              <PenTool className="w-4 h-4" />
              <span>{t('nav_drafting', 'Legal Drafting')}</span>
            </div>
            <kbd className="hidden lg:inline-block px-1.5 py-0.5 text-[9px] font-mono text-zinc-500 bg-zinc-950 border border-zinc-850/80 rounded tracking-wider uppercase">⌥4</kbd>
          </button>
          
          <div className="pt-8 text-[10px] uppercase tracking-widest text-zinc-500 font-semibold px-2 mb-2">{t('sidebar_constituency', 'Constituency')}</div>
          
          <button
            id="tab-grievance"
            onClick={() => setActiveTab('grievance')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
              activeTab === 'grievance'
                ? 'bg-zinc-900 text-indigo-400 border border-zinc-800/80 shadow-inner'
                : 'text-zinc-400 hover:bg-zinc-900/50 hover:text-zinc-200'
            }`}
          >
            <div className="flex items-center gap-3">
              <HelpCircle className="w-4 h-4" />
              <span>{t('nav_grievance', 'Grievance Classifier')}</span>
            </div>
            <kbd className="hidden lg:inline-block px-1.5 py-0.5 text-[9px] font-mono text-zinc-500 bg-zinc-950 border border-zinc-850/80 rounded tracking-wider uppercase">⌥5</kbd>
          </button>

          <div className="pt-8 text-[10px] uppercase tracking-widest text-zinc-500 font-semibold px-2 mb-2">{t('sidebar_settings_section', 'Workstation')}</div>

          <button
            id="tab-settings"
            onClick={() => setActiveTab('settings')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
              activeTab === 'settings'
                ? 'bg-zinc-900 text-indigo-400 border border-zinc-800/80 shadow-inner'
                : 'text-zinc-400 hover:bg-zinc-900/50 hover:text-zinc-200'
            }`}
          >
            <div className="flex items-center gap-3">
              <Settings className="w-4 h-4 text-indigo-400" />
              <span>{t('nav_settings', 'App Settings')}</span>
            </div>
            <kbd className="hidden lg:inline-block px-1.5 py-0.5 text-[9px] font-mono text-zinc-500 bg-zinc-950 border border-zinc-850/80 rounded tracking-wider uppercase">⌥S</kbd>
          </button>
 
          {/* Admin Tab Link */}
          {userProfile?.role === 'admin' && (
            <div className="pt-8">
              <div className="text-[10px] uppercase tracking-widest text-zinc-500 font-semibold px-2 mb-2">Control Tower</div>
              <button
                id="tab-admin"
                onClick={() => setActiveTab('admin')}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                  activeTab === 'admin'
                    ? 'bg-zinc-900 text-purple-400 border border-zinc-800/80 shadow-inner'
                    : 'text-zinc-400 hover:bg-zinc-900/50 hover:text-zinc-200'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Shield className="w-4 h-4 text-purple-400" />
                  <span>Admin Portal</span>
                </div>
                <kbd className="hidden lg:inline-block px-1.5 py-0.5 text-[9px] font-mono text-zinc-500 bg-zinc-950 border border-zinc-850/80 rounded tracking-wider uppercase text-purple-400/80">⌥6</kbd>
              </button>
            </div>
          )}
        </nav>

        {/* Sidebar Footer Member Badge */}
        <div className="p-4 border-t border-zinc-900 bg-zinc-950/40" id="sidebar-footer">
          <div className="bg-zinc-900/60 border border-zinc-900 p-3.5 rounded-xl space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-zinc-850 border border-zinc-800 flex items-center justify-center shrink-0">
                <User className="w-4 h-4 text-indigo-400" />
              </div>
              <div className="text-xs min-w-0 flex-1">
                <div className="font-semibold text-zinc-200 truncate">{userProfile?.displayName || 'Assembly Guest'}</div>
                <div className="text-[10px] text-zinc-500 flex items-center gap-1.5 font-mono">
                  <span className="uppercase text-[9px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/10 px-1.5 py-0.5 rounded font-bold font-sans">
                    {userProfile?.role === 'representative' ? 'REP' :
                     userProfile?.role === 'legal_auditor' ? 'AUD' :
                     userProfile?.role === 'citizen' ? 'CIT' : 'ADM'}
                  </span>
                  <span className="truncate max-w-[80px]">{userProfile?.email}</span>
                </div>
              </div>
            </div>

            {/* Inactivity timer display */}
            <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500 px-1">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3 text-amber-500/80 animate-pulse" />
                <span>Expires:</span>
              </span>
              <span className="text-zinc-400 font-bold">
                {Math.floor(secondsRemaining / 60)}:{(secondsRemaining % 60).toString().padStart(2, '0')}
              </span>
            </div>

            <button
              onClick={() => handleLogout()}
              className="w-full bg-zinc-950 hover:bg-red-950/20 text-zinc-400 hover:text-red-400 border border-zinc-900 hover:border-red-900/40 py-1.5 rounded-lg text-[11px] font-medium transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              id="btn-logout"
            >
              <LogOut className="w-3.5 h-3.5" />
              Secure Logout
            </button>
          </div>
        </div>
      </aside>

      {/* 2. MAIN VIEWPORT */}
      <main className="flex-1 flex flex-col overflow-hidden bg-[#09090b] border-r border-zinc-800" id="main-viewport">
        {/* Main Header */}
        <header className="h-16 border-b border-zinc-800 flex items-center justify-between px-8 bg-zinc-950/30" id="main-header">
          <div className="flex items-center gap-4">
            <span className="text-xs text-zinc-500 font-medium uppercase tracking-wider">Current Session:</span>
            <span className="px-2.5 py-1 bg-zinc-900 border border-zinc-800 rounded-md text-xs font-mono text-zinc-300">
              24th National Assembly — Spring '26
            </span>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-xs text-emerald-500 bg-emerald-500/5 px-2.5 py-1 rounded-md border border-emerald-500/10 font-mono">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              Gemini 2.5 Active
            </div>
            
            <button
              onClick={() => setIsCompareOpen(true)}
              id="btn-compare-bills"
              className="bg-zinc-900 border border-zinc-800 px-4 py-1.5 rounded-md text-xs font-medium text-zinc-300 hover:text-white hover:bg-zinc-800 active:scale-95 transition-all duration-150 flex items-center gap-1.5 cursor-pointer"
            >
              <Scale className="w-3.5 h-3.5 text-indigo-400" />
              Compare Bills
            </button>

            <button
              onClick={handleResetAnalysis}
              id="btn-new-analysis"
              className="bg-indigo-600 px-4 py-1.5 rounded-md text-xs font-medium text-white hover:bg-indigo-500 active:scale-95 transition-all duration-150 flex items-center gap-1.5 shadow-[0_0_15px_rgba(79,70,229,0.3)] hover:shadow-[0_0_20px_rgba(79,70,229,0.5)] cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Reset Workspace
            </button>
          </div>
        </header>

        {/* Global API Key missing banner warning */}
        {apiKeyMissing && (
          <div className="bg-amber-500/5 border-b border-amber-500/20 px-6 py-2 flex items-center justify-between" id="warning-banner">
            <div className="flex items-center gap-2.5 text-xs text-amber-400">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>
                <strong>Workspace Notice:</strong> {apiKeyMissingMessage}
              </span>
            </div>
            <button 
              onClick={() => setApiKeyMissing(false)}
              className="text-[10px] text-zinc-500 hover:text-zinc-300 uppercase font-bold tracking-wider px-2 py-0.5 rounded border border-zinc-800 hover:bg-zinc-850"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Main Interactive Workspace Area */}
        <div className="p-8 flex-1 overflow-y-auto space-y-6" id="workspace-content">
          
          {/* ==================== TAB 1: DASHBOARD ==================== */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6 animate-fade-in" id="view-dashboard">
              {/* Active Bill Header / Hero */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 relative overflow-hidden shadow-xl" id="dashboard-bill-hero">
                {/* Decorative background glow */}
                <div className="absolute right-0 top-0 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none"></div>
                
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <div className="flex items-center gap-2.5 mb-1.5">
                      <span className="text-xs font-mono uppercase tracking-widest text-indigo-400 font-semibold">Active Selected Docket</span>
                      <span className="px-1.5 py-0.5 bg-indigo-900/30 text-indigo-300 rounded text-[9px] font-mono font-bold uppercase tracking-wider border border-indigo-500/20">
                        Analyzing
                      </span>
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight text-white">{activeBill.title}</h1>
                    <p className="text-zinc-400 text-xs mt-1">
                      Primary Sponsor: <span className="text-zinc-300 font-medium">{activeBill.sponsor}</span>
                    </p>
                  </div>
                  
                  <span className="text-[10px] bg-zinc-950 border border-zinc-800 px-3 py-1.5 rounded-md text-zinc-400 tracking-wider font-mono uppercase font-bold">
                    ID: {activeBillId.toUpperCase()}
                  </span>
                </div>
                
                {/* Three Metrics Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <div className="bg-zinc-950 p-4 rounded-xl border-l-2 border-indigo-500 shadow-inner flex items-center justify-between">
                    <div>
                      <div className="text-[10px] text-zinc-500 mb-0.5 uppercase tracking-wider font-semibold">Fiscal Impact</div>
                      <div className="text-lg font-mono font-bold text-zinc-100">{activeBill.fiscalImpact}</div>
                    </div>
                    <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                      <DollarSign className="w-4 h-4" />
                    </div>
                  </div>
                  
                  <div className="bg-zinc-950 p-4 rounded-xl border-l-2 border-amber-500 shadow-inner flex items-center justify-between">
                    <div>
                      <div className="text-[10px] text-zinc-500 mb-0.5 uppercase tracking-wider font-semibold">Legal Conflict Risk</div>
                      <div className={`text-lg font-mono font-bold ${
                        activeBill.legalRisk === 'HIGH' ? 'text-red-400' :
                        activeBill.legalRisk === 'MODERATE' ? 'text-amber-400' : 'text-emerald-400'
                      }`}>{activeBill.legalRisk}</div>
                    </div>
                    <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-400">
                      <Award className="w-4 h-4" />
                    </div>
                  </div>
                  
                  <div className="bg-zinc-950 p-4 rounded-xl border-l-2 border-emerald-500 shadow-inner flex items-center justify-between">
                    <div>
                      <div className="text-[10px] text-zinc-500 mb-0.5 uppercase tracking-wider font-semibold">Audit Quality Score</div>
                      <div className="text-lg font-mono font-bold text-emerald-400">{activeBill.auditScore}/100</div>
                    </div>
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                      <FileWarning className="w-4 h-4" />
                    </div>
                  </div>
                </div>

                {/* AI Executive Summary Box */}
                <div className="space-y-3 bg-zinc-950/60 p-5 rounded-xl border border-zinc-800/80">
                  <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                    AI Executive Audit Summary
                  </h3>
                  <p className="text-sm leading-relaxed text-zinc-300 font-sans">
                    {activeBill.executiveSummary}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                
                {/* Custom Interactive Sentiment Chart Block */}
                <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 md:col-span-7 flex flex-col justify-between shadow-xl" id="sentiment-trend-block">
                  <div className="flex justify-between items-center mb-4">
                    <div>
                      <h3 className="text-sm font-semibold text-zinc-200">Constituency Sentiment Trend</h3>
                      <p className="text-[10px] text-zinc-500">Weekly tracked public &amp; social committee feedback indices</p>
                    </div>
                    {/* Legend keys */}
                    <div className="flex items-center gap-3 text-[10px]">
                      <div className="flex items-center gap-1.5 text-zinc-400 font-mono">
                        <span className="w-2.5 h-2.5 rounded bg-indigo-500"></span>
                        <span>Support</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-zinc-400 font-mono">
                        <span className="w-2.5 h-2.5 rounded bg-amber-500"></span>
                        <span>Oppose</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-zinc-400 font-mono">
                        <span className="w-2.5 h-2.5 rounded bg-zinc-700"></span>
                        <span>Neutral</span>
                      </div>
                    </div>
                  </div>

                  {/* SVG Custom Graph */}
                  <div className="h-44 flex items-end justify-between gap-3 px-2 py-4 border-b border-zinc-800/80">
                    {activeBill.sentimentTrend.map((data, idx) => {
                      // Heights calculations
                      const total = data.support + data.oppose + data.neutral;
                      const supHeight = (data.support / total) * 100;
                      const oppHeight = (data.oppose / total) * 100;
                      const neuHeight = (data.neutral / total) * 100;

                      return (
                        <div key={data.day} className="flex-1 flex flex-col items-center h-full justify-end group cursor-pointer relative">
                          {/* Hover stats tooltips */}
                          <div className="absolute bottom-full mb-2 bg-zinc-950 border border-zinc-800 p-2 rounded-lg text-[9px] shadow-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-150 z-10 w-24 pointer-events-none text-center">
                            <div className="font-bold border-b border-zinc-850 pb-1 mb-1 text-zinc-300 font-mono">{data.day} Breakdown</div>
                            <div className="text-indigo-400 font-mono">Support: {data.support}%</div>
                            <div className="text-amber-400 font-mono">Oppose: {data.oppose}%</div>
                            <div className="text-zinc-500 font-mono">Neutral: {data.neutral}%</div>
                          </div>

                          {/* Complex compound stacked column */}
                          <div className="w-full flex flex-col justify-end h-full rounded overflow-hidden shadow-inner transition-all duration-150 group-hover:brightness-110">
                            {/* Neutral section */}
                            <div 
                              style={{ height: `${neuHeight}%` }} 
                              className="w-full bg-zinc-700 transition-all duration-300"
                            ></div>
                            {/* Oppose section */}
                            <div 
                              style={{ height: `${oppHeight}%` }} 
                              className="w-full bg-amber-500/80 transition-all duration-300"
                            ></div>
                            {/* Support section with neon glow if Friday/active */}
                            <div 
                              style={{ height: `${supHeight}%` }} 
                              className={`w-full transition-all duration-300 ${
                                data.day === 'Fri' || idx === 4
                                  ? 'bg-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.5)]'
                                  : 'bg-indigo-600'
                              }`}
                            ></div>
                          </div>

                          {/* Day marker */}
                          <span className={`text-[10px] mt-2 font-mono font-bold ${
                            data.day === 'Fri' || idx === 4 ? 'text-indigo-400' : 'text-zinc-500'
                          }`}>
                            {data.day}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex justify-between items-center text-[10px] text-zinc-500 uppercase tracking-wider font-mono pt-4">
                    <span>Active Sentiment Index: Stable Support</span>
                    <span className="text-indigo-400 font-semibold">Latest Update: Live Feed</span>
                  </div>
                </div>

                {/* Bill Core Provisions Panel */}
                <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 md:col-span-5 flex flex-col justify-between shadow-xl" id="dashboard-provisions-panel">
                  <div>
                    <h3 className="text-sm font-semibold text-zinc-200 mb-4 flex items-center gap-2">
                      <FileText className="w-4 h-4 text-indigo-400" />
                      Key Audit Provisions
                    </h3>
                    
                    <div className="space-y-3">
                      {activeBill.keyProvisions && activeBill.keyProvisions.length > 0 ? (
                        activeBill.keyProvisions.map((prov, idx) => (
                          <div key={idx} className="bg-zinc-950 p-3.5 rounded-lg border border-zinc-800 hover:border-zinc-750 transition-colors duration-150">
                            <div className="flex justify-between items-center mb-1">
                              <span className="text-[10px] font-mono text-indigo-400 font-bold bg-indigo-500/5 px-2 py-0.5 rounded border border-indigo-500/10">
                                {prov.section}
                              </span>
                              <span className="text-[9px] text-zinc-500 font-mono">Priority Core</span>
                            </div>
                            <h4 className="text-xs font-semibold text-zinc-200">{prov.title}</h4>
                            <p className="text-[11px] text-zinc-400 mt-1 leading-relaxed">{prov.description}</p>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-6 text-xs text-zinc-500 font-mono">No parsed provisions found. Click bill summarizer to scan.</div>
                      )}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-zinc-950 mt-4">
                    <button
                      onClick={() => setActiveTab('debate')}
                      className="w-full py-2 bg-zinc-950 text-indigo-400 hover:text-indigo-300 rounded-lg text-xs font-medium border border-zinc-800 hover:bg-zinc-900 transition-all duration-150 flex items-center justify-center gap-1"
                    >
                      <span>Prepare Talking Points for Committee</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================== TAB 2: BILL SUMMARIZATION ==================== */}
          {activeTab === 'summarization' && (
            <div className="space-y-6 animate-fade-in" id="view-summarization">
              {userProfile?.role === 'citizen' && (
                <div className="bg-amber-500/10 border border-amber-500/20 p-4 rounded-xl flex gap-3 text-xs text-amber-300">
                  <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="font-semibold block">Public Access Portal</strong>
                    You have secure clearance to run instant audits and summarize any state docket or custom bills. These analyses represent simulations for general constituent guidance.
                  </div>
                </div>
              )}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Left controls: Preloads & Editor */}
                <div className="lg:col-span-7 bg-zinc-900 border border-zinc-800 rounded-xl p-6 flex flex-col justify-between shadow-xl" id="summarizer-editor-container">
                  <div>
                    <div className="flex justify-between items-center mb-4">
                      <h2 className="text-sm font-semibold text-zinc-200">Legislative Docket Selector</h2>
                      <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono">Step 1 of 2</span>
                    </div>

                    {/* Pre-loaded Selector Tabs */}
                    <div className="grid grid-cols-3 gap-2 mb-4">
                      {PRELOADED_BILLS.map((bill) => (
                        <button
                          key={bill.id}
                          onClick={() => handleBillSelect(bill.id)}
                          className={`p-2.5 rounded-lg text-left text-xs transition-all duration-150 border flex flex-col gap-1 ${
                            selectedBillId === bill.id
                              ? 'bg-zinc-950 text-indigo-400 border-indigo-500/50 shadow-inner'
                              : 'bg-zinc-950/40 text-zinc-400 border-zinc-850 hover:border-zinc-800 hover:text-zinc-200'
                          }`}
                        >
                          <span className="font-mono text-[9px] text-zinc-500 block uppercase font-bold">
                            {bill.id.toUpperCase()}
                          </span>
                          <span className="font-semibold truncate w-full">{bill.title.split(':')[1]?.trim() || bill.title}</span>
                        </button>
                      ))}
                    </div>

                    <button
                      onClick={() => handleBillSelect('custom')}
                      className={`w-full p-2.5 rounded-lg border text-xs font-medium transition-all duration-150 mb-6 flex items-center justify-center gap-2 ${
                        selectedBillId === 'custom'
                          ? 'bg-zinc-950 text-indigo-400 border-indigo-500/50 shadow-inner'
                          : 'bg-zinc-950/20 text-zinc-400 border-zinc-850 border-dashed hover:border-zinc-800 hover:text-zinc-200'
                      }`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Draft / Paste Custom Legislative Bill Text
                    </button>

                    {/* Custom Title Input (Conditional) */}
                    {selectedBillId === 'custom' && (
                      <div className="mb-4 space-y-1.5 animate-fade-in">
                        <label className="text-[10px] uppercase font-mono tracking-wider text-zinc-500 font-bold block">
                          Bill Title / Identification
                        </label>
                        <input
                          type="text"
                          value={customBillTitle}
                          onChange={(e) => setCustomBillTitle(e.target.value)}
                          placeholder="e.g., HB-501: Commercial Airline Protection Mandate"
                          className="w-full bg-zinc-950 border border-zinc-800 hover:border-zinc-750 focus:border-indigo-500 text-zinc-200 rounded-lg p-2.5 text-xs focus:outline-none font-mono"
                        />
                      </div>
                    )}

                    {/* Text Area for Bill Content */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase font-mono tracking-wider text-zinc-500 font-bold block">
                        Official Legislative Text
                      </label>
                      <textarea
                        value={billEditorContent}
                        onChange={(e) => setBillEditorContent(e.target.value)}
                        placeholder="Paste formal statutory language, clauses, or sections here..."
                        className="w-full h-64 bg-zinc-950 border border-zinc-800 hover:border-zinc-750 focus:border-indigo-500 text-zinc-300 rounded-lg p-4 text-xs font-mono focus:outline-none leading-relaxed resize-none shadow-inner"
                      />
                    </div>
                  </div>

                  <div className="pt-6 border-t border-zinc-950 mt-6">
                    <button
                      onClick={runBillAnalysis}
                      disabled={isAnalyzing || !billEditorContent.trim()}
                      className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 disabled:text-zinc-500 disabled:cursor-not-allowed rounded-lg text-xs font-semibold text-white tracking-wider uppercase transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_20px_rgba(79,70,229,0.3)] hover:shadow-[0_0_25px_rgba(79,70,229,0.5)] active:scale-98"
                    >
                      {isAnalyzing ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin text-white" />
                          <span>Parsing Legislation and Compiling Audit...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4 text-white animate-pulse" />
                          <span>Run AI Legislative Audit &amp; Summarize</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Right side: Informative Tips & Active Context */}
                <div className="lg:col-span-5 flex flex-col gap-6" id="summarizer-docs-container">
                  <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-6 shadow-xl relative overflow-hidden flex-1">
                    <div className="absolute right-0 top-0 w-44 h-44 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none"></div>
                    
                    <h3 className="text-xs font-bold uppercase tracking-widest text-indigo-400 flex items-center gap-2 mb-4">
                      <Sparkles className="w-4 h-4" />
                      Legislation Audit Criteria
                    </h3>

                    <div className="space-y-4">
                      <div className="bg-zinc-900/40 p-3 rounded-lg border border-zinc-800 flex gap-3">
                        <DollarSign className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
                        <div>
                          <h4 className="text-xs font-semibold text-zinc-300">Fiscal Impact Engine</h4>
                          <p className="text-[11px] text-zinc-500 mt-0.5 leading-relaxed">
                            Scans monetary obligations, tax credit percentages, and direct state budgets to estimate economic shifts.
                          </p>
                        </div>
                      </div>

                      <div className="bg-zinc-900/40 p-3 rounded-lg border border-zinc-800 flex gap-3">
                        <Award className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                        <div>
                          <h4 className="text-xs font-semibold text-zinc-300">Legal Conflict Risk</h4>
                          <p className="text-[11px] text-zinc-500 mt-0.5 leading-relaxed">
                            Checks clauses against typical state/federal statutory limits (e.g. Takings Clauses, Fourth Amendment limits, state regulations).
                          </p>
                        </div>
                      </div>

                      <div className="bg-zinc-900/40 p-3 rounded-lg border border-zinc-800 flex gap-3">
                        <FileWarning className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                        <div>
                          <h4 className="text-xs font-semibold text-zinc-300">Audit Quality Score</h4>
                          <p className="text-[11px] text-zinc-500 mt-0.5 leading-relaxed">
                            Measures clarity of terminology, presence of explicit definitions, and overall syntax on a scale of 100.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-zinc-900/30 p-4 rounded-xl border border-dashed border-zinc-800 text-center mt-6 text-xs text-zinc-400">
                      <Info className="w-4 h-4 text-zinc-500 mx-auto mb-2" />
                      Running an analysis will automatically set the bill as your active workspace context. All debate prep, drafting, and AI assistant actions will stay synced.
                    </div>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* ==================== TAB 3: DEBATE PREPARATION ==================== */}
          {activeTab === 'debate' && (
            <div className="space-y-6 animate-fade-in" id="view-debate-prep">
              {userProfile?.role === 'citizen' && (
                <div className="bg-amber-500/10 border border-amber-500/20 p-4 rounded-xl flex gap-3 text-xs text-amber-300">
                  <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="font-semibold block">Constituent Chamber Simulation</strong>
                    Explore parliamentary talking tracks, defensive rebuttals, and core arguments prepared for debate. Official chamber access requires Representative credentials.
                  </div>
                </div>
              )}
              {/* Context Summary Header */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex items-center justify-between shadow-md">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400 shrink-0">
                    <Mic className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[9px] uppercase tracking-wider text-zinc-500 font-mono font-bold block">Active Debate Target</span>
                    <h3 className="text-sm font-bold text-zinc-200">{activeBill.title}</h3>
                  </div>
                </div>
                
                <div className="flex gap-1 bg-zinc-950 p-1.5 rounded-lg border border-zinc-850">
                  <button 
                    onClick={() => runDebatePrep('SUPPORT')}
                    disabled={isPreppingDebate}
                    className={`px-3 py-1.5 rounded text-[10px] font-bold tracking-wider uppercase transition-all duration-150 ${
                      debateStance === 'SUPPORT' 
                        ? 'bg-indigo-600 text-white shadow' 
                        : 'text-zinc-500 hover:text-zinc-300'
                    }`}
                  >
                    Support Stance
                  </button>
                  <button 
                    onClick={() => runDebatePrep('OPPOSE')}
                    disabled={isPreppingDebate}
                    className={`px-3 py-1.5 rounded text-[10px] font-bold tracking-wider uppercase transition-all duration-150 ${
                      debateStance === 'OPPOSE' 
                        ? 'bg-amber-600 text-white shadow' 
                        : 'text-zinc-500 hover:text-zinc-300'
                    }`}
                  >
                    Oppose Stance
                  </button>
                  <button 
                    onClick={() => runDebatePrep('NEUTRAL')}
                    disabled={isPreppingDebate}
                    className={`px-3 py-1.5 rounded text-[10px] font-bold tracking-wider uppercase transition-all duration-150 ${
                      debateStance === 'NEUTRAL' 
                        ? 'bg-zinc-800 text-white shadow' 
                        : 'text-zinc-500 hover:text-zinc-300'
                    }`}
                  >
                    Neutral Audit
                  </button>
                </div>
              </div>

              {isPreppingDebate ? (
                <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-16 text-center shadow-xl space-y-4">
                  <Loader2 className="w-8 h-8 animate-spin text-indigo-500 mx-auto" />
                  <div>
                    <h4 className="text-sm font-semibold text-zinc-300">Formulating Debate Strategy</h4>
                    <p className="text-xs text-zinc-500 mt-1">Sourcing legislative precedents and drafting optimal defensive speaking tracks...</p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="debate-brief-content">
                  
                  {/* Key Arguments & Counter-Arguments */}
                  <div className="lg:col-span-8 space-y-6">
                    {/* Core Arguments Cards */}
                    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-xl">
                      <h3 className="text-xs font-bold uppercase tracking-widest text-indigo-400 mb-4 flex items-center gap-1.5">
                        <TrendingUp className="w-4 h-4" />
                        Core Debate Arguments
                      </h3>
                      
                      <div className="space-y-3">
                        {debateBrief.keyArguments.map((arg, idx) => (
                          <div key={idx} className="bg-zinc-950 p-4 rounded-xl border border-zinc-850 flex gap-4 items-start">
                            <div className="w-6 h-6 rounded-full bg-indigo-500/10 text-indigo-400 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                              0{idx + 1}
                            </div>
                            <p className="text-sm text-zinc-300 leading-relaxed">{arg}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Opposition Counter-Arguments & Rebuttals */}
                    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-xl">
                      <h3 className="text-xs font-bold uppercase tracking-widest text-amber-400 mb-4 flex items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4" />
                        Anticipated Opposition &amp; Defensive Rebuttals
                      </h3>

                      <div className="space-y-4">
                        {debateBrief.counterArguments.map((item, idx) => (
                          <div key={idx} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="bg-zinc-950/40 p-4 rounded-xl border border-zinc-850 space-y-1">
                              <span className="text-[9px] uppercase tracking-wider text-red-400 font-mono font-bold block">
                                Opposition Objection
                              </span>
                              <p className="text-xs text-zinc-400 leading-relaxed italic">
                                "{item.opposingClaim}"
                              </p>
                            </div>
                            
                            <div className="bg-indigo-950/10 p-4 rounded-xl border border-indigo-900/30 space-y-1">
                              <span className="text-[9px] uppercase tracking-wider text-emerald-400 font-mono font-bold block">
                                Recommended Rebuttal Track
                              </span>
                              <p className="text-xs text-zinc-300 leading-relaxed font-medium">
                                {item.rebuttal}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Right: Speaking Notes / Podium Cards */}
                  <div className="lg:col-span-4 bg-zinc-950 border border-zinc-800 rounded-xl p-6 shadow-xl flex flex-col justify-between">
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-400 mb-4 flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse" />
                        Podium Speaking Notes
                      </h3>

                      <div className="space-y-4">
                        {debateBrief.speakingNotes.map((note, idx) => {
                          let label = "Opening Anchor";
                          if (idx === 1) label = "Statistical Context";
                          if (idx === 2) label = "Peroration / Closing";
                          return (
                            <div key={idx} className="bg-zinc-900/60 p-4 rounded-xl border border-zinc-800 space-y-1">
                              <span className="text-[9px] uppercase tracking-widest text-zinc-500 font-mono font-bold block">
                                {label}
                              </span>
                              <p className="text-xs text-zinc-300 leading-relaxed font-sans font-medium">
                                {note}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="pt-6 border-t border-zinc-900 bg-zinc-950 text-[10px] text-zinc-500 text-center uppercase tracking-wider leading-relaxed">
                      💡 These talking notes are generated dynamically using the active docket’s fiscal, audit, and sentiment indices.
                    </div>
                  </div>

                </div>
              )}
            </div>
          )}

          {/* ==================== TAB 4: LEGAL DRAFTING ==================== */}
          {activeTab === 'drafting' && (
            <div className="space-y-6 animate-fade-in" id="view-legal-drafting">
              {userProfile?.role === 'citizen' && (
                <div className="bg-amber-500/10 border border-amber-500/20 p-4 rounded-xl flex gap-3 text-xs text-amber-300">
                  <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="font-semibold block">Public Citizen view-only clearance</strong>
                    As a registered public constituent, you are in sandbox mode. You can simulate drafts or amendments, but official submission to the parliament docket is disabled.
                  </div>
                </div>
              )}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Left side: Instructions and Draft input */}
                <div className="lg:col-span-6 bg-zinc-900 border border-zinc-800 rounded-xl p-6 flex flex-col justify-between shadow-xl" id="drafting-inputs-card">
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h2 className="text-sm font-semibold text-zinc-200">Legal Drafting Studio</h2>
                      <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono">Drafter Engine</span>
                    </div>

                    {/* Topic Input */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase font-mono tracking-wider text-zinc-500 font-bold block">
                        Target Legislative Section / Topic
                      </label>
                      <input
                        type="text"
                        value={draftTopic}
                        onChange={(e) => setDraftTopic(e.target.value)}
                        placeholder="e.g., HB-402 Amendment - Section 4.2 Property Safeguards"
                        className="w-full bg-zinc-950 border border-zinc-800 hover:border-zinc-750 focus:border-indigo-500 text-zinc-200 rounded-lg p-3 text-xs focus:outline-none"
                      />
                    </div>

                    {/* Instructions Input */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase font-mono tracking-wider text-zinc-500 font-bold block">
                        Drafting or Simplification Instructions
                      </label>
                      <textarea
                        value={draftingInstructions}
                        onChange={(e) => setDraftingInstructions(e.target.value)}
                        placeholder="e.g., Draft an amendment to clarify property owners have the right to request judicial review on compensation rates..."
                        className="w-full h-28 bg-zinc-950 border border-zinc-800 hover:border-zinc-750 focus:border-indigo-500 text-zinc-300 rounded-lg p-3 text-xs focus:outline-none resize-none leading-relaxed"
                      />
                    </div>

                    {/* Existing Draft (Optional) */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase font-mono tracking-wider text-zinc-500 font-bold block">
                        Existing Statutory Text to Refine (Optional)
                      </label>
                      <textarea
                        value={existingDraftText}
                        onChange={(e) => setExistingDraftText(e.target.value)}
                        placeholder="Paste any existing clause that you want the AI to refine, audit, or simplify..."
                        className="w-full h-24 bg-zinc-950 border border-zinc-800 hover:border-zinc-750 focus:border-indigo-500 text-zinc-300 rounded-lg p-3 text-xs font-mono focus:outline-none resize-none leading-relaxed"
                      />
                    </div>
                  </div>

                  <div className="pt-6 border-t border-zinc-950 mt-6">
                    <button
                      onClick={runLegalDrafting}
                      disabled={isDrafting || !draftingInstructions.trim()}
                      className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 disabled:text-zinc-500 disabled:cursor-not-allowed rounded-lg text-xs font-semibold text-white tracking-wider uppercase transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_20px_rgba(79,70,229,0.3)]"
                    >
                      {isDrafting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin text-white" />
                          <span>Generating Legislative Drafting Amendments...</span>
                        </>
                      ) : (
                        <>
                          <PenTool className="w-4 h-4 text-white" />
                          <span>Draft / Revise Legal Language</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Right side: Drafting Outputs */}
                <div className="lg:col-span-6 flex flex-col gap-6" id="drafting-outputs-container">
                  {isDrafting ? (
                    <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-12 text-center shadow-xl space-y-4 flex-1 flex flex-col justify-center">
                      <Loader2 className="w-8 h-8 animate-spin text-indigo-500 mx-auto" />
                      <div>
                        <h4 className="text-sm font-semibold text-zinc-300">Auditing Statutory Compliance</h4>
                        <p className="text-xs text-zinc-500 mt-1">Drafting formal code standards and formatting public explanations...</p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-6 flex-1 flex flex-col justify-between">
                      {/* Formatted Bill Text Output */}
                      <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-6 shadow-xl flex-1 flex flex-col">
                        <div className="flex justify-between items-center mb-3">
                          <span className="text-[10px] font-mono text-indigo-400 font-bold bg-indigo-500/5 px-2 py-0.5 rounded border border-indigo-500/10 uppercase tracking-widest">
                            Official Legislative Draft Output
                          </span>
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(draftResult.draftedText);
                            }}
                            className="text-[9px] text-zinc-500 hover:text-zinc-300 border border-zinc-850 rounded px-2 py-0.5 hover:bg-zinc-900"
                          >
                            Copy Draft
                          </button>
                        </div>

                        <div className="flex-1 bg-zinc-900/50 p-4 rounded-lg border border-zinc-900 overflow-y-auto max-h-56">
                          <pre className="text-xs text-zinc-200 font-mono whitespace-pre-wrap leading-relaxed">
                            {draftResult.draftedText}
                          </pre>
                        </div>
                      </div>

                      {/* Plain English Translation */}
                      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 shadow-xl space-y-2">
                        <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest font-bold block">
                          Plain English Translation (Newsletter Ready)
                        </span>
                        <p className="text-xs text-zinc-400 leading-relaxed italic">
                          "{draftResult.plainEnglishExplanation}"
                        </p>
                      </div>

                      {/* Audit Warnings */}
                      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 shadow-xl space-y-2.5">
                        <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest font-bold block">
                          Drafting Compliance &amp; Audit Comments
                        </span>
                        
                        <div className="space-y-2">
                          {draftResult.auditComments.map((comment, idx) => (
                            <div key={idx} className="flex gap-2 items-start text-xs text-zinc-400 leading-relaxed">
                              <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                              <span>{comment}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

              </div>
            </div>
          )}

          {/* ==================== TAB 5: GRIEVANCE CLASSIFIER ==================== */}
          {activeTab === 'grievance' && (
            <div className="space-y-6 animate-fade-in" id="view-grievance-classifier">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Left side: Letter Paste & Analysis */}
                <div className="lg:col-span-6 bg-zinc-900 border border-zinc-800 rounded-xl p-6 flex flex-col justify-between shadow-xl" id="grievance-inputs-card">
                  <div>
                    <div className="flex justify-between items-center mb-4">
                      <h2 className="text-sm font-semibold text-zinc-200">Citizen Correspondence Classifier</h2>
                      <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono">Grievance Hub</span>
                    </div>

                    <div className="space-y-4">
                      {/* Sample letters selector */}
                      <div className="space-y-1">
                        <label className="text-[9px] uppercase font-mono tracking-wider text-zinc-500 font-bold block">
                          Load Typical Grievance Samples
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            onClick={() => {
                              setGrievanceText(`Dear Rep. Sterling,\nOur public libraries in the south county are facing severe budget cuts starting next month. Several after-school programs are scheduled to be closed. Our children rely on these libraries for stable internet access and safe homework supervision. This policy is short-sighted and hurts low-income student equity.\nSincerely, Mary Chen`);
                            }}
                            className="bg-zinc-950 hover:bg-zinc-900 border border-zinc-850 p-2 rounded text-left text-[10px] text-zinc-400 hover:text-zinc-200 truncate"
                          >
                            Chen: Library Program Cuts
                          </button>
                          <button
                            onClick={() => {
                              setGrievanceText(`Dear Representative Sterling,\nThe high-voltage substation being proposed adjacent to the botanical reservation in the West District represents an existential threat to our conservation easements. Our birds and unique regional flora are going to experience radiation and land degradation. We ask you to table this easement proposal immediately!\nSincerely, David Vance`);
                            }}
                            className="bg-zinc-950 hover:bg-zinc-900 border border-zinc-850 p-2 rounded text-left text-[10px] text-zinc-400 hover:text-zinc-200 truncate"
                          >
                            Vance: Grid Station Safeguards
                          </button>
                        </div>
                      </div>

                      {/* Grievance Input Text Area */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] uppercase font-mono tracking-wider text-zinc-500 font-bold block">
                          Constituent Letter / Correspondence Text
                        </label>
                        <textarea
                          value={grievanceText}
                          onChange={(e) => setGrievanceText(e.target.value)}
                          placeholder="Paste the raw text of a constituent email, letter, or petition message here..."
                          className="w-full h-72 bg-zinc-950 border border-zinc-800 hover:border-zinc-750 focus:border-indigo-500 text-zinc-300 rounded-lg p-4 text-xs focus:outline-none resize-none leading-relaxed shadow-inner font-sans"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-zinc-950 mt-6">
                    <button
                      onClick={runGrievanceClassification}
                      disabled={isClassifying || !grievanceText.trim()}
                      className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 disabled:text-zinc-500 disabled:cursor-not-allowed rounded-lg text-xs font-semibold text-white tracking-wider uppercase transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_20px_rgba(79,70,229,0.3)]"
                    >
                      {isClassifying ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin text-white" />
                          <span>Extracting Key Issues &amp; Department Routing...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4 text-white" />
                          <span>Process &amp; Route Grievance</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Right side: Classification outputs */}
                <div className="lg:col-span-6 flex flex-col gap-6 font-sans" id="grievance-outputs-card">
                  {isClassifying ? (
                    <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-12 text-center shadow-xl space-y-4 flex-1 flex flex-col justify-center">
                      <Loader2 className="w-8 h-8 animate-spin text-indigo-500 mx-auto" />
                      <div>
                        <h4 className="text-sm font-semibold text-zinc-300">Evaluating Priority Levels</h4>
                        <p className="text-xs text-zinc-500 mt-1">Generating diplomatic official correspondence draft...</p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-6 flex-1 flex flex-col justify-between">
                      {/* Classification Metrics Grid */}
                      <div className="grid grid-cols-3 gap-4" id="grievance-metrics">
                        <div className="bg-zinc-950 border border-zinc-850 p-3 rounded-xl">
                          <span className="text-[9px] uppercase tracking-wider text-zinc-500 font-mono font-bold block mb-1">
                            Assigned Dept.
                          </span>
                          <span className="text-xs text-indigo-400 font-semibold truncate block">
                            {grievanceAnalysis.category}
                          </span>
                        </div>
                        <div className="bg-zinc-950 border border-zinc-850 p-3 rounded-xl">
                          <span className="text-[9px] uppercase tracking-wider text-zinc-500 font-mono font-bold block mb-1">
                            Sentiment Intensity
                          </span>
                          <span className={`text-xs font-bold font-mono ${
                            grievanceAnalysis.sentiment.includes('FRUSTRATED') || grievanceAnalysis.sentiment.includes('URGENT') ? 'text-red-400' : 'text-amber-400'
                          }`}>
                            {grievanceAnalysis.sentiment}
                          </span>
                        </div>
                        <div className="bg-zinc-950 border border-zinc-850 p-3 rounded-xl">
                          <span className="text-[9px] uppercase tracking-wider text-zinc-500 font-mono font-bold block mb-1">
                            Urgency Ranking
                          </span>
                          <span className={`text-xs font-bold font-mono flex items-center gap-1 ${
                            grievanceAnalysis.urgency === 'HIGH' ? 'text-red-400' : 'text-amber-400'
                          }`}>
                            <span className={`w-2 h-2 rounded-full ${grievanceAnalysis.urgency === 'HIGH' ? 'bg-red-500' : 'bg-amber-500'}`}></span>
                            {grievanceAnalysis.urgency}
                          </span>
                        </div>
                      </div>

                      {/* Key Extracted Issues */}
                      <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 shadow-xl">
                        <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest font-bold block mb-2">
                          AI Extracted Core Issues
                        </span>
                        
                        <div className="space-y-2">
                          {grievanceAnalysis.keyIssues.map((issue, idx) => (
                            <div key={idx} className="flex gap-2 items-start text-xs text-zinc-300">
                              <span className="text-indigo-400 shrink-0 font-bold">•</span>
                              <span>{issue}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Official Draft Response */}
                      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 shadow-xl flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-center mb-2">
                            <span className="text-[9px] font-mono text-indigo-400 font-bold uppercase tracking-widest">
                              Official Response Draft (Hon. S. Sterling)
                            </span>
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(grievanceAnalysis.draftResponse);
                              }}
                              className="text-[9px] text-zinc-500 hover:text-zinc-300 border border-zinc-800 rounded px-2 py-0.5 hover:bg-zinc-950"
                            >
                              Copy Reply
                            </button>
                          </div>

                          <textarea
                            value={grievanceAnalysis.draftResponse}
                            onChange={(e) => setGrievanceAnalysis({ ...grievanceAnalysis, draftResponse: e.target.value })}
                            className="w-full h-48 bg-zinc-950 border border-zinc-850 focus:border-indigo-500 text-zinc-300 p-4 rounded-lg text-xs font-sans leading-relaxed resize-none focus:outline-none"
                          />
                        </div>

                        <p className="text-[10px] text-zinc-500 leading-relaxed italic border-t border-zinc-950 pt-2 mt-2">
                          ⚠️ Repply is structured under standard administrative etiquette protocols. Feel free to refine spelling or personal coordinates before emailing.
                        </p>
                      </div>
                    </div>
                  )}
                </div>

              </div>
            </div>
          )}

          {/* ==================== TAB 6: ADMIN CONTROL PANEL ==================== */}
          {activeTab === 'admin' && userProfile?.role === 'admin' && (
            <div className="space-y-6 animate-fade-in" id="view-admin-control">
              <div className="border-b border-zinc-800 pb-5">
                <h2 className="text-xl font-semibold text-zinc-100 flex items-center gap-2">
                  <Shield className="w-5 h-5 text-purple-400" />
                  LEXIS SECURE CONTROL TOWER
                </h2>
                <p className="text-xs text-zinc-400 mt-1">
                  Configure security parameters, manage access duration, and observe database telemetry.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Configuration Card */}
                <div className="lg:col-span-5 bg-zinc-950 border border-zinc-850 p-6 rounded-xl space-y-6 shadow-xl">
                  <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-purple-400 flex items-center gap-1.5">
                    <Settings className="w-4 h-4" /> Security Parameters
                  </h3>

                  {/* Session Timer setting */}
                  <div className="space-y-2">
                    <label className="text-[11px] font-semibold text-zinc-300 block">
                      Inactive Session Duration (Seconds)
                    </label>
                    <div className="flex items-center gap-2">
                      <input 
                        type="number"
                        min="30"
                        max="3600"
                        value={sessionTimeoutSeconds}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setSessionTimeoutSeconds(val);
                          setSecondsRemaining(val);
                          setLastActivityTime(Date.now());
                          addAdminLog(`Inactivity timeout changed to ${val}s`, 'CONFIG_UPDATE');
                        }}
                        className="bg-zinc-900 border border-zinc-800 text-zinc-100 p-2 rounded-lg text-xs w-28 text-center focus:outline-none focus:border-purple-500"
                      />
                      <span className="text-[11px] text-zinc-500 font-mono">
                        (~{Math.round(sessionTimeoutSeconds / 60)}m)
                      </span>
                    </div>
                    <p className="text-[10px] text-zinc-500 leading-relaxed">
                      Automatically signs user out if idle.
                    </p>
                  </div>

                  {/* Database Status indicator */}
                  <div className="space-y-3 pt-4 border-t border-zinc-900/50">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-zinc-400">Firestore Database Cluster:</span>
                      <span className="flex items-center gap-1.5 text-emerald-400 font-mono font-bold">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        ONLINE
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-zinc-400">Database Location:</span>
                      <span className="font-mono text-zinc-400 font-bold">us-central1</span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-zinc-400">Security Rules Validation:</span>
                      <span className="text-indigo-400 font-mono">FIRESTORE.RULES (SECURE)</span>
                    </div>
                  </div>

                  {/* Role Swapping demo for easy testing */}
                  <div className="pt-5 border-t border-zinc-900/50 space-y-3">
                    <h4 className="text-[11px] font-semibold text-zinc-300">Fast-Pass Role Emulator</h4>
                    <p className="text-[10px] text-zinc-500">
                      Instantly toggle roles to test adaptive dashboards:
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <button 
                        onClick={() => {
                          setUserProfile(prev => prev ? { ...prev, role: 'representative' } : null);
                          addAdminLog('Role emulated: Representative', 'ROLE_SWAP');
                        }}
                        className={`text-[10px] py-1.5 rounded border transition-all ${
                          userProfile?.role === 'representative'
                            ? 'bg-indigo-900/30 text-indigo-300 border-indigo-700/50'
                            : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-zinc-200'
                        }`}
                      >
                        Representative (REP)
                      </button>
                      <button 
                        onClick={() => {
                          setUserProfile(prev => prev ? { ...prev, role: 'legal_auditor' } : null);
                          addAdminLog('Role emulated: Legal Auditor', 'ROLE_SWAP');
                        }}
                        className={`text-[10px] py-1.5 rounded border transition-all ${
                          userProfile?.role === 'legal_auditor'
                            ? 'bg-blue-900/30 text-blue-300 border-blue-700/50'
                            : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-zinc-200'
                        }`}
                      >
                        Legal Auditor (AUD)
                      </button>
                      <button 
                        onClick={() => {
                          setUserProfile(prev => prev ? { ...prev, role: 'citizen' } : null);
                          addAdminLog('Role emulated: Public Citizen', 'ROLE_SWAP');
                        }}
                        className={`text-[10px] py-1.5 rounded border transition-all ${
                          userProfile?.role === 'citizen'
                            ? 'bg-zinc-800 text-zinc-300 border-zinc-700 font-medium'
                            : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-zinc-200'
                        }`}
                      >
                        Public Citizen (CIT)
                      </button>
                      <button 
                        onClick={() => {
                          setUserProfile(prev => prev ? { ...prev, role: 'admin' } : null);
                          addAdminLog('Role emulated: Administrator', 'ROLE_SWAP');
                        }}
                        className={`text-[10px] py-1.5 rounded border transition-all ${
                          userProfile?.role === 'admin'
                            ? 'bg-purple-900/30 text-purple-300 border-purple-700/50'
                            : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-zinc-200'
                        }`}
                      >
                        Admin (ADM)
                      </button>
                    </div>
                  </div>
                </div>

                {/* Audit Logs Telemetry Card */}
                <div className="lg:col-span-7 bg-zinc-950 border border-zinc-850 p-6 rounded-xl space-y-4 shadow-xl flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-purple-400 flex items-center gap-1.5">
                        <Server className="w-4 h-4" /> System Telemetry &amp; Audit Logs
                      </h3>
                      <button 
                        onClick={() => {
                          setAdminLogs([]);
                          addAdminLog('Telemetry log clear initiated', 'CLEARED');
                        }}
                        className="text-[10px] text-zinc-500 hover:text-zinc-300 border border-zinc-850 px-2 py-0.5 rounded bg-zinc-900/40 cursor-pointer"
                      >
                        Clear Streams
                      </button>
                    </div>

                    <div className="bg-zinc-900/30 border border-zinc-900 rounded-lg p-3 h-[320px] overflow-y-auto space-y-2.5 font-mono">
                      {adminLogs.length === 0 ? (
                        <div className="text-center text-zinc-600 text-xs py-12">
                          No active logs. Clear streams completed.
                        </div>
                      ) : (
                        adminLogs.map((log) => (
                          <div key={log.id} className="text-[11px] flex items-start gap-2.5 border-b border-zinc-950/40 pb-2">
                            <span className="text-zinc-600 shrink-0">[{log.timestamp}]</span>
                            <span className="text-zinc-300 flex-1">{log.event}</span>
                            <span className={`text-[10px] px-1.5 py-0.2 rounded font-bold shrink-0 ${
                              log.status === 'SUCCESS' || log.status === 'GREEN' || log.status === 'ONLINE'
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/10'
                                : log.status === 'ROLE_SWAP' || log.status === 'CONFIG_UPDATE'
                                ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/10'
                                : 'bg-amber-500/10 text-amber-400 border border-amber-500/10'
                            }`}>
                              {log.status}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="text-[11px] text-zinc-500 bg-zinc-900/20 border border-zinc-900 p-3 rounded-lg leading-relaxed mt-4">
                    💡 **Security Standard**: Every action in this container operates through state preservation or Firestore read-write constraints.
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* ==================== TAB 7: APP SETTINGS ==================== */}
          {activeTab === 'settings' && (
            <div className="space-y-6 animate-fade-in" id="view-settings">
              <SettingsPanel />
            </div>
          )}

        </div>
      </main>

      {/* 3. PERSISTENT RIGHT PANEL: AI RESEARCH ASSISTANT */}
      <section className="w-80 bg-zinc-950 border-l border-zinc-800 flex flex-col justify-between h-screen shrink-0" id="ai-research-panel">
        
        {/* Chat Title / Header */}
        <div className="p-4 border-b border-zinc-800 flex items-center justify-between bg-zinc-950">
          <h3 className="font-semibold text-xs uppercase tracking-widest flex items-center gap-1.5 text-zinc-300">
            <span className="text-indigo-400 animate-pulse">✦</span>
            Lexis Research Assistant
          </h3>
          <span className="text-[9px] bg-indigo-900/40 text-indigo-300 px-1.5 py-0.5 rounded border border-indigo-500/15 font-mono">
            v2.5
          </span>
        </div>

        {/* Chat Message History area */}
        <div className="flex-1 p-4 overflow-y-auto space-y-4" id="chat-messages-area">
          {chatMessages.map((msg) => {
            if (msg.role === 'system') {
              return (
                <div key={msg.id} className="bg-zinc-900/60 p-3 rounded-lg text-xs border border-zinc-850 text-zinc-400 leading-relaxed relative">
                  <div className="text-[8px] uppercase tracking-wider text-indigo-400 font-mono font-bold mb-1">
                    System Intelligence Index
                  </div>
                  {msg.content}
                </div>
              );
            }
            
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex flex-col max-w-[85%] ${isUser ? 'ml-auto items-end' : 'mr-auto items-start'}`}
              >
                <div className={`text-[9px] font-mono font-bold mb-1 ${isUser ? 'text-zinc-500' : 'text-indigo-400'}`}>
                  {isUser ? 'YOU' : 'AI DRAFTER'} • {msg.timestamp}
                </div>
                <div
                  className={`p-3 rounded-xl text-xs leading-relaxed ${
                    isUser
                      ? 'bg-indigo-600 text-white rounded-br-none'
                      : 'bg-zinc-900 text-zinc-200 border border-zinc-850 rounded-bl-none'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            );
          })}
          
          {isChatting && (
            <div className="flex flex-col mr-auto max-w-[80%] space-y-1">
              <span className="text-[9px] font-mono text-indigo-400 font-bold uppercase tracking-wider animate-pulse">
                Assistant Compiling...
              </span>
              <div className="bg-zinc-900 border border-zinc-850 p-3 rounded-xl rounded-bl-none flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce"></span>
                <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce delay-100"></span>
                <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce delay-200"></span>
              </div>
            </div>
          )}
          
          <div ref={chatBottomRef} />
        </div>

        {/* Suggestion Prompts Context Area */}
        <div className="px-4 py-2 border-t border-zinc-900/80 bg-zinc-950 space-y-2">
          <span className="text-[8px] font-mono text-zinc-500 uppercase tracking-widest font-bold block">
            Context Suggestions ({activeTab})
          </span>
          <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
            {getTabSuggestions().map((s, idx) => (
              <button
                key={idx}
                onClick={() => handleSuggestionClick(s)}
                className="bg-zinc-900 hover:bg-zinc-850 text-zinc-400 hover:text-zinc-200 text-[10px] text-left px-2 py-1 rounded border border-zinc-800 transition-colors duration-150 truncate max-w-full"
                title={s}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Chat input form container */}
        <div className="p-4 border-t border-zinc-800 bg-zinc-950">
          <form onSubmit={handleChatSubmit} className="relative">
            <input
              id="chat-input-bar"
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ask about docket, laws..."
              className="w-full bg-zinc-900 border border-zinc-850 hover:border-zinc-800 focus:border-indigo-500 rounded-lg py-2.5 pl-3.5 pr-10 text-xs focus:outline-none text-zinc-100 placeholder-zinc-500 font-sans"
            />
            
            <button
              type="submit"
              disabled={isChatting || !chatInput.trim()}
              className="absolute right-2.5 top-2 text-zinc-500 hover:text-indigo-400 disabled:text-zinc-700 disabled:cursor-not-allowed transition-colors duration-150"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
          
          <div className="flex justify-between items-center mt-2.5 px-1 text-[9px] text-zinc-600 font-mono select-none">
            <span>Powered by Gemini 2.5 Flash</span>
            <span className="bg-zinc-900 px-1 rounded">⌘ K to focus</span>
          </div>
        </div>

      </section>

      {/* Side-by-Side Compare Bills Modal */}
      <CompareBillsModal
        isOpen={isCompareOpen}
        onClose={() => setIsCompareOpen(false)}
        availableBills={getAvailableBillsForComparison()}
        defaultBill1Id={activeBillId}
        defaultBill2Id={PRELOADED_BILLS.find(b => b.id !== activeBillId)?.id || 'sb-112'}
      />

      {/* Session Inactivity Timeout Warning Toast */}
      {showTimeoutWarning && (
        <div className="fixed bottom-6 right-[350px] z-50 bg-amber-950/95 border border-amber-500/40 p-4 rounded-xl shadow-[0_4px_30px_rgba(0,0,0,0.6)] backdrop-blur-md max-w-xs animate-bounce" id="session-warning-toast">
          <div className="flex gap-3">
            <Clock className="w-5 h-5 text-amber-400 shrink-0 mt-0.5 animate-spin" style={{ animationDuration: '6s' }} />
            <div>
              <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider font-mono">Session Expiring</h4>
              <p className="text-[11px] text-amber-200/80 mt-1 leading-relaxed">
                Workspace session closing in <strong className="text-white font-mono">{secondsRemaining}s</strong> due to idle state.
              </p>
              <button
                onClick={() => {
                  setLastActivityTime(Date.now());
                  setSecondsRemaining(sessionTimeoutSeconds);
                  setShowTimeoutWarning(false);
                  addAdminLog('Inactivity timer refreshed', 'RENEW');
                }}
                className="mt-2 px-3 py-1 bg-amber-600 hover:bg-amber-500 text-white rounded text-[10px] font-bold tracking-wider uppercase cursor-pointer"
              >
                Keep Session Alive
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Keyboard Shortcut HUD Toast */}
      {shortcutToast.visible && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[100] bg-zinc-950/95 border border-zinc-800 text-indigo-400 font-mono text-[11px] font-bold px-5 py-2.5 rounded-full shadow-[0_10px_40px_rgba(0,0,0,0.8)] flex items-center gap-2.5 animate-fade-in backdrop-blur-md" id="shortcut-toast">
          <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse shrink-0" />
          <span className="tracking-widest">{shortcutToast.message}</span>
        </div>
      )}

    </div>
  );
}
