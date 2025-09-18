/**
 * 🔧 Application Configuration
 * Centralized configuration management using environment variables
 */

// Development settings
export const isDevelopment = process.env.NODE_ENV === 'development';
export const isProduction = process.env.NODE_ENV === 'production';
export const demoMode = process.env.EXPO_PUBLIC_DEMO_MODE === 'true';
export const mockApis = process.env.EXPO_PUBLIC_MOCK_APIS === 'true';

// Firebase Configuration
export const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || "",
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || "",
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || "",
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || "",
  webClientId: process.env.EXPO_PUBLIC_FIREBASE_WEB_CLIENT_ID || ""
};

// Dialogflow Configuration
export const dialogflowConfig = {
  projectId: process.env.EXPO_PUBLIC_DIALOGFLOW_PROJECT_ID || 'demo-project',
  sessionId: process.env.EXPO_PUBLIC_DIALOGFLOW_SESSION_ID || 'default-session',
  languageCode: process.env.EXPO_PUBLIC_DIALOGFLOW_LANGUAGE_CODE || 'hi',
  accessToken: process.env.DIALOGFLOW_ACCESS_TOKEN || null
};

// API Keys (Optional integrations)
export const apiKeys = {
  openai: process.env.OPENAI_API_KEY || null,
  gemini: process.env.GEMINI_API_KEY || null,
  shipping: process.env.SHIPPING_API_KEY || null,
  amazon: process.env.AMAZON_API_KEY || null,
  flipkart: process.env.FLIPKART_API_KEY || null,
  etsy: process.env.ETSY_API_KEY || null
};

// Analytics Configuration
export const analytics = {
  enabled: process.env.EXPO_PUBLIC_ANALYTICS_ENABLED === 'true',
  googleAnalyticsId: process.env.GA_TRACKING_ID || null
};

// Validation helpers
export const isFirebaseConfigured = () => {
  return !!(firebaseConfig.apiKey && firebaseConfig.projectId);
};

export const isDialogflowConfigured = () => {
  return !!(dialogflowConfig.projectId !== 'demo-project' && dialogflowConfig.accessToken);
};

export const getConfigStatus = () => {
  return {
    firebase: isFirebaseConfigured(),
    dialogflow: isDialogflowConfigured(),
    demoMode: demoMode,
    mockApis: mockApis,
    development: isDevelopment
  };
};

// Console warnings for missing configuration
if (isDevelopment && !isFirebaseConfigured() && !demoMode) {
  console.warn('🔥 Firebase not configured. Running in demo mode. See .env.example for setup.');
}

if (isDevelopment && !isDialogflowConfigured() && !mockApis) {
  console.warn('🤖 Dialogflow not configured. Using mock responses. See .env.example for setup.');
}

export default {
  isDevelopment,
  isProduction,
  demoMode,
  mockApis,
  firebaseConfig,
  dialogflowConfig,
  apiKeys,
  analytics,
  isFirebaseConfigured,
  isDialogflowConfigured,
  getConfigStatus
};