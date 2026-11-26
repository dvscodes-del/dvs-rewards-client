import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyDtNVFVgjXq_v3zplt7nxNEkl67Waa1PxM",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "dvscliente-44e6f.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "dvscliente-44e6f",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "dvscliente-44e6f.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "396071523419",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:396071523419:web:728b2c03e3517f22561b7e",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-HNN9YDMEQT"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

export const db = getFirestore(app);
export default app;
