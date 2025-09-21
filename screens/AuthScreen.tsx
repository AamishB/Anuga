import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { 
  Title, 
  Paragraph, 
  TextInput,
  Text,
  Snackbar,
  HelperText,
  Divider
} from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { useFirebase } from '../contexts/FirebaseContext';
import { AnugaCard, AnugaButton } from '../components/AnugaUI';
import { AnugaTheme, AnugaColors, AnugaSpacing, AnugaBorderRadius } from '../config/theme';

interface FormData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  general?: string;
}

const AuthScreen: React.FC = () => {
  const { signIn, signUp, resetPassword, loading } = useFirebase();
  const [isSignUp, setIsSignUp] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const showSnackbar = (message: string) => {
    setSnackbarMessage(message);
    setSnackbarVisible(true);
  };

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    // Email validation
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    // Password validation
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    // Sign up specific validations
    if (isSignUp) {
      if (!formData.name.trim()) {
        newErrors.name = 'Full name is required';
      } else if (formData.name.trim().length < 2) {
        newErrors.name = 'Full name must be at least 2 characters';
      }

      if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Passwords do not match';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      setErrors({});
      
      if (isSignUp) {
        await signUp({
          name: formData.name.trim(),
          email: formData.email.trim().toLowerCase(),
          password: formData.password
        });
        showSnackbar('Account created successfully! Please check your email for verification.');
      } else {
        await signIn({
          email: formData.email.trim().toLowerCase(),
          password: formData.password
        });
        showSnackbar('Welcome back!');
      }
    } catch (error: any) {
      console.error('Auth error:', error);
      setErrors({ general: error.message });
    }
  };

  const handleForgotPassword = async () => {
    if (!formData.email.trim()) {
      setErrors({ email: 'Please enter your email address' });
      return;
    }

    if (!validateEmail(formData.email)) {
      setErrors({ email: 'Please enter a valid email address' });
      return;
    }

    try {
      setErrors({});
      await resetPassword(formData.email.trim().toLowerCase());
      showSnackbar('Password reset email sent! Please check your inbox.');
      setShowForgotPassword(false);
    } catch (error: any) {
      console.error('Reset password error:', error);
      setErrors({ general: error.message });
    }
  };

  const updateFormData = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear specific field error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const switchMode = () => {
    setIsSignUp(!isSignUp);
    setShowForgotPassword(false);
    setErrors({});
    setFormData({
      name: '',
      email: formData.email, // Keep email when switching
      password: '',
      confirmPassword: ''
    });
  };

  if (showForgotPassword) {
    return (
      <LinearGradient
        colors={[AnugaColors.cream, AnugaColors.sandalwood]}
        style={styles.container}
      >
        <KeyboardAvoidingView 
          style={styles.keyboardContainer} 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <ScrollView contentContainerStyle={styles.scrollContainer}>
            <View style={styles.logoContainer}>
              <Text style={styles.logo}>🏺</Text>
              <Text style={styles.appName}>Anuga</Text>
              <Text style={styles.appTagline}>कारीगरों का डिजिटल सहायक</Text>
            </View>

            <AnugaCard variant="minimal" style={styles.authCard}>
              <Title style={styles.title}>पासवर्ड रीसेट करें 🔐</Title>
              <Paragraph style={styles.subtitle}>
                अपना ईमेल एड्रेस डालें, हम आपको पासवर्ड रीसेट का लिंक भेजेंगे।
              </Paragraph>

              <TextInput
                label="ईमेल एड्रेस"
                value={formData.email}
                onChangeText={(value) => updateFormData('email', value)}
                mode="outlined"
                style={styles.input}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                error={!!errors.email}
                theme={{
                  colors: {
                    primary: AnugaColors.saffron,
                    outline: AnugaColors.stone,
                  },
                }}
              />
              <HelperText type="error" visible={!!errors.email}>
                {errors.email}
              </HelperText>

              {errors.general && (
                <Text style={styles.errorText}>{errors.general}</Text>
              )}

              <AnugaButton 
                title="रीसेट ईमेल भेजें"
                onPress={handleForgotPassword}
                variant="primary"
                size="large"
                icon="📧"
                loading={loading}
                disabled={loading}
                fullWidth
                style={styles.submitButton}
              />

              <AnugaButton 
                title="साइन इन पर वापस जाएं"
                onPress={() => setShowForgotPassword(false)}
                variant="outline"
                style={styles.switchButton}
              />
            </AnugaCard>
          </ScrollView>

          <Snackbar
            visible={snackbarVisible}
            onDismiss={() => setSnackbarVisible(false)}
            duration={4000}
            style={styles.snackbar}
          >
            {snackbarMessage}
          </Snackbar>
        </KeyboardAvoidingView>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient
      colors={[AnugaColors.cream, AnugaColors.sandalwood]}
      style={styles.container}
    >
      <KeyboardAvoidingView 
        style={styles.keyboardContainer} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          <View style={styles.logoContainer}>
            <Text style={styles.logo}>🏺</Text>
            <Text style={styles.appName}>Anuga</Text>
            <Text style={styles.appTagline}>कारीगरों का डिजिटल सहायक</Text>
          </View>

          {/* Judge Bypass Button */}
          <AnugaButton 
            title="🎯 Dev Access"
            onPress={async () => {
              try {
                setErrors({});
                await signIn({
                  email: 't6055842@gmail.com',
                  password: 'Test@123'
                });
                showSnackbar('Judge access granted! Welcome to Anuga demo.');
              } catch (error: any) {
                console.error('Judge bypass error:', error);
                setErrors({ general: `Demo login failed: ${error.message}` });
              }
            }}
            variant="primary"
            size="medium"
            loading={loading}
            disabled={loading}
            fullWidth
            style={styles.judgeBypassButton}
          />

          <AnugaCard variant="minimal" style={styles.authCard}>
            <Title style={styles.title}>
              {isSignUp ? 'नया खाता बनाएं 🚀' : 'वापस स्वागत है �'}
            </Title>
            <Paragraph style={styles.subtitle}>
              {isSignUp 
                ? 'अपनी व्यापारिक यात्रा शुरू करें और अपने वित्त को ट्रैक करें'
                : 'अपने वित्तीय डैशबोर्ड में साइन इन करें'
              }
            </Paragraph>

            {isSignUp && (
              <>
                <TextInput
                  label="पूरा नाम"
                  value={formData.name}
                  onChangeText={(value) => updateFormData('name', value)}
                  mode="outlined"
                  style={styles.input}
                  autoCapitalize="words"
                  autoComplete="name"
                  error={!!errors.name}
                  theme={{
                    colors: {
                      primary: AnugaColors.saffron,
                      outline: AnugaColors.stone,
                    },
                  }}
                />
                <HelperText type="error" visible={!!errors.name}>
                  {errors.name}
                </HelperText>
              </>
            )}

            <TextInput
              label="ईमेल एड्रेस"
              value={formData.email}
              onChangeText={(value) => updateFormData('email', value)}
              mode="outlined"
              style={styles.input}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              error={!!errors.email}
              theme={{
                colors: {
                  primary: AnugaColors.saffron,
                  outline: AnugaColors.stone,
                },
              }}
            />
            <HelperText type="error" visible={!!errors.email}>
              {errors.email}
            </HelperText>

            <TextInput
              label="पासवर्ड"
              value={formData.password}
              onChangeText={(value) => updateFormData('password', value)}
              mode="outlined"
              style={styles.input}
              secureTextEntry={!showPassword}
              autoComplete={isSignUp ? 'new-password' : 'current-password'}
              error={!!errors.password}
              theme={{
                colors: {
                  primary: AnugaColors.saffron,
                  outline: AnugaColors.stone,
                },
              }}
              right={
                <TextInput.Icon 
                  icon={showPassword ? 'eye-off' : 'eye'} 
                  onPress={() => setShowPassword(!showPassword)}
                />
              }
            />
            <HelperText type="error" visible={!!errors.password}>
              {errors.password}
            </HelperText>

            {isSignUp && (
              <>
                <TextInput
                  label="पासवर्ड दोबारा डालें"
                  value={formData.confirmPassword}
                  onChangeText={(value) => updateFormData('confirmPassword', value)}
                  mode="outlined"
                  style={styles.input}
                  secureTextEntry={!showPassword}
                  autoComplete="new-password"
                  error={!!errors.confirmPassword}
                  theme={{
                    colors: {
                      primary: AnugaColors.saffron,
                      outline: AnugaColors.stone,
                    },
                  }}
                />
                <HelperText type="error" visible={!!errors.confirmPassword}>
                  {errors.confirmPassword}
                </HelperText>
              </>
            )}

            {errors.general && (
              <Text style={styles.errorText}>{errors.general}</Text>
            )}

            <AnugaButton 
              title={isSignUp ? 'खाता बनाएं' : 'साइन इन करें'}
              onPress={handleSubmit}
              variant="primary"
              size="large"
              icon={isSignUp ? '🚀' : '🔑'}
              loading={loading}
              disabled={loading}
              fullWidth
              style={styles.submitButton}
            />

            {!isSignUp && (
              <AnugaButton 
                title="पासवर्ड भूल गए?"
                onPress={() => setShowForgotPassword(true)}
                variant="minimal"
                style={styles.forgotButton}
              />
            )}

            <Divider style={styles.divider} />

            <AnugaButton 
              title={isSignUp 
                ? 'पहले से खाता है? साइन इन करें' 
                : "खाता नहीं है? साइन अप करें"
              }
              onPress={switchMode}
              variant="outline"
              style={styles.switchButton}
            />
          </AnugaCard>
        </ScrollView>

        <Snackbar
          visible={snackbarVisible}
          onDismiss={() => setSnackbarVisible(false)}
          duration={4000}
          style={styles.snackbar}
        >
          {snackbarMessage}
        </Snackbar>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardContainer: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: AnugaSpacing.lg,
    paddingVertical: AnugaSpacing.xl,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: AnugaSpacing['3xl'],
    paddingTop: AnugaSpacing.xl,
  },
  logo: {
    fontSize: 80,
    marginBottom: AnugaSpacing.base,
  },
  appName: {
    fontSize: 36,
    fontWeight: '800',
    color: AnugaColors.saffron,
    marginBottom: AnugaSpacing.xs,
    textShadowColor: 'rgba(0, 0, 0, 0.1)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  appTagline: {
    fontSize: 16,
    color: AnugaColors.secondaryText,
    fontWeight: '500',
    textAlign: 'center',
  },
  authCard: {
    marginHorizontal: 0,
    backgroundColor: AnugaColors.offWhite,
    borderRadius: AnugaBorderRadius.xl,
    paddingVertical: AnugaSpacing.lg,
    paddingHorizontal: AnugaSpacing.lg,
  },
  title: {
    textAlign: 'center',
    marginBottom: AnugaSpacing.sm,
    fontSize: 24,
    fontWeight: '700',
    color: AnugaColors.primaryText,
  },
  subtitle: {
    textAlign: 'center',
    marginBottom: AnugaSpacing.xl,
    color: AnugaColors.secondaryText,
    fontSize: 15,
    lineHeight: 22,
  },
  input: {
    marginBottom: AnugaSpacing.xs,
    backgroundColor: 'transparent',
  },
  submitButton: {
    marginTop: AnugaSpacing.base,
    marginBottom: AnugaSpacing.base,
  },
  forgotButton: {
    marginVertical: AnugaSpacing.xs,
    alignSelf: 'center',
  },
  divider: {
    marginVertical: AnugaSpacing.lg,
    backgroundColor: AnugaColors.mutedText,
  },
  switchButton: {
    marginTop: AnugaSpacing.sm,
  },
  errorText: {
    color: AnugaColors.error,
    textAlign: 'center',
    marginBottom: AnugaSpacing.base,
    fontSize: 14,
    fontWeight: '500',
  },
  snackbar: {
    backgroundColor: AnugaColors.charcoal,
    marginBottom: AnugaSpacing.xl,
  },
  judgeBypassButton: {
    marginBottom: AnugaSpacing.lg,
    backgroundColor: AnugaColors.saffron,
    borderWidth: 2,
    borderColor: AnugaColors.cream,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    alignSelf: 'center',
  },
});

export default AuthScreen;