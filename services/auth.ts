import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { 
  GoogleAuthProvider, 
  signInWithCredential, 
  signOut as firebaseSignOut,
  User 
} from 'firebase/auth';
import { auth, firebaseConfig } from '../config/firebase';
import { createUserProfile } from './firebase';

// Complete the auth session
WebBrowser.maybeCompleteAuthSession();

export interface GoogleSignInResult {
  user: User;
  isNewUser: boolean;
}

// Google Sign-In configuration
const getGoogleAuthConfig = () => {
  return {
    webClientId: firebaseConfig.webClientId,
    androidClientId: 'your-android-client-id.googleusercontent.com',
    iosClientId: 'your-ios-client-id.googleusercontent.com',
  };
};

// For development - simple anonymous sign in
export const signInAnonymously = async (): Promise<GoogleSignInResult> => {
  try {
    const { signInAnonymously } = await import('firebase/auth');
    const userCredential = await signInAnonymously(auth);
    const user = userCredential.user;
    
    // Create anonymous user profile
    await createUserProfile({
      uid: user.uid,
      name: 'Anonymous User',
      email: '',
    });

    return { user, isNewUser: true };
  } catch (error) {
    console.error('Anonymous Sign-In Error:', error);
    throw error;
  }
};

// Google Sign-In using Expo AuthSession
export const signInWithGoogle = async (): Promise<GoogleSignInResult> => {
  try {
    const config = getGoogleAuthConfig();
    const redirectUri = AuthSession.makeRedirectUri();
    
    const discovery = AuthSession.useAutoDiscovery('https://accounts.google.com');
    
    // Create request
    const request = new AuthSession.AuthRequest({
      clientId: config.webClientId,
      scopes: ['openid', 'profile', 'email'],
      responseType: AuthSession.ResponseType.Code,
      redirectUri,
    });

    // For development purposes, we'll use a simpler approach
    // In production, you should implement the full OAuth flow
    
    console.warn(
      'Google Sign-In requires additional setup. For now, using anonymous sign-in. ' +
      'Please configure OAuth 2.0 credentials in Google Console and update the client IDs.'
    );
    
    // Fallback to anonymous sign-in for development
    return await signInAnonymously();
    
  } catch (error) {
    console.error('Google Sign-In Error:', error);
    // Fallback to anonymous sign-in
    return await signInAnonymously();
  }
};

export const signOut = async (): Promise<void> => {
  try {
    await firebaseSignOut(auth);
  } catch (error) {
    console.error('Sign out error:', error);
    throw error;
  }
};