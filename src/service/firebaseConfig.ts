import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyC2t6Y8oSF0WJhvg5r9J186nTzUcybKwI4",
  authDomain: "teslafitness-14ff1.firebaseapp.com",
  projectId: "teslafitness-14ff1",
  storageBucket: "teslafitness-14ff1.firebasestorage.app",
  messagingSenderId: "103848322786",
  appId: "1:103848322786:web:1da6c0c3902f689ef760bb"
};

// ТОВА Е ВАЖНОТО: Проверява дали Firebase вече е зареден
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;