

import { initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDyU6Gxnqwckh3zGsRuXv3974-kFE-6Aug",
  authDomain: "event-organizer-7932e.firebaseapp.com",
  projectId: "event-organizer-7932e",
  storageBucket: "event-organizer-7932e.firebasestorage.app",
  messagingSenderId: "796513000039",
  appId: "1:796513000039:web:8b1cbe6c4f495e7d3c92c2"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
console.log("Firebase initialized:", app);
export const auth = getAuth(app);
console.log("Auth initialized:", auth);
export const db = getFirestore(app);
console.log("Firestore initialized:", db);