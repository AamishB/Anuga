import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, ScrollView, Alert, Animated, Vibration, Dimensions, TouchableOpacity, Modal } from 'react-native';
import { 
  Text,
  ActivityIndicator,
  Surface,
  IconButton,
  Snackbar
} from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import * as Speech from 'expo-speech';
import * as Haptics from 'expo-haptics';
import { useFirebase } from '../contexts/FirebaseContext';
import dialogflowService from '../services/dialogflow';
import voiceExpenseParser from '../services/voiceExpenseParser';
import { addExpense } from '../services/firebase';
import ConversationView from '../components/ConversationView';
import { AnugaColors, AnugaSpacing, AnugaBorderRadius, AnugaShadows, DevanagariStyles } from '../config/theme';

const { width, height } = Dimensions.get('window');

// Voice recognition simulation for Expo compatibility
interface VoiceAssistantState {
  isListening: boolean;
  isSpeaking: boolean;
  isProcessing: boolean;
  currentText: string;
  isActive: boolean;
}

interface ConversationMessage {
  id: string;
  type: 'user' | 'assistant';
  text: string;
  timestamp: Date;
  isHindi?: boolean;
}

const VoiceAssistantScreen: React.FC = () => {
  const { user } = useFirebase();
  
  // Voice assistant state
  const [state, setState] = useState<VoiceAssistantState>({
    isListening: false,
    isSpeaking: false,
    isProcessing: false,
    currentText: '',
    isActive: false
  });
  
  // Conversation and UI state
  const [conversation, setConversation] = useState<ConversationMessage[]>([]);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [conversationModalVisible, setConversationModalVisible] = useState(false);
  
  // Enhanced animation refs
  const pulseAnimation = useRef(new Animated.Value(1)).current;
  const waveAnimation = useRef(new Animated.Value(0)).current;
  const scaleAnimation = useRef(new Animated.Value(0.8)).current;
  const fadeAnimation = useRef(new Animated.Value(0)).current;
  const slideAnimation = useRef(new Animated.Value(height)).current;
  const scrollViewRef = useRef<ScrollView>(null);
  
  useEffect(() => {
    // Initial entrance animation
    Animated.parallel([
      Animated.timing(scaleAnimation, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnimation, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnimation, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
    
    // Add welcome message
    setTimeout(() => {
      addMessage('assistant', 'नमस्ते! मैं आपका AI असिस्टेंट हूँ। मैं आपके खर्च ट्रैक करने और व्यापारिक सलाह देने में मदद कर सकता हूँ। कैसे मदद करूं?', true);
    }, 1200);
    
    // Auto sign-in anonymously if no user is authenticated
    if (!user) {
      console.log('User not authenticated - demo mode');
    }
  }, [user]);

  // Enhanced animation effects
  useEffect(() => {
    if (state.isListening) {
      // Pulse and wave animations for listening
      const pulseSequence = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnimation, {
            toValue: 1.4,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnimation, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      );
      pulseSequence.start();
      const waveSequence = Animated.loop(
        Animated.timing(waveAnimation, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        })
      );
      waveSequence.start();
      return () => {
        pulseSequence.stop();
        waveSequence.stop();
      };
    }
  }, [state.isListening]);

  // Helper to show snackbar
  const showSnackbar = (message: string) => {
    setSnackbarMessage(message);
    setSnackbarVisible(true);
  };

  // Add message to conversation
  const addMessage = (type: 'user' | 'assistant', text: string, isHindi?: boolean) => {
    setConversation(prev => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random()}`,
        type,
        text,
        timestamp: new Date(),
        isHindi,
      },
    ]);
  };

  // Start listening (simulated)
  const startListening = () => {
    setState(prev => ({ ...prev, isListening: true, isActive: true, currentText: '', isProcessing: false }));
    showSnackbar('🎤 बोलना शुरू करें...');
    Vibration.vibrate(50);
    // Simulate voice input after delay
    setTimeout(() => {
      const simulatedText = 'आज 100 रुपए खाना खर्च किया';
      setState(prev => ({ ...prev, isListening: false, currentText: simulatedText, isProcessing: true }));
      processVoiceCommand(simulatedText);
    }, 2000);
  };

  // Stop listening
  const stopListening = () => {
    setState(prev => ({ ...prev, isListening: false }));
    showSnackbar('🎤 सुनना बंद किया');
  };

  // Process voice command
  const processVoiceCommand = async (voiceText: string) => {
    addMessage('user', voiceText);
    setState(prev => ({ ...prev, isProcessing: true }));
    try {
      if (voiceText.includes('रुपए') || voiceText.includes('खर्च') || voiceText.includes('rupees')) {
        await handleExpenseEntry(voiceText);
      } else {
        await handleGeneralQuery(voiceText);
      }
    } catch (error) {
      console.error('Voice command processing error:', error);
      const errorResponse = 'मुझे समझने में समस्या हुई। कृपया पुनः प्रयास करें।';
      addMessage('assistant', errorResponse, true);
      speakResponse(errorResponse, true);
    } finally {
      setState(prev => ({ ...prev, isProcessing: false }));
    }
  };

  const handleExpenseEntry = async (voiceText: string) => {
    try {
      // Parse expense from voice text
      const parsedExpense = voiceExpenseParser.parseExpense(voiceText);
      const validation = voiceExpenseParser.validateExpense(parsedExpense);
      
      if (validation.isValid) {
        if (user?.uid) {
          // Save expense to Firestore for authenticated users
          await addExpense({
            userId: user.uid,
            title: `${parsedExpense.category} Expense`,
            amount: parsedExpense.amount,
            category: parsedExpense.category,
            description: parsedExpense.description,
            date: new Date()
          });
          
          const successResponse = `✅ समझ गया! मैंने ₹${parsedExpense.amount} का ${parsedExpense.category} खर्च सेव कर दिया है।`;
          addMessage('assistant', successResponse, true);
          speakResponse(successResponse, true);
        } else {
          // For demo purposes without authentication
          const successResponse = `✅ समझ गया! ₹${parsedExpense.amount} का ${parsedExpense.category} खर्च। (डेमो मोड - डेटा सेव नहीं हुआ)`;
          addMessage('assistant', successResponse, true);
          speakResponse(successResponse, true);
        }
      } else {
        const errorResponse = '❌ खर्च की जानकारी समझने में समस्या हुई। कृपया राशि और कैटेगरी स्पष्ट रूप से बताएं।';
        addMessage('assistant', errorResponse, true);
        speakResponse(errorResponse, true);
      }
    } catch (error) {
      console.error('Expense entry error:', error);
      const errorResponse = '⚠️ खर्च सेव करने में समस्या हुई। कृपया पुनः प्रयास करें।';
      addMessage('assistant', errorResponse, true);
      speakResponse(errorResponse, true);
    }
  };

  const handleGeneralQuery = async (voiceText: string) => {
    try {
      // Use Dialogflow service for general queries
      const response = await dialogflowService.mockDetectIntent(voiceText);
      const responseText = response.queryResult.fulfillmentText;
      
      addMessage('assistant', responseText, true);
      speakResponse(responseText, true);
      
    } catch (error) {
      const fallbackResponse = '🤔 मैं आपकी सहायता करने की कोशिश कर रहा हूँ। कृपया अपना सवाल दोबारा पूछें।';
      addMessage('assistant', fallbackResponse, true);
      speakResponse(fallbackResponse, true);
    }
  };

  const speakResponse = (text: string, isHindi: boolean = false) => {
    setState(prev => ({ ...prev, isSpeaking: true }));
    
    Speech.speak(text, {
      language: isHindi ? 'hi-IN' : 'en-US',
      pitch: 1.0,
      rate: 0.8,
      onDone: () => setState(prev => ({ ...prev, isSpeaking: false })),
      onStopped: () => setState(prev => ({ ...prev, isSpeaking: false })),
      onError: (error) => {
        console.error('TTS Error:', error);
        setState(prev => ({ ...prev, isSpeaking: false }));
        showSnackbar('आवाज में समस्या हुई');
      },
    });
  };

  const stopSpeaking = () => {
    Speech.stop();
    setState(prev => ({ ...prev, isSpeaking: false }));
  };

  const clearConversation = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setConversation([]);
    setTimeout(() => {
      addMessage('assistant', 'नमस्ते! मैं आपका AI असिस्टेंट हूँ। कैसे मदद कर सकता हूँ?', true);
    }, 300);
  };

  const quickActions = [
    { icon: '💰', title: 'खर्च जोड़ें', command: 'आज 100 रुपए खाना खर्च किया', color: [AnugaColors.saffron, AnugaColors.deepSaffron] },
    { icon: '📊', title: 'रिपोर्ट देखें', command: 'मेरे इस महीने के खर्च बताओ', color: [AnugaColors.indigo, AnugaColors.lightIndigo] },
    { icon: '💡', title: 'सलाह लें', command: 'व्यापार की सलाह दो', color: [AnugaColors.terracotta, AnugaColors.deepTerracotta] },
    { icon: '❓', title: 'हेल्प', command: 'मैं क्या कर सकता हूँ?', color: [AnugaColors.brass, AnugaColors.copper] },
  ];

  const getStatusConfig = () => {
    const authStatus = user ? '🔐' : '🔓';
    if (state.isListening) {
      return { 
        text: `🎧 सुन रहा हूँ... ${authStatus}`, 
        color: [AnugaColors.success, '#45A049'], 
        textColor: AnugaColors.whiteText 
      };
    } else if (state.isSpeaking) {
      return { 
        text: `🔊 बोल रहा हूँ... ${authStatus}`, 
        color: [AnugaColors.indigo, AnugaColors.lightIndigo], 
        textColor: AnugaColors.whiteText 
      };
    } else if (state.isProcessing) {
      return { 
        text: `🧠 सोच रहा हूँ... ${authStatus}`, 
        color: [AnugaColors.saffron, AnugaColors.deepSaffron], 
        textColor: AnugaColors.whiteText 
      };
    } else {
      return { 
        text: `💤 सुनने को तैयार ${authStatus}`, 
        color: [AnugaColors.cream, AnugaColors.sandalwood], 
        textColor: AnugaColors.primaryText 
      };
    }
  };

  return (
    <View style={styles.container}>
      {/* Background Gradient */}
      <LinearGradient
        colors={[AnugaColors.cream, AnugaColors.sandalwood, AnugaColors.linen]}
        style={styles.backgroundGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      <ScrollView
        ref={scrollViewRef}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={true}
        keyboardShouldPersistTaps="handled"
      >
        <Animated.View style={[styles.contentContainer, {
          opacity: fadeAnimation,
          transform: [
            { scale: scaleAnimation },
            { translateY: slideAnimation }
          ]
        }]}
        >
          {/* Header Section */}
          <View style={styles.header}>
            <Text style={styles.title}>🏺 Anuga</Text>
            <Text style={[styles.subtitle, DevanagariStyles]}>आपका स्मार्ट सहायक</Text>
          </View>
          {/* Voice Status Display */}
          <Animated.View style={styles.statusSection}>
            <LinearGradient
              colors={getStatusConfig().color as [string, string, ...string[]]}
              style={styles.statusContainer}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <BlurView intensity={20} style={styles.statusBlur}>
                <Text style={[styles.statusText, { color: getStatusConfig().textColor }]}>
                  {getStatusConfig().text}
                </Text>
                {state.isProcessing && <ActivityIndicator size="small" color="#ffffff" style={styles.statusLoader} />}
              </BlurView>
            </LinearGradient>
          </Animated.View>
          {/* Current Text Display */}
          {state.currentText && (
            <Animated.View style={styles.currentTextContainer}>
              <Text style={styles.currentTextLabel}>आपने कहा:</Text>
              <Text style={styles.currentText}>
                "{state.currentText}"
              </Text>
            </Animated.View>
          )}
          {/* Main Voice Button */}
          <View style={styles.voiceButtonSection}>
            {/* Animated Ripple Rings */}
            <Animated.View style={[styles.rippleRing, styles.rippleRing1, {
              opacity: waveAnimation.interpolate({ inputRange: [0, 1], outputRange: [0.6, 0] }),
              transform: [{ scale: waveAnimation.interpolate({ inputRange: [0, 1], outputRange: [1, 2.5] }) }]
            }]} />
            <Animated.View style={[styles.rippleRing, styles.rippleRing2, {
              opacity: waveAnimation.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 0.4, 0] }),
              transform: [{ scale: waveAnimation.interpolate({ inputRange: [0, 1], outputRange: [1, 2] }) }]
            }]} />
            {/* Main Voice Button */}
            <TouchableOpacity
              style={styles.voiceButtonContainer}
              onPress={state.isListening ? stopListening : startListening}
              disabled={state.isProcessing}
              activeOpacity={0.8}
            >
              <Animated.View style={[styles.voiceButton, { transform: [{ scale: pulseAnimation }] }]}
              >
                <LinearGradient
                  colors={state.isListening ? [AnugaColors.error, '#ff3838'] : [AnugaColors.saffron, AnugaColors.deepSaffron]}
                  style={styles.voiceButtonGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <Text style={styles.voiceButtonIcon}>
                    {state.isListening ? '⏹️' : '🎤'}
                  </Text>
                </LinearGradient>
              </Animated.View>
            </TouchableOpacity>
            {/* Stop Speaking Button */}
            {state.isSpeaking && (
              <TouchableOpacity style={styles.stopButton} onPress={stopSpeaking}>
                <Text style={styles.stopButtonText}>⏹️ रुकें</Text>
              </TouchableOpacity>
            )}
          </View>
          {/* Quick Actions */}
          <View style={styles.quickActionsContainer}>
            <Text style={[styles.quickActionsTitle, DevanagariStyles]}>त्वरित कार्य</Text>
            <View style={styles.quickActionsGrid}>
              <View style={styles.quickActionsRow}>
                {quickActions.slice(0, 2).map((action, index) => (
                  <TouchableOpacity
                    key={index}
                    style={styles.quickActionButton}
                    onPress={() => processVoiceCommand(action.command)}
                    disabled={state.isListening || state.isProcessing || state.isSpeaking}
                    activeOpacity={0.8}
                  >
                    <LinearGradient
                      colors={action.color as [string, string, ...string[]]}
                      style={styles.quickActionGradient}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                    >
                      <Text style={styles.quickActionIcon}>{action.icon}</Text>
                      <Text style={styles.quickActionTitle}>{action.title}</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                ))}
              </View>
              <View style={styles.quickActionsRow}>
                {quickActions.slice(2, 4).map((action, index) => (
                  <TouchableOpacity
                    key={index + 2}
                    style={styles.quickActionButton}
                    onPress={() => processVoiceCommand(action.command)}
                    disabled={state.isListening || state.isProcessing || state.isSpeaking}
                    activeOpacity={0.8}
                  >
                    <LinearGradient
                      colors={action.color as [string, string, ...string[]]}
                      style={styles.quickActionGradient}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                    >
                      <Text style={styles.quickActionIcon}>{action.icon}</Text>
                      <Text style={styles.quickActionTitle}>{action.title}</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
          {/* Extra spacing for better scrolling */}
          <View style={styles.bottomSpacing} />
        </Animated.View>
      </ScrollView>
      {/* Floating Conversation Button (outside ScrollView) */}
      <TouchableOpacity
        style={styles.conversationButton}
        onPress={() => setConversationModalVisible(true)}
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={[AnugaColors.indigo, AnugaColors.lightIndigo]}
          style={styles.conversationButtonGradient}
        >
          <Text style={styles.conversationButtonText}>💬</Text>
          {conversation.length > 1 && (
            <View style={styles.conversationBadge}>
              <Text style={styles.conversationBadgeText}>{conversation.length - 1}</Text>
            </View>
          )}
        </LinearGradient>
      </TouchableOpacity>
      {/* Modal overlays everything */}
      <Modal
        visible={conversationModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setConversationModalVisible(false)}
      >
        <ConversationView
          conversation={conversation}
          isProcessing={state.isProcessing}
          isSpeaking={state.isSpeaking}
          onSpeakMessage={speakResponse}
          onClear={() => {
            clearConversation();
          }}
          onClose={() => setConversationModalVisible(false)}
        />
      </Modal>
      <Snackbar
        visible={snackbarVisible}
        onDismiss={() => setSnackbarVisible(false)}
        duration={3000}
        style={styles.snackbar}
      >
        {snackbarMessage}
      </Snackbar>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: AnugaSpacing.lg,
  },
  backgroundGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  contentContainer: {
    flexGrow: 1,
    paddingHorizontal: AnugaSpacing.lg,
    paddingTop: 60, // Adjusted for full screen - status bar is now hidden
    paddingBottom: AnugaSpacing.xl,
    minHeight: height, // Full height since no status bar
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: AnugaSpacing['2xl'],
    width: '100%',
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: AnugaColors.saffron,
    textAlign: 'center',
    letterSpacing: -0.5,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  subtitle: {
    fontSize: 16,
    color: AnugaColors.secondaryText,
    textAlign: 'center',
    marginTop: AnugaSpacing.sm,
    fontWeight: '500',
  },
  statusSection: {
    alignItems: 'center',
    marginBottom: AnugaSpacing.lg,
    width: '100%',
  },
  statusContainer: {
    borderRadius: AnugaBorderRadius.xl,
    overflow: 'hidden',
    ...AnugaShadows.lg,
  },
  statusBlur: {
    paddingHorizontal: AnugaSpacing.lg,
    paddingVertical: AnugaSpacing.base,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusText: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 20,
    flexWrap: 'wrap',
    maxWidth: '90%',
  },
  statusLoader: {
    marginLeft: AnugaSpacing.sm,
  },
  currentTextContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: AnugaSpacing.lg,
    paddingVertical: AnugaSpacing.base,
    borderRadius: AnugaBorderRadius.xl,
    marginTop: AnugaSpacing.lg,
    marginHorizontal: AnugaSpacing.sm,
    borderWidth: 1,
    borderColor: AnugaColors.saffron,
    ...AnugaShadows.base,
  },
  currentTextLabel: {
    marginBottom: AnugaSpacing.sm,
    fontWeight: '500',
    ...DevanagariStyles,
  },
  currentText: {
    fontSize: 16,
    color: AnugaColors.primaryText,
    fontStyle: 'italic',
    fontWeight: '500',
  },
  voiceButtonSection: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: AnugaSpacing['2xl'],
    position: 'relative',
    width: '100%',
  },
  rippleRing: {
    position: 'absolute',
    borderWidth: 2,
    borderRadius: 100,
  },
  rippleRing1: {
    width: 140,
    height: 140,
    borderColor: AnugaColors.saffron,
  },
  rippleRing2: {
    width: 180,
    height: 180,
    borderColor: AnugaColors.deepSaffron,
  },
  voiceButtonContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  voiceButton: {
    width: 120,
    height: 120,
    borderRadius: 60,
    ...AnugaShadows.xl,
    elevation: 8,
  },
  voiceButtonGradient: {
    width: '100%',
    height: '100%',
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  voiceButtonIcon: {
    fontSize: 48,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  stopButton: {
    marginTop: AnugaSpacing.lg,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: AnugaSpacing.lg,
    paddingVertical: AnugaSpacing.sm,
    borderRadius: AnugaBorderRadius.xl,
    borderWidth: 1,
    borderColor: AnugaColors.error,
    ...AnugaShadows.base,
  },
  stopButtonText: {
    fontWeight: '600',
    ...DevanagariStyles,
  },
  quickActionsContainer: {
    marginTop: AnugaSpacing.xl,
    marginBottom: AnugaSpacing.lg,
    width: '100%',
  },
  quickActionsTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: AnugaColors.primaryText,
    textAlign: 'center',
    marginBottom: AnugaSpacing.lg,
  },
  quickActionsGrid: {
    width: '100%',
  },
  quickActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: AnugaSpacing.sm,
    paddingHorizontal: AnugaSpacing.sm,
  },
  quickActionButton: {
    width: '48%', // Simple percentage width
    borderRadius: AnugaBorderRadius.lg,
    overflow: 'hidden',
    ...AnugaShadows.base,
  },
  quickActionGradient: {
    paddingVertical: AnugaSpacing.lg,
    paddingHorizontal: AnugaSpacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 100,
    width: '100%',
  },
  quickActionIcon: {
    fontSize: 28,
    marginBottom: AnugaSpacing.sm,
  },
  quickActionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: AnugaColors.whiteText,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
    lineHeight: 18,
    flexWrap: 'wrap',
  },
  conversationButton: {
    position: 'absolute',
    bottom: AnugaSpacing.xl,
    right: AnugaSpacing.lg,
    width: 60,
    height: 60,
    borderRadius: 30,
    ...AnugaShadows.lg,
  },
  conversationButtonGradient: {
    width: '100%',
    height: '100%',
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  conversationButtonText: {
    fontSize: 24,
  },
  conversationBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: AnugaColors.error,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: AnugaColors.whiteText,
  },
  conversationBadgeText: {
    color: AnugaColors.whiteText,
    fontSize: 12,
    fontWeight: '700',
  },
  snackbar: {
    backgroundColor: AnugaColors.charcoal,
    marginBottom: 100,
  },
  bottomSpacing: {
    height: AnugaSpacing['4xl'],
  },
});

export default VoiceAssistantScreen;