import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Firebase configuration from environment variables
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || "AIzaSyAnwn3PcfDAWK9FA9f1n_fWxXWfq2GcdLA",
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || "anuga-e6a2a.firebaseapp.com",
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || "anuga-e6a2a",
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || "anuga-e6a2a.firebasestorage.app",
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "1052302450046",
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || "1:1052302450046:web:f2579466ee146dc93aa72f",
  // Web client ID for Google Sign-In
  webClientId: process.env.EXPO_PUBLIC_FIREBASE_WEB_CLIENT_ID || "your-web-client-id.googleusercontent.com"
};

// Validate critical configuration
if (!firebaseConfig.apiKey || !firebaseConfig.projectId) {
  console.warn('Firebase configuration incomplete. Some features may not work properly.');
  console.warn('Please check your .env file and ensure all required Firebase variables are set.');
}

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Auth
const auth = getAuth(app);

// Initialize Firestore
const firestore = getFirestore(app);

// Google Auth Provider
const googleProvider = new GoogleAuthProvider();
googleProvider.addScope('profile');
googleProvider.addScope('email');
googleProvider.addScope('profile');
googleProvider.addScope('email');

export { auth, firestore, googleProvider, firebaseConfig };
export default app;