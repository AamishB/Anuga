import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { auth, firestore } from '../config/firebase';
import { 
  signInWithEmail, 
  signUpWithEmail, 
  signOut, 
  resetPassword,
  SignInData,
  SignUpData 
} from '../services/auth';
import { getUserProfile, createUserProfile } from '../services/firebase';
import { UserProfile } from '../types/firebase';

// Firebase Context Types
interface FirebaseContextType {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  signIn: (data: SignInData) => Promise<void>;
  signUp: (data: SignUpData) => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateUserProfile: (updates: Partial<UserProfile>) => Promise<void>;
  refreshUserProfile: () => Promise<void>;
  firestore: typeof firestore;
}

// Create Firebase Context
const FirebaseContext = createContext<FirebaseContextType | undefined>(undefined);

// Firebase Provider Props
interface FirebaseProviderProps {
  children: ReactNode;
}

// Firebase Provider Component
export const FirebaseProvider: React.FC<FirebaseProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      
      if (user) {
        // Load user profile from Firestore
        try {
          const profile = await getUserProfile(user.uid);
          if (profile) {
            setUserProfile(profile);
          } else {
            // Create a basic profile if it doesn't exist
            const newProfile: Omit<UserProfile, 'createdAt' | 'updatedAt'> = {
              uid: user.uid,
              name: user.displayName || 'Anonymous User',
              email: user.email || '',
              // Only include optional fields if they have values
              ...(user.phoneNumber && { phone: user.phoneNumber }),
              ...(user.photoURL && { photoURL: user.photoURL }),
            };
            await createUserProfile(newProfile);
            setUserProfile({ 
              ...newProfile, 
              createdAt: new Date(), 
              updatedAt: new Date() 
            });
          }
        } catch (error: any) {
          console.error('Error loading user profile:', error);
          
          // If it's a permission error, set a basic profile without Firestore
          if (error.code === 'permission-denied' || error.message?.includes('permission')) {
            const localProfile: UserProfile = {
              uid: user.uid,
              name: user.displayName || 'Anonymous User',
              email: user.email || '',
              // Only include optional fields if they have values
              ...(user.phoneNumber && { phone: user.phoneNumber }),
              ...(user.photoURL && { photoURL: user.photoURL }),
              createdAt: new Date(),
              updatedAt: new Date(),
            };
            setUserProfile(localProfile);
          }
        }
      } else {
        setUserProfile(null);
      }
      
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const handleSignIn = async (data: SignInData) => {
    try {
      setLoading(true);
      await signInWithEmail(data);
      // User state will be updated by the auth state listener
    } catch (error) {
      console.error('Sign in error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (data: SignUpData) => {
    try {
      setLoading(true);
      await signUpWithEmail(data);
      // User state will be updated by the auth state listener
    } catch (error) {
      console.error('Sign up error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      setLoading(true);
      await signOut();
      // User state will be cleared by the auth state listener
    } catch (error) {
      console.error('Sign out error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (email: string) => {
    try {
      await resetPassword(email);
    } catch (error) {
      console.error('Reset password error:', error);
      throw error;
    }
  };

  const handleUpdateUserProfile = async (updates: Partial<UserProfile>) => {
    if (!user) {
      throw new Error('No user signed in');
    }

    try {
      const { updateUserProfile } = await import('../services/firebase');
      await updateUserProfile(user.uid, updates);
      
      // Refresh the local profile
      await refreshUserProfile();
    } catch (error) {
      console.error('Error updating user profile:', error);
      throw error;
    }
  };

  const refreshUserProfile = async () => {
    if (!user) return;

    try {
      const profile = await getUserProfile(user.uid);
      if (profile) {
        setUserProfile(profile);
      }
    } catch (error) {
      console.error('Error refreshing user profile:', error);
    }
  };

  const value: FirebaseContextType = {
    user,
    userProfile,
    loading,
    signIn: handleSignIn,
    signUp: handleSignUp,
    signOut: handleSignOut,
    resetPassword: handleResetPassword,
    updateUserProfile: handleUpdateUserProfile,
    refreshUserProfile,
    firestore,
  };

  return (
    <FirebaseContext.Provider value={value}>
      {children}
    </FirebaseContext.Provider>
  );
};

// Custom hook to use Firebase context
export const useFirebase = (): FirebaseContextType => {
  const context = useContext(FirebaseContext);
  if (context === undefined) {
    throw new Error('useFirebase must be used within a FirebaseProvider');
  }
  return context;
};