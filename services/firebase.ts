import {
  collection,
  doc,
  addDoc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  Timestamp,
  writeBatch,
} from 'firebase/firestore';
import { firestore } from '../config/firebase';
import { UserProfile, Expense, Product, ArtisanProfile, ProductionLog, WeeklyGoals } from '../types/firebase';

// Collection names
const COLLECTIONS = {
  USERS: 'users',
  EXPENSES: 'expenses',
  PRODUCTS: 'products',
  ARTISAN_PROFILES: 'artisan_profiles',
  PRODUCTION_LOGS: 'production_logs',
  WEEKLY_GOALS: 'weekly_goals',
} as const;

// ===============================
// USER PROFILE FUNCTIONS
// ===============================

export const createUserProfile = async (userProfile: Omit<UserProfile, 'createdAt' | 'updatedAt'>): Promise<void> => {
  try {
    const userRef = doc(firestore, COLLECTIONS.USERS, userProfile.uid);
    const now = new Date();
    
    // Filter out undefined values to prevent Firestore errors
    const cleanedProfile = Object.fromEntries(
      Object.entries(userProfile).filter(([_, value]) => value !== undefined)
    );
    
    // Use setDoc to create the document (works for both new and existing documents)
    await setDoc(userRef, {
      ...cleanedProfile,
      createdAt: Timestamp.fromDate(now),
      updatedAt: Timestamp.fromDate(now),
    }, { merge: true });
  } catch (error) {
    console.error('Error creating user profile:', error);
    throw error;
  }
};

export const getUserProfile = async (uid: string): Promise<UserProfile | null> => {
  try {
    const userRef = doc(firestore, COLLECTIONS.USERS, uid);
    const userSnap = await getDoc(userRef);
    
    if (userSnap.exists()) {
      const data = userSnap.data();
      return {
        ...data,
        createdAt: data.createdAt.toDate(),
        updatedAt: data.updatedAt.toDate(),
      } as UserProfile;
    }
    
    return null;
  } catch (error: any) {
    console.error('Error getting user profile:', error);
    
    // Handle permission errors gracefully
    if (error.code === 'permission-denied' || error.message?.includes('permission')) {
      return null;
    }
    
    throw error;
  }
};

export const updateUserProfile = async (uid: string, updates: Partial<Omit<UserProfile, 'uid' | 'createdAt' | 'updatedAt'>>): Promise<void> => {
  try {
    const userRef = doc(firestore, COLLECTIONS.USERS, uid);
    
    // Filter out undefined values to prevent Firestore errors
    const cleanedUpdates = Object.fromEntries(
      Object.entries(updates).filter(([_, value]) => value !== undefined)
    );
    
    await updateDoc(userRef, {
      ...cleanedUpdates,
      updatedAt: Timestamp.fromDate(new Date()),
    });
  } catch (error) {
    console.error('Error updating user profile:', error);
    throw error;
  }
};

// ===============================
// EXPENSE FUNCTIONS
// ===============================

export const addExpense = async (expense: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> => {
  try {
    const now = new Date();
    const expenseData = {
      ...expense,
      date: Timestamp.fromDate(expense.date),
      createdAt: Timestamp.fromDate(now),
      updatedAt: Timestamp.fromDate(now),
    };
    
    const docRef = await addDoc(collection(firestore, COLLECTIONS.EXPENSES), expenseData);
    return docRef.id;
  } catch (error) {
    console.error('Error adding expense:', error);
    throw error;
  }
};

export const getExpenses = async (userId: string, limitCount?: number): Promise<Expense[]> => {
  try {
    let q = query(
      collection(firestore, COLLECTIONS.EXPENSES),
      where('userId', '==', userId),
      orderBy('date', 'desc')
    );
    
    if (limitCount) {
      q = query(q, limit(limitCount));
    }
    
    const querySnapshot = await getDocs(q);
    const expenses: Expense[] = [];
    
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      expenses.push({
        id: doc.id,
        ...data,
        date: data.date.toDate(),
        createdAt: data.createdAt.toDate(),
        updatedAt: data.updatedAt.toDate(),
      } as Expense);
    });
    
    return expenses;
  } catch (error: any) {
    console.error('Error getting expenses:', error);
    
    // Handle permission errors gracefully
    if (error.code === 'permission-denied' || error.message?.includes('permission')) {
      return [];
    }
    
    throw error;
  }
};

export const getExpensesByCategory = async (userId: string, category: string): Promise<Expense[]> => {
  try {
    const q = query(
      collection(firestore, COLLECTIONS.EXPENSES),
      where('userId', '==', userId),
      where('category', '==', category),
      orderBy('date', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    const expenses: Expense[] = [];
    
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      expenses.push({
        id: doc.id,
        ...data,
        date: data.date.toDate(),
        createdAt: data.createdAt.toDate(),
        updatedAt: data.updatedAt.toDate(),
      } as Expense);
    });
    
    return expenses;
  } catch (error) {
    console.error('Error getting expenses by category:', error);
    throw error;
  }
};

export const updateExpense = async (expenseId: string, updates: Partial<Omit<Expense, 'id' | 'userId' | 'createdAt' | 'updatedAt'>>): Promise<void> => {
  try {
    const expenseRef = doc(firestore, COLLECTIONS.EXPENSES, expenseId);
    const updateData: any = {
      ...updates,
      updatedAt: Timestamp.fromDate(new Date()),
    };
    
    if (updates.date) {
      updateData.date = Timestamp.fromDate(updates.date);
    }
    
    await updateDoc(expenseRef, updateData);
  } catch (error) {
    console.error('Error updating expense:', error);
    throw error;
  }
};

export const deleteExpense = async (expenseId: string): Promise<void> => {
  try {
    const expenseRef = doc(firestore, COLLECTIONS.EXPENSES, expenseId);
    await deleteDoc(expenseRef);
  } catch (error) {
    console.error('Error deleting expense:', error);
    throw error;
  }
};

// ===============================
// PRODUCT FUNCTIONS
// ===============================

export const addProduct = async (product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> => {
  try {
    const now = new Date();
    const productData = {
      ...product,
      createdAt: Timestamp.fromDate(now),
      updatedAt: Timestamp.fromDate(now),
    };
    
    const docRef = await addDoc(collection(firestore, COLLECTIONS.PRODUCTS), productData);
    return docRef.id;
  } catch (error) {
    console.error('Error adding product:', error);
    throw error;
  }
};

export const getProducts = async (userId: string, activeOnly: boolean = true): Promise<Product[]> => {
  try {
    let q = query(
      collection(firestore, COLLECTIONS.PRODUCTS),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    
    if (activeOnly) {
      q = query(q, where('isActive', '==', true));
    }
    
    const querySnapshot = await getDocs(q);
    const products: Product[] = [];
    
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      products.push({
        id: doc.id,
        ...data,
        createdAt: data.createdAt.toDate(),
        updatedAt: data.updatedAt.toDate(),
      } as Product);
    });
    
    return products;
  } catch (error: any) {
    console.error('Error getting products:', error);
    
    // Handle permission errors gracefully
    if (error.code === 'permission-denied' || error.message?.includes('permission')) {
      return [];
    }
    
    throw error;
  }
};

export const getProductsByCategory = async (userId: string, category: string): Promise<Product[]> => {
  try {
    const q = query(
      collection(firestore, COLLECTIONS.PRODUCTS),
      where('userId', '==', userId),
      where('category', '==', category),
      where('isActive', '==', true),
      orderBy('createdAt', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    const products: Product[] = [];
    
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      products.push({
        id: doc.id,
        ...data,
        createdAt: data.createdAt.toDate(),
        updatedAt: data.updatedAt.toDate(),
      } as Product);
    });
    
    return products;
  } catch (error) {
    console.error('Error getting products by category:', error);
    throw error;
  }
};

export const updateProduct = async (productId: string, updates: Partial<Omit<Product, 'id' | 'userId' | 'createdAt' | 'updatedAt'>>): Promise<void> => {
  try {
    const productRef = doc(firestore, COLLECTIONS.PRODUCTS, productId);
    await updateDoc(productRef, {
      ...updates,
      updatedAt: Timestamp.fromDate(new Date()),
    });
  } catch (error) {
    console.error('Error updating product:', error);
    throw error;
  }
};

export const deleteProduct = async (productId: string): Promise<void> => {
  try {
    const productRef = doc(firestore, COLLECTIONS.PRODUCTS, productId);
    await deleteDoc(productRef);
  } catch (error) {
    console.error('Error deleting product:', error);
    throw error;
  }
};

// Soft delete product (set isActive to false)
export const deactivateProduct = async (productId: string): Promise<void> => {
  try {
    await updateProduct(productId, { isActive: false });
  } catch (error) {
    console.error('Error deactivating product:', error);
    throw error;
  }
};

// ===============================
// BULK OPERATIONS
// ===============================

export const addMultipleExpenses = async (expenses: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>[]): Promise<string[]> => {
  try {
    const batch = writeBatch(firestore);
    const docIds: string[] = [];
    const now = new Date();
    
    expenses.forEach((expense) => {
      const docRef = doc(collection(firestore, COLLECTIONS.EXPENSES));
      docIds.push(docRef.id);
      
      batch.set(docRef, {
        ...expense,
        date: Timestamp.fromDate(expense.date),
        createdAt: Timestamp.fromDate(now),
        updatedAt: Timestamp.fromDate(now),
      });
    });
    
    await batch.commit();
    return docIds;
  } catch (error) {
    console.error('Error adding multiple expenses:', error);
    throw error;
  }
};

export const addMultipleProducts = async (products: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>[]): Promise<string[]> => {
  try {
    const batch = writeBatch(firestore);
    const docIds: string[] = [];
    const now = new Date();
    
    products.forEach((product) => {
      const docRef = doc(collection(firestore, COLLECTIONS.PRODUCTS));
      docIds.push(docRef.id);
      
      batch.set(docRef, {
        ...product,
        createdAt: Timestamp.fromDate(now),
        updatedAt: Timestamp.fromDate(now),
      });
    });
    
    await batch.commit();
    return docIds;
  } catch (error) {
    console.error('Error adding multiple products:', error);
    throw error;
  }
};

// ===============================
// ANALYTICS FUNCTIONS
// ===============================

export const getTotalExpensesByCategory = async (userId: string): Promise<Record<string, number>> => {
  try {
    const expenses = await getExpenses(userId);
    const totals: Record<string, number> = {};
    
    expenses.forEach((expense) => {
      if (totals[expense.category]) {
        totals[expense.category] += expense.amount;
      } else {
        totals[expense.category] = expense.amount;
      }
    });
    
    return totals;
  } catch (error) {
    console.error('Error calculating expense totals:', error);
    throw error;
  }
};

export const getTotalProductValue = async (userId: string): Promise<number> => {
  try {
    const products = await getProducts(userId, true);
    return products.reduce((total, product) => total + (product.price * product.quantity), 0);
  } catch (error) {
    console.error('Error calculating total product value:', error);
    throw error;
  }
};

// ===============================
// ARTISAN PROFILE FUNCTIONS
// ===============================

export const createArtisanProfile = async (profile: Omit<ArtisanProfile, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> => {
  try {
    const now = new Date();
    const profileData = {
      ...profile,
      createdAt: Timestamp.fromDate(now),
      updatedAt: Timestamp.fromDate(now),
    };
    
    const docRef = await addDoc(collection(firestore, COLLECTIONS.ARTISAN_PROFILES), profileData);
    return docRef.id;
  } catch (error) {
    console.error('Error creating artisan profile:', error);
    throw error;
  }
};

export const getArtisanProfile = async (userId: string): Promise<ArtisanProfile | null> => {
  try {
    const q = query(
      collection(firestore, COLLECTIONS.ARTISAN_PROFILES),
      where('userId', '==', userId),
      limit(1)
    );
    
    const querySnapshot = await getDocs(q);
    
    if (!querySnapshot.empty) {
      const doc = querySnapshot.docs[0];
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt.toDate(),
        updatedAt: data.updatedAt.toDate(),
      } as ArtisanProfile;
    }
    
    return null;
  } catch (error: any) {
    console.error('Error getting artisan profile:', error);
    if (error.code === 'permission-denied') {
      return null;
    }
    throw error;
  }
};

export const updateArtisanProfile = async (profileId: string, updates: Partial<Omit<ArtisanProfile, 'id' | 'userId' | 'createdAt' | 'updatedAt'>>): Promise<void> => {
  try {
    const profileRef = doc(firestore, COLLECTIONS.ARTISAN_PROFILES, profileId);
    await updateDoc(profileRef, {
      ...updates,
      updatedAt: Timestamp.fromDate(new Date()),
    });
  } catch (error) {
    console.error('Error updating artisan profile:', error);
    throw error;
  }
};

// ===============================
// PRODUCTION LOG FUNCTIONS
// ===============================

export const addProductionLog = async (log: Omit<ProductionLog, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> => {
  try {
    const now = new Date();
    const logData = {
      ...log,
      date: Timestamp.fromDate(log.date),
      createdAt: Timestamp.fromDate(now),
      updatedAt: Timestamp.fromDate(now),
    };
    
    const docRef = await addDoc(collection(firestore, COLLECTIONS.PRODUCTION_LOGS), logData);
    return docRef.id;
  } catch (error) {
    console.error('Error adding production log:', error);
    throw error;
  }
};

export const getProductionLogs = async (userId: string, limitCount?: number): Promise<ProductionLog[]> => {
  try {
    let q = query(
      collection(firestore, COLLECTIONS.PRODUCTION_LOGS),
      where('userId', '==', userId),
      orderBy('date', 'desc')
    );
    
    if (limitCount) {
      q = query(q, limit(limitCount));
    }
    
    const querySnapshot = await getDocs(q);
    const logs: ProductionLog[] = [];
    
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      logs.push({
        id: doc.id,
        ...data,
        date: data.date.toDate(),
        createdAt: data.createdAt.toDate(),
        updatedAt: data.updatedAt.toDate(),
      } as ProductionLog);
    });
    
    return logs;
  } catch (error: any) {
    console.error('Error getting production logs:', error);
    if (error.code === 'permission-denied') {
      return [];
    }
    throw error;
  }
};

export const getTodayProductionLog = async (userId: string): Promise<ProductionLog | null> => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const q = query(
      collection(firestore, COLLECTIONS.PRODUCTION_LOGS),
      where('userId', '==', userId),
      where('date', '>=', Timestamp.fromDate(today)),
      where('date', '<', Timestamp.fromDate(tomorrow)),
      limit(1)
    );
    
    const querySnapshot = await getDocs(q);
    
    if (!querySnapshot.empty) {
      const doc = querySnapshot.docs[0];
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        date: data.date.toDate(),
        createdAt: data.createdAt.toDate(),
        updatedAt: data.updatedAt.toDate(),
      } as ProductionLog;
    }
    
    return null;
  } catch (error: any) {
    console.error('Error getting today production log:', error);
    if (error.code === 'permission-denied') {
      return null;
    }
    throw error;
  }
};

// ===============================
// WEEKLY GOALS FUNCTIONS
// ===============================

export const createWeeklyGoals = async (goals: Omit<WeeklyGoals, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> => {
  try {
    const now = new Date();
    const goalsData = {
      ...goals,
      weekStartDate: Timestamp.fromDate(goals.weekStartDate),
      createdAt: Timestamp.fromDate(now),
      updatedAt: Timestamp.fromDate(now),
    };
    
    const docRef = await addDoc(collection(firestore, COLLECTIONS.WEEKLY_GOALS), goalsData);
    return docRef.id;
  } catch (error) {
    console.error('Error creating weekly goals:', error);
    throw error;
  }
};

export const getCurrentWeekGoals = async (userId: string): Promise<WeeklyGoals | null> => {
  try {
    // Get start of current week (Monday)
    const now = new Date();
    const dayOfWeek = now.getDay();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
    startOfWeek.setHours(0, 0, 0, 0);
    
    const q = query(
      collection(firestore, COLLECTIONS.WEEKLY_GOALS),
      where('userId', '==', userId),
      where('weekStartDate', '==', Timestamp.fromDate(startOfWeek)),
      limit(1)
    );
    
    const querySnapshot = await getDocs(q);
    
    if (!querySnapshot.empty) {
      const doc = querySnapshot.docs[0];
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        weekStartDate: data.weekStartDate.toDate(),
        createdAt: data.createdAt.toDate(),
        updatedAt: data.updatedAt.toDate(),
      } as WeeklyGoals;
    }
    
    return null;
  } catch (error: any) {
    console.error('Error getting current week goals:', error);
    if (error.code === 'permission-denied') {
      return null;
    }
    throw error;
  }
};

export const updateWeeklyGoals = async (goalsId: string, updates: Partial<Omit<WeeklyGoals, 'id' | 'userId' | 'weekStartDate' | 'createdAt' | 'updatedAt'>>): Promise<void> => {
  try {
    const goalsRef = doc(firestore, COLLECTIONS.WEEKLY_GOALS, goalsId);
    await updateDoc(goalsRef, {
      ...updates,
      updatedAt: Timestamp.fromDate(new Date()),
    });
  } catch (error) {
    console.error('Error updating weekly goals:', error);
    throw error;
  }
};