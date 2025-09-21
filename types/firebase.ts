// TypeScript interfaces for our data models

export interface User {
  uid: string;
  name: string;
  email: string;
  phone?: string;
  photoURL?: string;
  businessType?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  phone?: string;
  photoURL?: string;
  businessType?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Expense {
  id?: string;
  userId: string;
  title: string;
  amount: number;
  category: string;
  description?: string;
  date: Date;
  source?: 'manual' | 'voice_assistant' | 'import';
  confidence?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Product {
  id?: string;
  userId: string;
  name: string;
  price: number;
  quantity: number;
  category?: string;
  description?: string;
  imageURL?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Voice Assistant specific interfaces
export interface VoiceInteraction {
  id?: string;
  userId: string;
  userText: string;
  aiResponse: string;
  expensesParsed: number;
  confidence: number;
  processingTime: number;
  date: Date;
  success: boolean;
  error?: string;
}

export interface ConversationSession {
  id?: string;
  userId: string;
  startTime: Date;
  endTime?: Date;
  messageCount: number;
  expensesAdded: number;
  sessionDuration?: number;
  status: 'active' | 'completed' | 'interrupted';
}

// Artisan-specific interfaces
export interface ArtisanProfile {
  id?: string;
  userId: string;
  craftType: 'pottery' | 'weaving' | 'jewelry' | 'woodwork' | 'metalwork' | 'textiles' | 'painting' | 'other';
  experienceYears: number;
  specializations: string[];
  workshopLocation: 'home' | 'rented' | 'shared' | 'market';
  monthlyRent?: number;
  certifications?: string[];
  voiceAssistantPreferences?: {
    language: string;
    responseStyle: 'formal' | 'casual' | 'friendly';
    autoListen: boolean;
    enableExpenseTracking: boolean;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface ProductionLog {
  id?: string;
  userId: string;
  date: Date;
  itemsCompleted: number;
  hoursWorked: number;
  materialCost: number;
  earnings: number;
  craftType: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface WeeklyGoals {
  id?: string;
  userId: string;
  weekStartDate: Date;
  production: { target: number; achieved: number };
  earnings: { target: number; achieved: number };
  skillPractice: { target: number; achieved: number };
  newTechniques: { target: number; achieved: number };
  createdAt: Date;
  updatedAt: Date;
}

// Enhanced expense categories for artisans
export enum ExpenseCategory {
  RAW_MATERIALS = 'कच्चा माल',
  LABOR = 'मजदूरी', 
  RENT = 'किराया',
  UTILITIES = 'बिजली/पानी',
  TRANSPORT = 'ट्रांसपोर्ट',
  MARKETING = 'मार्केटिंग',
  EQUIPMENT = 'उपकरण',
  FOOD = 'खाना',
  HEALTHCARE = 'स्वास्थ्य',
  EDUCATION = 'शिक्षा',
  OTHER = 'अन्य',
}

// Product categories enum
export enum ProductCategory {
  POTTERY = 'मिट्टी के बर्तन',
  TEXTILES = 'कपड़े',
  JEWELRY = 'आभूषण', 
  WOODWORK = 'लकड़ी का काम',
  METALWORK = 'धातु का काम',
  HANDICRAFTS = 'हस्तशिल्प',
  ARTWORK = 'कलाकृति',
  OTHER = 'अन्य',
}