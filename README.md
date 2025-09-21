# 🏪 Anuga - Smart Financial Assistant for Artisans

> *A comprehensive React Native app built with Expo, designed to empower artisans and small business owners with intelligent financial management and marketing tools.*

[![React Native](https://img.shields.io/badge/React%20Native-0.81-61DAFB?style=for-the-badge&logo=react)](https://reactnative.dev/)
[![Expo](https://img.shields.io/badge/Expo-SDK%2054-000020?style=for-the-badge&logo=expo)](https://expo.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Firebase](https://img.shields.io/badge/Firebase-12.x-FFCA28?style=for-the-badge&logo=firebase)](https://firebase.google.com/)

## 📱 App Overview

Anuga is a modern financial assistant app that combines **voice AI technology**, **sustainable development**, and **digital marketing tools** to help artisans and small businesses thrive in the digital economy. Built with React Native and Expo, it features Hindi language support and intuitive interfaces designed for the Indian market.

## ✨ Key Features

### 🔐 **Secure Authentication System**
- **Email/Password Authentication** with Firebase Auth
- **User Profile Management** with persistent data storage
- **Team Collaboration** - Share data across multiple devices
- **Password Reset** functionality via email
- **Real-time Authentication State** management

### 🎤 **Voice Assistant (AI-Powered)**
- **Hindi Voice Recognition** with natural language processing
- **Smart Expense Entry**: "आज 500 रुपए कपड़े के लिए खर्च" → Auto-categorizes and saves
- **Intelligent Conversation** with Dialogflow integration
- **Text-to-Speech Responses** in Hindi for accessibility
- **Animated UI** with pulse effects and real-time status indicators

### 💼 **SkillCenter - Sustainable Skill Development**
- **Automated Profit/Loss Calculator**: Provides real-time financial analysis with actionable insights.
- **Voice-Based Expense Tracking**: Supports natural language parsing for quick and accurate expense entries.
- **Interactive Charts**: Includes Pie, Bar, and Profit & Loss visualizations powered by react-native-chart-kit.
- **Business Insights**: Generates AI-driven recommendations in Hindi to improve financial outcomes.
- **Daily Business Tips**: Offers 2-minute lessons with text-to-speech (TTS) support for easy learning.

### 🏪 **Digital Dukaan - Marketing Suite**
- **Product Setup Screen**: Complete product entry with Firestore integration
- **AI Description Generator**: Bilingual marketing copy (Hindi + English)
- **Multi-Platform Integration**: Amazon, Flipkart, Etsy demo connections
- **Shipping Calculator**: Smart cost estimation with pin code-based delivery times
- **AI Photo Enhancer**:Enhances the photos to be uploaded different platforms.
- **AI Video Generator**: Generates a video based on photos provided by the artisans to be used for social media engagement.

### ⚙️ **Settings & Profile Management**
- **User Profile Editing** with real-time updates
- **Account Management** and preferences
- **Data Export** and backup options
- **App Configuration** settings

## 🛠 Technical Stack

### **Frontend**
- **React Native 0.81** with Expo SDK 54 managed workflow
- **TypeScript 5.9** for type safety and better development experience
- **React Native Paper 5.x** for Material Design components
- **React Navigation 7.x** for seamless screen transitions
- **react-native-chart-kit** for beautiful data visualizations

### **Backend & Services**
- **Firebase Firestore** for real-time database
- **Firebase Authentication** with Email/Password authentication
- **Dialogflow ES** for natural language processing
- **Expo Speech** for text-to-speech functionality
- **Custom voice parsing** service for expense entry
- **Google Cloud Services** for Speech-to-Text and Text-to-Speech

### **State Management**
- **React Context API** for global state management
- **Firebase Context** for user authentication and data sync
- **Local state** with hooks for component-level management

## 🚀 Getting Started

### **Prerequisites**
- Node.js 18+ and npm
- Expo CLI (`npm install -g @expo/cli`)
- Android Studio or Xcode (for simulator)
- Expo Go app on your phone (for testing)

### **Installation**

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/anuga.git
   cd anuga
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Setup environment variables (Optional)**
   ```bash
   # Copy example environment file
   cp .env.example .env
   
   # Edit .env with your API keys (optional for demo)
   # The app works perfectly without any API setup!
   ```

4. **Start the development server**
   ```bash
   npx expo start
   ```

5. **Run on device/simulator**
   - Scan QR code with Expo Go (Android/iOS)
   - Press `a` for Android simulator
   - Press `i` for iOS simulator

### **Firebase Setup (Required)**
For the app to work properly, set up Firebase:

1. Create a Firebase project at [Firebase Console](https://console.firebase.google.com)
2. Enable **Firestore Database** and **Authentication**
3. In Authentication settings, enable **Email/Password** provider
4. Create a `.env` file in the project root with your Firebase config:

```bash
# Firebase Configuration
EXPO_PUBLIC_FIREBASE_API_KEY=your-api-key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
EXPO_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abcdef123456
EXPO_PUBLIC_FIREBASE_WEB_CLIENT_ID=your-web-client-id
```

5. Update Firestore security rules using the provided `firestore.rules` file

## 📱 App Structure

```
anuga/
├── screens/                    # Main app screens
│   ├── HomeScreen.tsx         # Dashboard with overview & logout
│   ├── AuthScreen.tsx         # Email/Password authentication
│   ├── VoiceAssistantScreen.tsx # AI voice assistant
│   ├── SkillCenterScreen.tsx # Artisan skill development center
│   ├── DigitalDukaanScreen.tsx # Marketing suite
│   └── SettingsScreen.tsx     # User settings & profile
├── services/                   # Business logic services
│   ├── auth.ts               # Email/password authentication
│   ├── firebase.ts            # Firestore CRUD operations
│   ├── geminiAI.ts            # AI integration
│   ├── googleCloudSTT.ts      # Speech-to-text service
│   ├── googleCloudTTS.ts      # Text-to-speech service
│   └── voiceAssistantOrchestrator.ts # Voice assistant logic
├── components/                 # Reusable UI components
│   ├── AnugaUI.tsx           # Custom UI components
│   ├── Charts.tsx            # Chart components
│   └── ConversationView.tsx  # Conversation UI
├── contexts/                   # React Context providers
│   └── FirebaseContext.tsx    # Firebase state management
├── types/                      # TypeScript interfaces
│   └── firebase.ts            # Data models
└── config/                     # Configuration files
    ├── firebase.ts            # Firebase initialization
    └── app.ts                 # App configuration
```

## 🎯 Core Features Walkthrough

### **1. User Authentication Flow**
```typescript
// Email/Password sign up
const signUpData = {
  name: "John Artisan",
  email: "john@example.com", 
  password: "securepassword"
};
await signUp(signUpData);
// → Creates user profile in Firestore automatically
```

### **2. Voice Assistant Experience**
```typescript
// Natural language expense entry
Input: "आज 500 रुपए कपड़े के लिए खर्च किया"
Output: {
  amount: 500,
  category: "Clothing", 
  description: "कपड़ों की खरीदारी"
} → Auto-saved to Firestore
```

### **3. Business Intelligence**
```typescript
// Automated profit/loss calculation
const financialSummary = await calculateFinancialSummary(userId);
// Returns: revenue, expenses, profit, margins, insights
```

### **4. Smart Marketing Tools**
```typescript
// AI-powered product descriptions
Input: "Smartphone"
Output: "स्मार्टफोन जो आपकी जिंदगी को बदल देगा! Latest features के साथ। 📱✨"
```

## 🌟 Key Highlights

Perfect for production and team collaboration:
- **Secure Authentication**: Email/password system with persistent sessions
- **Team Collaboration**: Multiple users can access shared data
- **Real-time Sync**: Firebase integration with offline support
- **Professional UI**: Material Design with Hindi-first approach
- **Complete Workflows**: End-to-end user journeys
- **Production Ready**: Robust error handling and user management

## 🔧 Development

### **Available Scripts**
```bash
npm start               # Start development server
npm run start:clear     # Start with cleared cache
npm run android         # Run on Android device/simulator  
npm run ios             # Run on iOS device/simulator
npm run build           # Build for production
npm run type-check      # Run TypeScript checks
```

### **Key Development Patterns**

**Service Architecture**
```typescript
// Authentication service
export const signInWithEmail = async (data: SignInData) => {
  const userCredential = await signInWithEmailAndPassword(auth, data.email, data.password);
  return { user: userCredential.user, isNewUser: false };
};
```

**Firebase Integration**
```typescript
// Real-time data with error handling and type safety
export const createUserProfile = async (profile: UserProfile) => {
  const userRef = doc(firestore, 'users', profile.uid);
  const cleanedProfile = Object.fromEntries(
    Object.entries(profile).filter(([_, value]) => value !== undefined)
  );
  await setDoc(userRef, cleanedProfile, { merge: true });
};
```

## 🎨 Design Philosophy

- **Hindi-First**: Primary language support for Indian users
- **Accessibility**: Voice commands and TTS for all users
- **Material Design**: Consistent, modern UI components  
- **Progressive Enhancement**: Works offline, better online
- **Mobile-First**: Optimized for smartphone usage

## 🤝 Contributing

We welcome contributions! Here's how to get started:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### **Development Guidelines**
- Write TypeScript with proper types
- Follow React Native best practices
- Add Hindi language support for new features
- Include error handling and loading states
- Test on both Android and iOS

## 🔧 Configuration

### **📁 Environment Variables**
All Firebase configuration is managed through environment variables:

**� Required Variables:**
```bash
# Create .env file in project root
#replicate the .env.example
```

**🚀 Quick Setup:**
1. Copy your Firebase project configuration
2. Create `.env` file in the project root  
3. Add all the variables above
4. Restart the development server

### **Firebase Setup**
```typescript
// config/firebase.ts
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef123456"
};
```

### **Firestore Security Rules**
```javascript
// firestore.rules
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

## 📚 Key Dependencies

```json
{
  "expo": "~54.0.7",
  "react": "19.1.0", 
  "react-native": "0.81.4",
  "react-native-paper": "^5.14.5",
  "firebase": "^12.2.1",
  "react-native-chart-kit": "^6.12.0",
  "@google-cloud/speech": "^7.2.0",
  "@google-cloud/text-to-speech": "^5.5.0",
  "@google/generative-ai": "^0.21.0",
  "expo-speech": "~14.0.7",
  "expo-audio": "^1.0.0",
  "expo-blur": "^15.0.7",
  "expo-crypto": "~15.0.7",
  "expo-document-picker": "~14.0.7",
  "expo-file-system": "~19.0.14",
  "expo-haptics": "^15.0.7",
  "expo-linear-gradient": "^15.0.7",
  "expo-web-browser": "~15.0.7"
}
```

## 🎯 Use Cases

### **For Artisans**
- Track material costs and labor expenses
- Calculate profit margins for products
- Generate marketing descriptions for online sales
- Manage inventory and pricing

### **For Small Businesses**
- Voice-based expense entry while working
- Real-time profit/loss monitoring
- Multi-platform marketplace integration
- Smart shipping cost calculations

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
---
**Built with ❤️ for the Indian artisan community**
