import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { 
  Card, 
  Title, 
  Paragraph, 
  Button, 
  Text,
  Switch,
  List,
  Divider,
  TextInput,
  Snackbar,
  Avatar,
  Chip
} from 'react-native-paper';
import { useFirebase } from '../contexts/FirebaseContext';
import { getTotalExpensesByCategory, getTotalProductValue } from '../services/firebase';

const SettingsScreen: React.FC = () => {
  const { user, userProfile, signInAnonymously, signInWithGoogle, signOut, updateUserProfile } = useFirebase();
  const [darkMode, setDarkMode] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [userName, setUserName] = useState(userProfile?.name || '');
  const [userPhone, setUserPhone] = useState(userProfile?.phone || '');
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const showSnackbar = (message: string) => {
    setSnackbarMessage(message);
    setSnackbarVisible(true);
  };

  const handleSignOut = async () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            try {
              await signOut();
              showSnackbar('Signed out successfully');
            } catch (error) {
              showSnackbar('Error signing out');
            }
          },
        },
      ]
    );
  };

  const handleSignInWithGoogle = async () => {
    try {
      setLoading(true);
      await signInWithGoogle();
      showSnackbar('Signed in successfully');
    } catch (error) {
      showSnackbar('Google Sign-In is in development mode');
    } finally {
      setLoading(false);
    }
  };

  const handleSignInAnonymously = async () => {
    try {
      setLoading(true);
      await signInAnonymously();
      showSnackbar('Signed in successfully');
    } catch (error) {
      showSnackbar('Error signing in');
    } finally {
      setLoading(false);
    }
  };

  const saveProfile = async () => {
    if (!user || !userProfile) {
      showSnackbar('Please sign in first');
      return;
    }

    try {
      setLoading(true);
      await updateUserProfile({
        name: userName || userProfile.name,
        phone: userPhone || undefined,
      });
      showSnackbar('Profile updated successfully');
    } catch (error) {
      showSnackbar('Error updating profile');
    } finally {
      setLoading(false);
    }
  };

  const testFirestoreOperations = async () => {
    if (!user) {
      showSnackbar('Please sign in first');
      return;
    }

    try {
      setLoading(true);
      const [expenseCategories, productValue] = await Promise.all([
        getTotalExpensesByCategory(user.uid),
        getTotalProductValue(user.uid),
      ]);
      
      const totalExpenses = Object.values(expenseCategories).reduce((sum, amount) => sum + amount, 0);
      showSnackbar(`Total Expenses: $${totalExpenses.toFixed(2)}, Product Value: $${productValue.toFixed(2)}`);
    } catch (error) {
      showSnackbar('Error fetching Firestore data');
    } finally {
      setLoading(false);
    }
  };

  const clearData = () => {
    Alert.alert(
      'Clear Profile Data',
      'This will clear your local profile data. Your Firebase data will remain intact.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => {
            setUserName('');
            setUserPhone('');
            showSnackbar('Local data cleared');
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      {/* User Profile Card */}
      {user && userProfile && (
        <Card style={styles.card}>
          <Card.Content>
            <View style={styles.profileHeader}>
              <Avatar.Text 
                size={60} 
                label={userProfile.name.charAt(0)} 
              />
              <View style={styles.profileInfo}>
                <Title>{userProfile.name}</Title>
                <Paragraph>{userProfile.email || 'No email'}</Paragraph>
                <View style={styles.chipContainer}>
                  <Chip icon="account" mode="outlined">
                    {user.isAnonymous ? 'Anonymous' : 'Google User'}
                  </Chip>
                </View>
              </View>
            </View>
            
            <TextInput
              label="Display Name"
              value={userName}
              onChangeText={setUserName}
              mode="outlined"
              style={styles.textInput}
              placeholder={userProfile.name}
            />
            
            <TextInput
              label="Phone Number"
              value={userPhone}
              onChangeText={setUserPhone}
              mode="outlined"
              style={styles.textInput}
              placeholder="Enter phone number"
              keyboardType="phone-pad"
            />
            
            <Button 
              mode="contained" 
              onPress={saveProfile}
              style={styles.button}
              loading={loading}
              icon="content-save"
            >
              Save Profile
            </Button>
          </Card.Content>
        </Card>
      )}

      {/* Authentication Card */}
      <Card style={styles.card}>
        <Card.Content>
          <Title>Authentication</Title>
          <Paragraph>
            {user 
              ? `Signed in as: ${user.isAnonymous ? 'Anonymous User' : userProfile?.name || 'User'}` 
              : 'Not signed in'
            }
          </Paragraph>
          
          <View style={styles.buttonContainer}>
            {user ? (
              <Button 
                mode="outlined" 
                onPress={handleSignOut}
                icon="logout"
                style={styles.button}
              >
                Sign Out
              </Button>
            ) : (
              <>
                <Button 
                  mode="contained" 
                  onPress={handleSignInWithGoogle}
                  icon="google"
                  style={styles.button}
                  loading={loading}
                >
                  Sign in with Google
                </Button>
                
                <Button 
                  mode="outlined" 
                  onPress={handleSignInAnonymously}
                  icon="account"
                  style={styles.button}
                  loading={loading}
                >
                  Continue as Guest
                </Button>
              </>
            )}
          </View>
        </Card.Content>
      </Card>

      {/* App Settings */}
      <Card style={styles.card}>
        <Card.Content>
          <Title>App Settings</Title>
          
          <List.Item
            title="Dark Mode"
            description="Enable dark theme"
            left={props => <List.Icon {...props} icon="theme-light-dark" />}
            right={() => (
              <Switch
                value={darkMode}
                onValueChange={setDarkMode}
              />
            )}
          />
          
          <Divider />
          
          <List.Item
            title="Notifications"
            description="Receive app notifications"
            left={props => <List.Icon {...props} icon="bell" />}
            right={() => (
              <Switch
                value={notifications}
                onValueChange={setNotifications}
              />
            )}
          />
          
          <Divider />
          
          <List.Item
            title="Voice Features"
            description="Enable voice recognition and speech"
            left={props => <List.Icon {...props} icon="microphone" />}
            right={() => (
              <Switch
                value={voiceEnabled}
                onValueChange={setVoiceEnabled}
              />
            )}
          />
        </Card.Content>
      </Card>

      {/* Firebase Testing */}
      <Card style={styles.card}>
        <Card.Content>
          <Title>Firebase Integration 🔥</Title>
          <Paragraph>
            Test your Firebase Firestore integration and data operations.
          </Paragraph>
          
          <View style={styles.featureList}>
            <Text style={styles.featureItem}>✅ User Authentication (Anonymous/Google)</Text>
            <Text style={styles.featureItem}>✅ User Profile Management</Text>
            <Text style={styles.featureItem}>✅ Expenses Collection</Text>
            <Text style={styles.featureItem}>✅ Products Collection</Text>
            <Text style={styles.featureItem}>✅ Real-time Data Sync</Text>
          </View>
          
          <Button 
            mode="contained" 
            onPress={testFirestoreOperations}
            icon="database"
            style={styles.button}
            loading={loading}
            disabled={!user}
          >
            Test Firestore Operations
          </Button>
        </Card.Content>
      </Card>

      {/* Configuration Guide */}
      <Card style={styles.card}>
        <Card.Content>
          <Title>Firebase Setup Guide</Title>
          <Paragraph style={styles.configText}>
            To connect to your Firebase project:
          </Paragraph>
          <Text style={styles.stepText}>
            1. Go to Firebase Console → Project Settings
          </Text>
          <Text style={styles.stepText}>
            2. Copy your web app configuration
          </Text>
          <Text style={styles.stepText}>
            3. Replace values in config/firebase.ts
          </Text>
          <Text style={styles.stepText}>
            4. Enable Authentication & Firestore in Firebase Console
          </Text>
          <Text style={styles.stepText}>
            5. Set up Google OAuth (optional) for full Google Sign-In
          </Text>
        </Card.Content>
      </Card>

      {/* Collections Info */}
      <Card style={styles.card}>
        <Card.Content>
          <Title>Firestore Collections</Title>
          <View style={styles.collectionInfo}>
            <Text style={styles.collectionItem}>
              📁 <Text style={styles.collectionName}>users</Text> - User profiles and settings
            </Text>
            <Text style={styles.collectionItem}>
              💳 <Text style={styles.collectionName}>expenses</Text> - Financial expense records
            </Text>
            <Text style={styles.collectionItem}>
              📦 <Text style={styles.collectionName}>products</Text> - Product inventory management
            </Text>
          </View>
        </Card.Content>
      </Card>

      {/* Actions */}
      <Card style={styles.card}>
        <Card.Content>
          <Title>Actions</Title>
          
          <View style={styles.buttonContainer}>
            <Button 
              mode="outlined" 
              onPress={clearData}
              icon="delete"
              style={[styles.button, styles.clearButton]}
            >
              Clear Local Data
            </Button>
          </View>
        </Card.Content>
      </Card>

      {/* About */}
      <Card style={styles.card}>
        <Card.Content>
          <Title>About</Title>
          <Paragraph>
            Anuga - Finance & Voice Assistant v2.0.0
          </Paragraph>
          <Paragraph style={styles.aboutText}>
            Built with Expo, React Native Paper, Firebase Auth & Firestore, and Voice features.
          </Paragraph>
          
          <Text style={styles.techStack}>
            Tech Stack: React Native • Expo • TypeScript • Firebase • Google Auth • Firestore • React Native Paper • Voice Recognition
          </Text>
        </Card.Content>
      </Card>

      <Snackbar
        visible={snackbarVisible}
        onDismiss={() => setSnackbarVisible(false)}
        duration={3000}
      >
        {snackbarMessage}
      </Snackbar>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 16,
  },
  card: {
    marginBottom: 16,
    elevation: 4,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  profileInfo: {
    marginLeft: 16,
    flex: 1,
  },
  chipContainer: {
    marginTop: 8,
  },
  buttonContainer: {
    marginTop: 16,
  },
  button: {
    marginVertical: 4,
  },
  clearButton: {
    borderColor: '#f44336',
  },
  textInput: {
    marginVertical: 8,
  },
  configText: {
    marginBottom: 8,
    fontWeight: '500',
  },
  stepText: {
    fontSize: 14,
    marginVertical: 2,
    paddingLeft: 8,
    color: '#666',
  },
  featureList: {
    marginVertical: 12,
  },
  featureItem: {
    fontSize: 14,
    marginVertical: 2,
    paddingLeft: 8,
  },
  collectionInfo: {
    marginVertical: 8,
  },
  collectionItem: {
    fontSize: 14,
    marginVertical: 4,
    paddingLeft: 8,
  },
  collectionName: {
    fontWeight: 'bold',
    color: '#6200EE',
  },
  aboutText: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
  },
  techStack: {
    fontSize: 12,
    color: '#999',
    marginTop: 12,
    fontStyle: 'italic',
  },
});

export default SettingsScreen;