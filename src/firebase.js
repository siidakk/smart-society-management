

import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth"; // <--- ADD THIS

const firebaseConfig = {
  // ... your existing config
    apiKey: "AIzaSyA0W3n5WuH8rReIcWFQgTW_kM2vceR3p0E",
  authDomain: "smartsociety-774ff.firebaseapp.com",
  projectId: "smartsociety-774ff",
  storageBucket: "smartsociety-774ff.firebasestorage.app",
  messagingSenderId: "330678648643",
  appId: "1:330678648643:web:44f9a5ef4d90e4fd8939f6",
  measurementId: "G-ZKS8EGE6WE"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app); // <--- ADD THIS