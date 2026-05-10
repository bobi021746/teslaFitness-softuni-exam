import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Твоите ключове от снимка 94734e7a
const firebaseConfig = {
  apiKey: "AIzaSyC2t6Y8oSF0WJhvg5r9J186nTzUcybKwI4",
  authDomain: "teslafitness-14ff1.firebaseapp.com",
  projectId: "teslafitness-14ff1",
  storageBucket: "teslafitness-14ff1.firebasestorage.app",
  messagingSenderId: "103848322786",
  appId: "1:103848322786:web:1da6c0c3902f689ef760bb"
};

// Инициализираме Firebase
const app = initializeApp(firebaseConfig);

// Експортираме услугите, за да ги ползваме в екраните
export const auth = getAuth(app);
export const db = getFirestore(app);