import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, ScrollView, Animated, Dimensions, TouchableOpacity, Modal } from 'react-native';
import { 
  Text,
  ActivityIndicator,
  Snackbar
} from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { useFirebase } from '../contexts/FirebaseContext';
import { voiceAssistantOrchestrator, VoiceInteractionResult } from '../services/voiceAssistantOrchestrator';
import type { VoiceAssistantState } from '../services/voiceAssistantOrchestrator';
import ConversationView from '../components/ConversationView';
import { AnugaColors, AnugaSpacing, AnugaBorderRadius, AnugaShadows, DevanagariStyles } from '../config/theme';

const { width, height } = Dimensions.get('window');

interface ConversationMessage {
  id: string;
  type: 'user' | 'assistant';
  text: string;
  timestamp: Date;
  isHindi?: boolean;
}

const VoiceAssistantScreen: React.FC = () => {
  const { user } = useFirebase();
  
  // Voice assistant state from orchestrator
  const [assistantState, setAssistantState] = useState<VoiceAssistantState>(
    voiceAssistantOrchestrator.getState()
  );
  
  // Conversation and UI state
  const [conversation, setConversation] = useState<ConversationMessage[]>([]);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [conversationModalVisible, setConversationModalVisible] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  
  // Enhanced animation refs
  const pulseAnimation = useRef(new Animated.Value(1)).current;
  const waveAnimation = useRef(new Animated.Value(0)).current;
  const scaleAnimation = useRef(new Animated.Value(0.8)).current;
  const fadeAnimation = useRef(new Animated.Value(0)).current;
  const slideAnimation = useRef(new Animated.Value(height)).current;
  const scrollViewRef = useRef<ScrollView>(null);
  
  useEffect(() => {
    initializeVoiceAssistant();
    setupAnimations();
    
    // Setup status listener
    const statusListener = (state: VoiceAssistantState) => {
      setAssistantState(state);
    };
    
    voiceAssistantOrchestrator.addStatusListener(statusListener);
    
    // Cleanup on unmount
    return () => {
      voiceAssistantOrchestrator.removeStatusListener(statusListener);
      voiceAssistantOrchestrator.cleanup();
    };
  }, []);
  
  useEffect(() => {
    if (isInitialized && conversation.length === 0) {
      // Add welcome message after initialization
      setTimeout(() => {
        addMessage('assistant', 'नमस्ते! मैं अनुगा हूँ, आपका AI असिस्टेंट। मैं Google Cloud AI से powered हूँ और आपके खर्च ट्रैक करने तथा व्यापारिक सलाह देने में मदद कर सकता हूँ। कैसे मदद करूं?', true);
      }, 1000);
    }
  }, [isInitialized]);

  const initializeVoiceAssistant = async () => {
    try {
      console.log('🚀 Initializing Voice Assistant with Google Cloud AI...');
      
      // Create a simple user object for the orchestrator if Firebase user exists
      let simpleUser = undefined;
      if (user) {
        simpleUser = {
          uid: user.uid,
          name: user.displayName || 'User',
          email: user.email || '',
          businessType: 'Artisan',
          createdAt: new Date(),
          updatedAt: new Date(),
        };
      }
      
      const success = await voiceAssistantOrchestrator.initialize(simpleUser);
      
      if (success) {
        setIsInitialized(true);
        showSnackbar('🤖 AI Assistant ready!');
        console.log('✅ Voice Assistant initialized successfully');
      } else {
        showSnackbar('⚠️ AI services partially available');
        setIsInitialized(true); // Still allow usage with fallback
      }
      
      // Log service availability
      const serviceStatus = voiceAssistantOrchestrator.getServiceStatus();
      console.log('📊 Service Status:', serviceStatus);
      
    } catch (error) {
      console.error('❌ Failed to initialize Voice Assistant:', error);
      showSnackbar('❌ Initialization failed');
      setIsInitialized(true); // Allow fallback usage
    }
  };

  const setupAnimations = () => {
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
  };

  // Enhanced animation effects
  useEffect(() => {
    if (assistantState.isListening) {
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
  }, [assistantState.isListening]);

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

  // Start voice interaction using orchestrator
  const startVoiceInteraction = async () => {
    try {
      if (!isInitialized) {
        showSnackbar('⚠️ AI Assistant initializing...');
        return;
      }

      if (assistantState.isActive) {
        showSnackbar('🎤 Already listening...');
        return;
      }

      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      showSnackbar('🎤 बोलना शुरू करें...');
      
      // Start the complete voice interaction
      const result: VoiceInteractionResult = await voiceAssistantOrchestrator.startVoiceInteraction();
      
      if (result.success) {
        // Add messages to conversation
        if (result.userText) {
          addMessage('user', result.userText);
        }
        
        if (result.aiResponse) {
          addMessage('assistant', result.aiResponse, true);
        }
        
        // Show success feedback
        if (result.expensesParsed > 0) {
          showSnackbar(`💰 ${result.expensesParsed} expense(s) saved!`);
        }
        
        console.log(`✅ Voice interaction completed in ${result.processingTime}ms`);
      } else {
        showSnackbar(`❌ ${result.error || 'Voice interaction failed'}`);
      }
      
    } catch (error) {
      console.error('❌ Voice interaction error:', error);
      showSnackbar('❌ Voice interaction failed');
    }
  };

  // Stop voice interaction
  const stopVoiceInteraction = async () => {
    try {
      await voiceAssistantOrchestrator.stopVoiceInteraction();
      showSnackbar('⏹️ Stopped');
    } catch (error) {
      console.error('❌ Failed to stop voice interaction:', error);
      showSnackbar('❌ Failed to stop');
    }
  };

  // Process quick action commands
  const processQuickAction = async (command: string) => {
    try {
      if (assistantState.isActive) {
        showSnackbar('🤖 AI busy, please wait...');
        return;
      }

      // Add user message
      addMessage('user', command);
      
      // Process with Gemini AI (text-only)
      const response = await voiceAssistantOrchestrator.processTextMessage(command);
      
      // Add AI response
      addMessage('assistant', response.text, true);
      
      // Show success feedback for expenses
      if (response.expenseParsed && response.expenseParsed.length > 0) {
        showSnackbar(`💰 ${response.expenseParsed.length} expense(s) parsed!`);
      }
      
    } catch (error) {
      console.error('❌ Quick action error:', error);
      const errorResponse = 'क्षमा करें, कुछ समस्या हुई। कृपया पुनः प्रयास करें।';
      addMessage('assistant', errorResponse, true);
      showSnackbar('❌ Processing failed');
    }
  };

  const clearConversation = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setConversation([]);
    voiceAssistantOrchestrator.clearConversationHistory();
    
    setTimeout(() => {
      addMessage('assistant', 'नमस्ते! मैं अनुगा हूँ। कैसे मदद कर सकता हूँ?', true);
    }, 300);
  };

  // Define quick actions
  const quickActions = [
    { 
      icon: '💰', 
      title: 'खर्च जोड़ें', 
      command: 'आज ₹100 खाना खर्च किया', 
      color: [AnugaColors.saffron, AnugaColors.deepSaffron] 
    },
    { 
      icon: '📊', 
      title: 'रिपोर्ट देखें', 
      command: 'मेरे इस महीने के खर्च बताओ', 
      color: [AnugaColors.indigo, AnugaColors.lightIndigo] 
    },
    { 
      icon: '💡', 
      title: 'सलाह लें', 
      command: 'व्यापार की सलाह दो', 
      color: [AnugaColors.terracotta, AnugaColors.deepTerracotta] 
    },
    { 
      icon: '❓', 
      title: 'हेल्प', 
      command: 'आप क्या कर सकते हैं?', 
      color: [AnugaColors.brass, AnugaColors.copper] 
    },
  ];

  const getStatusConfig = () => {
    const authStatus = user ? '🔐' : '🔓';
    const serviceStatus = voiceAssistantOrchestrator.getServiceStatus();
    const serviceIcons = `${serviceStatus.gemini ? '🤖' : '❌'}${serviceStatus.stt ? '🎤' : '❌'}${serviceStatus.tts ? '🔊' : '❌'}`;
    
    if (!isInitialized) {
      return { 
        text: `⚙️ Initializing AI... ${authStatus}`, 
        color: [AnugaColors.cream, AnugaColors.sandalwood], 
        textColor: AnugaColors.primaryText 
      };
    }
    
    if (assistantState.isListening) {
      return { 
        text: `🎧 सुन रहा हूँ... ${authStatus} ${serviceIcons}`, 
        color: [AnugaColors.success, '#45A049'], 
        textColor: AnugaColors.whiteText 
      };
    } else if (assistantState.isSpeaking) {
      return { 
        text: `🔊 बोल रहा हूँ... ${authStatus} ${serviceIcons}`, 
        color: [AnugaColors.indigo, AnugaColors.lightIndigo], 
        textColor: AnugaColors.whiteText 
      };
    } else if (assistantState.isProcessing) {
      return { 
        text: `🧠 सोच रहा हूँ... ${authStatus} ${serviceIcons}`, 
        color: [AnugaColors.saffron, AnugaColors.deepSaffron], 
        textColor: AnugaColors.whiteText 
      };
    } else if (assistantState.lastError) {
      return { 
        text: `❌ ${assistantState.lastError} ${authStatus}`, 
        color: [AnugaColors.error, '#ff3838'], 
        textColor: AnugaColors.whiteText 
      };
    } else {
      return { 
        text: `💤 Google AI ready ${authStatus} ${serviceIcons}`, 
        color: [AnugaColors.cream, AnugaColors.sandalwood], 
        textColor: AnugaColors.primaryText 
      };
    }
  };

  // Mock speech function for TTS feedback
  const speakResponse = async (text: string, isHindi: boolean = false) => {
    try {
      // This would use the TTS service from orchestrator
      // For now, just show visual feedback
      showSnackbar('🔊 Speaking...');
    } catch (error) {
      console.error('TTS Error:', error);
      showSnackbar('❌ Speech failed');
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
            <Text style={styles.title}>🏺 Anuga AI</Text>
            <Text style={[styles.subtitle, DevanagariStyles]}>Google Cloud AI Powered</Text>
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
                {(assistantState.isProcessing || !isInitialized) && 
                  <ActivityIndicator size="small" color={getStatusConfig().textColor} style={styles.statusLoader} />
                }
              </BlurView>
            </LinearGradient>
          </Animated.View>
          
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
              onPress={assistantState.isListening ? stopVoiceInteraction : startVoiceInteraction}
              disabled={!isInitialized || assistantState.isProcessing}
              activeOpacity={0.8}
            >
              <Animated.View style={[styles.voiceButton, { transform: [{ scale: pulseAnimation }] }]}
              >
                <LinearGradient
                  colors={assistantState.isListening ? [AnugaColors.error, '#ff3838'] : [AnugaColors.saffron, AnugaColors.deepSaffron]}
                  style={styles.voiceButtonGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <Text style={styles.voiceButtonIcon}>
                    {!isInitialized ? '⚙️' : assistantState.isListening ? '⏹️' : '🎤'}
                  </Text>
                </LinearGradient>
              </Animated.View>
            </TouchableOpacity>
            
            {/* Stop Speaking Button */}
            {assistantState.isSpeaking && (
              <TouchableOpacity style={styles.stopButton} onPress={stopVoiceInteraction}>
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
                    onPress={() => processQuickAction(action.command)}
                    disabled={!isInitialized || assistantState.isActive}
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
                    onPress={() => processQuickAction(action.command)}
                    disabled={!isInitialized || assistantState.isActive}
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
      
      {/* Floating Conversation Button */}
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
      
      {/* Conversation Modal */}
      <Modal
        visible={conversationModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setConversationModalVisible(false)}
      >
        <ConversationView
          conversation={conversation}
          isProcessing={assistantState.isProcessing}
          isSpeaking={assistantState.isSpeaking}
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
    paddingTop: 60,
    paddingBottom: AnugaSpacing.xl,
    minHeight: height,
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
    width: '48%',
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