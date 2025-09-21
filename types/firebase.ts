// TypeScript interfaces for our data models

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  phone?: string;
  photoURL?: string;
  createdAt: Date;
  updatedAt: Date;
  businessType?: string;              //new
  monthlyEarnings?: number;
  onboardingComplete?: boolean;
}

export interface Expense {
  id?: string;
  userId: string;
  title: string;
  amount: number;
  category: string;
  description?: string;
  date: Date;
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

// Expense categories enum
export enum ExpenseCategory {
  FOOD = 'food',
  TRANSPORT = 'transport',
  ENTERTAINMENT = 'entertainment',
  HEALTHCARE = 'healthcare',
  SHOPPING = 'shopping',
  UTILITIES = 'utilities',
  EDUCATION = 'education',
  OTHER = 'other',
}

// Product categories enum
export enum ProductCategory {
  ELECTRONICS = 'electronics',
  CLOTHING = 'clothing',
  BOOKS = 'books',
  HOME = 'home',
  SPORTS = 'sports',
  BEAUTY = 'beauty',
  FOOD = 'food',
  OTHER = 'other',
}