import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getDatabase } from 'firebase/database';
const firebaseConfig = {
  apiKey: "AIzaSyCSuzTIoi0Q4X1YReV-fUqjJqsh-Qf0bGs",
  authDomain: "cupworld2-8a41b.firebaseapp.com",
  projectId: "cupworld2-8a41b",
  storageBucket: "cupworld2-8a41b.firebasestorage.app",
  messagingSenderId: "781200899296",
  appId: "1:781200899296:web:ed3163bb2a4e998fce6485"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const rtdb = getDatabase(app); 