import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert, TextInput } from 'react-native';
import { 
  Title, 
  Paragraph, 
  Text,
  Switch,
  List,
  Divider,
  Snackbar,
  Avatar,
  Chip
} from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { useFirebase } from '../contexts/FirebaseContext';
import { getTotalExpensesByCategory, getTotalProductValue } from '../services/firebase';
import { AnugaCard, AnugaButton, StatusIndicator, ScreenHeader } from '../components/AnugaUI';
import { AnugaColors, AnugaSpacing, AnugaBorderRadius, AnugaShadows, DevanagariStyles } from '../config/theme';

const SettingsScreen: React.FC = () => {
  const { user, userProfile, signOut, updateUserProfile } = useFirebase();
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
      'साइन आउट',
      'क्या आप वाकई साइन आउट करना चाहते हैं?',
      [
        { text: 'रद्द करें', style: 'cancel' },
        {
          text: 'साइन आउट',
          style: 'destructive',
          onPress: async () => {
            try {
              await signOut();
              showSnackbar('सफलतापूर्वक साइन आउट हो गए');
            } catch (error) {
              showSnackbar('साइन आउट करने में समस्या');
            }
          },
        },
      ]
    );
  };

  const handleSignInWithGoogle = async () => {
    showSnackbar('Google साइन इन - डेमो मोड (विकास में)');
  };

  const handleSignInAnonymously = async () => {
    showSnackbar('गेस्ट साइन इन - डेमो मोड (विकास में)');
  };

  const saveProfile = async () => {
    if (!user || !userProfile) {
      showSnackbar('कृपया पहले साइन इन करें');
      return;
    }

    try {
      setLoading(true);
      await updateUserProfile({
        name: userName || userProfile.name,
        phone: userPhone || undefined,
      });
      showSnackbar('प्रोफ़ाइल सफलतापूर्वक अपडेट हो गई');
    } catch (error) {
      showSnackbar('प्रोफ़ाइल अपडेट करने में समस्या');
    } finally {
      setLoading(false);
    }
  };

  const testFirestoreOperations = async () => {
    if (!user) {
      showSnackbar('कृपया पहले साइन इन करें');
      return;
    }

    try {
      setLoading(true);
      const [expenseCategories, productValue] = await Promise.all([
        getTotalExpensesByCategory(user.uid),
        getTotalProductValue(user.uid),
      ]);
      
      const totalExpenses = Object.values(expenseCategories).reduce((sum, amount) => sum + amount, 0);
      showSnackbar(`कुल खर्च: ₹${totalExpenses.toFixed(2)}, प्रोडक्ट वैल्यू: ₹${productValue.toFixed(2)}`);
    } catch (error) {
      showSnackbar('Firestore डेटा लाने में समस्या');
    } finally {
      setLoading(false);
    }
  };

  const clearData = () => {
    Alert.alert(
      'प्रोफ़ाइल डेटा साफ़ करें',
      'यह आपका लोकल प्रोफ़ाइल डेटा साफ़ कर देगा। आपका Firebase डेटा सुरक्षित रहेगा।',
      [
        { text: 'रद्द करें', style: 'cancel' },
        {
          text: 'साफ़ करें',
          style: 'destructive',
          onPress: () => {
            setUserName('');
            setUserPhone('');
            showSnackbar('लोकल डेटा साफ़ कर दिया गया');
          },
        },
      ]
    );
  };

  return (
    <LinearGradient
      colors={[AnugaColors.cream, AnugaColors.sandalwood]}
      style={styles.container}
    >
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <ScreenHeader 
          title="सेटिंग्स ⚙️"
          subtitle="खाता और ऐप सेटिंग्स"
          variant="gradient"
        />

        {/* User Profile Section */}
        {user && userProfile && (
          <AnugaCard 
            headerTitle="उपयोगकर्ता प्रोफ़ाइल 👤"
            variant="default"
            style={styles.sectionCard}
          >
            <View style={styles.profileHeader}>
              <Avatar.Text 
                size={60} 
                label={userProfile.name.charAt(0)} 
                style={{ backgroundColor: AnugaColors.saffron }}
              />
              <View style={styles.profileInfo}>
                <Title style={styles.profileName}>{userProfile.name}</Title>
                <Text style={styles.profileEmail}>{userProfile.email || 'कोई ईमेल नहीं'}</Text>
                <Chip 
                  icon="account" 
                  mode="outlined"
                  style={styles.userTypeChip}
                  textStyle={[DevanagariStyles, { fontSize: 12 }]}
                >
                  {user.isAnonymous ? 'गुमनाम' : 'Google यूज़र'}
                </Chip>
              </View>
            </View>
            
            <View style={styles.inputContainer}>
              <Text style={[styles.inputLabel, DevanagariStyles]}>नाम</Text>
              <TextInput
                value={userName}
                onChangeText={setUserName}
                style={styles.textInput}
                placeholder={userProfile.name}
                placeholderTextColor={AnugaColors.mutedText}
              />
            </View>
            
            <View style={styles.inputContainer}>
              <Text style={[styles.inputLabel, DevanagariStyles]}>फ़ोन नंबर</Text>
              <TextInput
                value={userPhone}
                onChangeText={setUserPhone}
                style={styles.textInput}
                placeholder="फ़ोन नंबर दर्ज करें"
                keyboardType="phone-pad"
                placeholderTextColor={AnugaColors.mutedText}
              />
            </View>
            
            <AnugaButton 
              title="प्रोफ़ाइल सेव करें"
              onPress={saveProfile}
              loading={loading}
              disabled={loading}
              variant="primary"
              size="medium"
              icon="💾"
              style={styles.saveButton}
            />
          </AnugaCard>
        )}

        {/* App Settings */}
        <AnugaCard 
          headerTitle="ऐप सेटिंग्स 📱"
          variant="accent"
          style={styles.sectionCard}
        >
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={[styles.settingTitle, DevanagariStyles]}>डार्क मोड</Text>
              <Text style={[styles.settingDescription, DevanagariStyles]}>रात के समय उपयोग के लिए</Text>
            </View>
            <Switch
              value={darkMode}
              onValueChange={setDarkMode}
              thumbColor={darkMode ? AnugaColors.saffron : AnugaColors.mutedText}
              trackColor={{ false: AnugaColors.linen, true: AnugaColors.sandalwood }}
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={[styles.settingTitle, DevanagariStyles]}>नोटिफिकेशन</Text>
              <Text style={[styles.settingDescription, DevanagariStyles]}>ऐप अलर्ट और अपडेट</Text>
            </View>
            <Switch
              value={notifications}
              onValueChange={setNotifications}
              thumbColor={notifications ? AnugaColors.saffron : AnugaColors.mutedText}
              trackColor={{ false: AnugaColors.linen, true: AnugaColors.sandalwood }}
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={[styles.settingTitle, DevanagariStyles]}>आवाज़ सहायक</Text>
              <Text style={[styles.settingDescription, DevanagariStyles]}>बोलकर कमांड दें</Text>
            </View>
            <Switch
              value={voiceEnabled}
              onValueChange={setVoiceEnabled}
              thumbColor={voiceEnabled ? AnugaColors.saffron : AnugaColors.mutedText}
              trackColor={{ false: AnugaColors.linen, true: AnugaColors.sandalwood }}
            />
          </View>
        </AnugaCard>

        {/* Data Management */}
        <AnugaCard 
          headerTitle="डेटा प्रबंधन 📊"
          variant="minimal"
          style={styles.sectionCard}
        >
          <View style={styles.buttonGroup}>
            <AnugaButton 
              title="Firestore डेटा टेस्ट"
              onPress={testFirestoreOperations}
              loading={loading}
              disabled={loading || !user}
              variant="secondary"
              size="medium"
              icon="🔍"
              style={styles.actionButton}
            />
            
            <AnugaButton 
              title="लोकल डेटा साफ़ करें"
              onPress={clearData}
              variant="outline"
              size="medium"
              icon="🗑️"
              style={styles.actionButton}
            />
          </View>
        </AnugaCard>

        {/* Authentication Options */}
        {!user && (
          <AnugaCard 
            headerTitle="साइन इन विकल्प 🔐"
            variant="accent"
            style={styles.sectionCard}
          >
            <View style={styles.buttonGroup}>
              <AnugaButton 
                title="Google से साइन इन"
                onPress={handleSignInWithGoogle}
                loading={loading}
                disabled={loading}
                variant="primary"
                size="medium"
                icon="🔗"
                style={styles.actionButton}
              />
              
              <AnugaButton 
                title="गुमनाम साइन इन"
                onPress={handleSignInAnonymously}
                loading={loading}
                disabled={loading}
                variant="outline"
                size="medium"
                icon="👤"
                style={styles.actionButton}
              />
            </View>
          </AnugaCard>
        )}

        {/* Sign Out */}
        {user && (
          <AnugaCard 
            headerTitle="खाता 👋"
            variant="default"
            style={styles.sectionCard}
          >
            <AnugaButton 
              title="साइन आउट"
              onPress={handleSignOut}
              variant="outline"
              size="large"
              icon="🚪"
              fullWidth
              style={styles.signOutButton}
            />
          </AnugaCard>
        )}

        {/* App Info */}
        <AnugaCard 
          headerTitle="ऐप जानकारी ℹ️"
          variant="minimal"
          style={styles.sectionCard}
        >
          <View style={styles.appInfo}>
            <Text style={[styles.appInfoText, DevanagariStyles]}>🏺 Anuga - कारीगरों का डिजिटल सहायक</Text>
            <Text style={[styles.appInfoText, DevanagariStyles]}>📱 Version: 1.0.0 (Demo)</Text>
            <Text style={[styles.appInfoText, DevanagariStyles]}>🛠️ बनाया गया React Native और Firebase के साथ</Text>
            <Text style={[styles.appInfoText, DevanagariStyles]}>💝 भारतीय कारीगरों के लिए बनाया गया</Text>
          </View>
        </AnugaCard>

        <View style={styles.bottomPadding} />
      </ScrollView>

      <Snackbar
        visible={snackbarVisible}
        onDismiss={() => setSnackbarVisible(false)}
        duration={3000}
        style={styles.snackbar}
      >
        {snackbarMessage}
      </Snackbar>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  
  // Section Cards
  sectionCard: {
    marginHorizontal: AnugaSpacing.base,
    marginBottom: AnugaSpacing.lg,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: AnugaBorderRadius.lg,
  },
  
  // Profile Section
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: AnugaSpacing.lg,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    padding: AnugaSpacing.base,
    borderRadius: AnugaBorderRadius.lg,
  },
  profileInfo: {
    marginLeft: AnugaSpacing.base,
    flex: 1,
  },
  profileName: {
    fontSize: 20,
    fontWeight: '700',
    color: AnugaColors.primaryText,
    marginBottom: AnugaSpacing.xs,
    lineHeight: 24,
    includeFontPadding: false,
    textAlign: 'left',
  },
  profileEmail: {
    fontSize: 16,
    color: AnugaColors.secondaryText,
    marginBottom: AnugaSpacing.sm,
    lineHeight: 20,
    includeFontPadding: false,
  },
  userTypeChip: {
    alignSelf: 'flex-start',
    backgroundColor: AnugaColors.linen,
    borderColor: AnugaColors.saffron,
  },
  
  // Input styles
  inputContainer: {
    marginVertical: AnugaSpacing.base,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: AnugaSpacing.sm,
    color: AnugaColors.primaryText,
  },
  textInput: {
    borderWidth: 2,
    borderColor: AnugaColors.mutedText,
    borderRadius: AnugaBorderRadius.lg,
    padding: AnugaSpacing.base,
    fontSize: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    color: AnugaColors.primaryText,
    lineHeight: 22,
    includeFontPadding: false,
    ...AnugaShadows.sm,
  },
  saveButton: {
    marginTop: AnugaSpacing.base,
  },
  
  // Settings Items
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: AnugaSpacing.base,
    borderBottomWidth: 1,
    borderBottomColor: AnugaColors.mutedText,
    marginBottom: AnugaSpacing.sm,
  },
  settingInfo: {
    flex: 1,
    marginRight: AnugaSpacing.base,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: AnugaColors.primaryText,
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: 14,
    color: AnugaColors.secondaryText,
  },
  
  // Button Groups
  buttonGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: AnugaSpacing.sm,
  },
  actionButton: {
    flex: 1,
    minWidth: '45%',
  },
  signOutButton: {
    borderColor: AnugaColors.error,
  },
  
  // App Info
  appInfo: {
    alignItems: 'center',
    paddingVertical: AnugaSpacing.sm,
  },
  appInfoText: {
    fontSize: 14,
    color: AnugaColors.primaryText,
    textAlign: 'center',
    marginVertical: AnugaSpacing.xs,
    lineHeight: 22, // Increased for better Hindi text rendering
    paddingVertical: 2,
    includeFontPadding: false,
  },
  
  // Bottom padding and snackbar
  bottomPadding: {
    height: AnugaSpacing['3xl'],
  },
  snackbar: {
    backgroundColor: AnugaColors.charcoal,
    marginBottom: AnugaSpacing.xl,
  },
});

export default SettingsScreen;