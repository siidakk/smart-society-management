import { initializeApp } from "firebase/app";
// 1. Add this line to import the Firestore database tool
import { getFirestore } from "firebase/firestore"; 

const firebaseConfig = {
  apiKey: "AIzaSyA0W3n5WuH8rReIcWFQgTW_kM2vceR3p0E",
  authDomain: "smartsociety-774ff.firebaseapp.com",
  projectId: "smartsociety-774ff",
  storageBucket: "smartsociety-774ff.firebasestorage.app",
  messagingSenderId: "330678648643",
  appId: "1:330678648643:web:44f9a5ef4d90e4fd8939f6",
  measurementId: "G-ZKS8EGE6WE"
};

// 2. Initialize the Firebase App
const app = initializeApp(firebaseConfig);

// 3. Initialize Firestore and EXPORT 'db' so App.js can see it
export const db = getFirestore(app);