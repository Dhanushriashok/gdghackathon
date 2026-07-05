import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Configuration from firebase-applet-config.json
const firebaseConfig = {
  apiKey: "AIzaSyAxR0DYOigVroD3WXI4g7zD76KR9aJ60Xo",
  authDomain: "gen-lang-client-0633067571.firebaseapp.com",
  projectId: "gen-lang-client-0633067571",
  storageBucket: "gen-lang-client-0633067571.firebasestorage.app",
  messagingSenderId: "428302059265",
  appId: "1:428302059265:web:3c003005bc43df39b3fd00"
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);
export const db = getFirestore(app);
