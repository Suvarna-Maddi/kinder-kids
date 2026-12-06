import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import { getAuth, setPersistence, browserLocalPersistence, type Auth } from "firebase/auth";
import {
  initializeFirestore,
  getFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  type Firestore,
} from "firebase/firestore";

// Public Firebase Web Client SDK configuration (env vars override defaults when configured).
// Note: Firebase web client config identifies the project on Google servers and is safe to
// ship in browser bundles; access control is enforced by Firestore Security Rules.
const PUBLIC_FALLBACK_FIREBASE_CONFIG = {
  apiKey: "AIzaSyDXAQOPt7LMXvTAGc7FwoMP8yqwqDlJ8Nw",
  authDomain: "kinderkidsspace-1c2ca.firebaseapp.com",
  projectId: "kinderkidsspace-1c2ca",
  storageBucket: "kinderkidsspace-1c2ca.firebasestorage.app",
  messagingSenderId: "800353966237",
  appId: "1:800353966237:web:6cbca516cf2617e7571c74",
  measurementId: "G-9Q3ELTQFC8",
};

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || PUBLIC_FALLBACK_FIREBASE_CONFIG.apiKey,
  authDomain:
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || PUBLIC_FALLBACK_FIREBASE_CONFIG.authDomain,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || PUBLIC_FALLBACK_FIREBASE_CONFIG.projectId,
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || PUBLIC_FALLBACK_FIREBASE_CONFIG.storageBucket,
  messagingSenderId:
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID ||
    PUBLIC_FALLBACK_FIREBASE_CONFIG.messagingSenderId,
  appId: import.meta.env.VITE_FIREBASE_APP_ID || PUBLIC_FALLBACK_FIREBASE_CONFIG.appId,
  measurementId:
    import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || PUBLIC_FALLBACK_FIREBASE_CONFIG.measurementId,
};

// Initialize Firebase safely (prevents duplicate-app & SSR/HMR crashes)
let app: FirebaseApp;
try {
  app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
} catch (err) {
  console.error("Firebase app initialization error:", err);
  app = initializeApp(PUBLIC_FALLBACK_FIREBASE_CONFIG, "kinderkidsspace-fallback");
}

let authInstance: Auth;
try {
  authInstance = getAuth(app);
} catch (err) {
  console.error("Firebase Auth initialization error:", err);
  const fallbackApp =
    getApps().find((a) => a.name === "kinderkidsspace-fallback") ||
    initializeApp(PUBLIC_FALLBACK_FIREBASE_CONFIG, "kinderkidsspace-fallback");
  authInstance = getAuth(fallbackApp);
}

export const auth = authInstance;

let dbInstance: Firestore;
if (typeof window !== "undefined") {
  setPersistence(auth, browserLocalPersistence).catch(console.error);

  try {
    // Enable offline persistence and multi-tab synchronization
    dbInstance = initializeFirestore(app, {
      localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
    });
  } catch {
    // Fallback if Firestore was already initialized (e.g. HMR or multi-bundle hydration)
    dbInstance = getFirestore(app);
  }
} else {
  // SSR fallback
  dbInstance = getFirestore(app);
}

export const db = dbInstance;
