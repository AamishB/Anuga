import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, ScrollView, Alert, Animated, Vibration } from 'react-native';
import { 
  Card, 
  Title, 
  Paragraph, 
  Button, 
  Text,
  ActivityIndicator,
  Surface,
  IconButton,
  FAB,
  Snackbar
} from 'react-native-paper';
import * as Speech from 'expo-speech';
import { useFirebase } from '../contexts/FirebaseContext';
import dialogflowService from '../services/dialogflow';
import voiceExpenseParser from '../services/voiceExpenseParser';
import { addExpense } from '../services/firebase';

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
  
  // Animation refs for voice assistant UI
  const pulseAnimation = useRef(new Animated.Value(1)).current;
  const waveAnimation = useRef(new Animated.Value(0)).current;
  
  useEffect(() => {
    // Add welcome message
    addMessage('assistant', 'नमस्ते! मैं आपका वॉयस असिस्टेंट हूँ। मैं आपकी वित्तीय सहायता कर सकता हूँ। बोलने के लिए माइक बटन दबाएं।', true);
  }, []);

  // Animation effects
  useEffect(() => {
    if (state.isListening) {
      // Pulse animation when listening
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnimation, {
            toValue: 1.3,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnimation, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();
      
      // Wave animation
      Animated.loop(
        Animated.timing(waveAnimation, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        })
      ).start();
    } else {
      pulseAnimation.setValue(1);
      waveAnimation.setValue(0);
    }
  }, [state.isListening]);

  const addMessage = (type: 'user' | 'assistant', text: string, isHindi: boolean = false) => {
    const newMessage: ConversationMessage = {
      id: Date.now().toString(),
      type,
      text,
      timestamp: new Date(),
      isHindi
    };
    setConversation(prev => [...prev, newMessage]);
  };

  const showSnackbar = (message: string) => {
    setSnackbarMessage(message);
    setSnackbarVisible(true);
  };

  // Voice Assistant Core Functions
  const startListening = () => {
    // Vibration feedback
    Vibration.vibrate(50);
    
    setState(prev => ({ ...prev, isListening: true, currentText: '', isActive: true }));
    
    // Simulate voice recognition start
    showSnackbar('बोलना शुरू करें... (Voice recognition सिमुलेशन)');
    
    // Auto-stop after 5 seconds for demo
    setTimeout(() => {
      if (state.isListening) {
        stopListening();
      }
    }, 5000);
  };

  const stopListening = () => {
    setState(prev => ({ ...prev, isListening: false }));
    
    // Simulate getting voice input - in real app this would come from voice recognition
    showVoiceInputOptions();
  };

  const showVoiceInputOptions = () => {
    const voiceCommands = [
      'नमस्ते! आप कैसे हैं?',
      'आज 500 रुपए कपड़े के लिए खर्च किया',
      'मेरे इस महीने के खर्च बताओ',
      'व्यापार की सलाह दो',
      'हेल्प - मैं क्या कर सकता हूँ?'
    ];
    
    Alert.alert(
      '🎤 आपने क्या कहा?',
      'Voice recognition के लिए कोई एक कमांड चुनें:',
      [
        ...voiceCommands.map(command => ({
          text: command,
          onPress: () => processVoiceCommand(command)
        })),
        { text: 'रद्द करें', style: 'cancel' }
      ]
    );
  };

  const processVoiceCommand = async (voiceText: string) => {
    setState(prev => ({ ...prev, isProcessing: true, currentText: voiceText }));
    
    // Add user message
    addMessage('user', voiceText);
    
    try {
      // Check if it's an expense entry
      if (voiceText.includes('रुपए') || voiceText.includes('खर्च') || voiceText.includes('rupees')) {
        await handleExpenseEntry(voiceText);
      } else {
        // Regular assistant response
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
      
      if (validation.isValid && user?.uid) {
        // Save expense to Firestore
        await addExpense({
          userId: user.uid,
          title: `${parsedExpense.category} Expense`,
          amount: parsedExpense.amount,
          category: parsedExpense.category,
          description: parsedExpense.description,
          date: new Date()
        });
        
        const successResponse = `समझ गया! मैंने ₹${parsedExpense.amount} का ${parsedExpense.category} खर्च सेव कर दिया है। विवरण: ${parsedExpense.description}`;
        addMessage('assistant', successResponse, true);
        speakResponse(successResponse, true);
        
      } else {
        const errorResponse = 'खर्च की जानकारी समझने में समस्या हुई। कृपया राशि और कैटेगरी स्पष्ट रूप से बताएं।';
        addMessage('assistant', errorResponse, true);
        speakResponse(errorResponse, true);
      }
    } catch (error) {
      const errorResponse = 'खर्च सेव करने में समस्या हुई। कृपया पुनः प्रयास करें।';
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
      const fallbackResponse = 'मैं आपकी सहायता करने की कोशिश कर रहा हूँ। कृपया अपना सवाल दोबारा पूछें।';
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

  const clearConversation = () => {
    setConversation([]);
    addMessage('assistant', 'नमस्ते! मैं आपका वॉयस असिस्टेंट हूँ। मैं आपकी वित्तीय सहायता कर सकता हूँ। बोलने के लिए माइक बटन दबाएं।', true);
  };

  const quickVoiceCommands = [
    'नमस्ते',
    'आज के खर्च',
    'व्यापार की सलाह',
    'हेल्प'
  ];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Voice Assistant Main Interface */}
      <Card style={styles.assistantCard}>
        <Card.Content>
          <View style={styles.assistantHeader}>
            <Title style={styles.assistantTitle}>🎤 आपका वॉयस असिस्टेंट</Title>
            <Paragraph style={styles.assistantSubtitle}>
              बोलकर अपनी वित्तीय जानकारी प्रबंधित करें
            </Paragraph>
          </View>

          {/* Voice Assistant Status */}
          <View style={styles.statusContainer}>
            <Surface style={[
              styles.statusIndicator,
              { backgroundColor: state.isListening ? '#e8f5e8' : state.isSpeaking ? '#e3f2fd' : '#f5f5f5' }
            ]}>
              <Text style={styles.statusText}>
                {state.isListening ? '🎧 सुन रहा हूँ...' :
                 state.isSpeaking ? '🔊 बोल रहा हूँ...' :
                 state.isProcessing ? '🧠 सोच रहा हूँ...' :
                 '💤 सुनने को तैयार'}
              </Text>
            </Surface>

            {state.currentText && (
              <Surface style={styles.currentTextContainer}>
                <Text style={styles.currentTextLabel}>आपने कहा:</Text>
                <Text style={styles.currentText}>"{state.currentText}"</Text>
              </Surface>
            )}
          </View>

          {/* Main Voice Button */}
          <View style={styles.voiceButtonContainer}>
            <Animated.View style={[
              styles.voiceButtonWrapper,
              { 
                transform: [{ scale: pulseAnimation }],
                opacity: waveAnimation.interpolate({
                  inputRange: [0, 1],
                  outputRange: [1, 0.7]
                })
              }
            ]}>
              <FAB
                icon={state.isListening ? "stop" : "microphone"}
                size="large"
                style={[
                  styles.voiceButton,
                  { 
                    backgroundColor: state.isListening ? '#f44336' : '#2196f3',
                  }
                ]}
                onPress={state.isListening ? stopListening : startListening}
                disabled={state.isProcessing || state.isSpeaking}
              />
            </Animated.View>
            
            {state.isSpeaking && (
              <Button
                mode="outlined"
                onPress={stopSpeaking}
                style={styles.stopButton}
                icon="stop"
              >
                बोलना बंद करें
              </Button>
            )}
          </View>

          {/* Quick Voice Commands */}
          <View style={styles.quickCommandsContainer}>
            <Text style={styles.quickCommandsTitle}>त्वरित कमांड्स:</Text>
            <View style={styles.quickCommandsGrid}>
              {quickVoiceCommands.map((command, index) => (
                <Button
                  key={index}
                  mode="outlined"
                  onPress={() => processVoiceCommand(command)}
                  style={styles.quickCommandButton}
                  compact
                  disabled={state.isListening || state.isProcessing || state.isSpeaking}
                >
                  {command}
                </Button>
              ))}
            </View>
          </View>

          {/* Clear Conversation */}
          <Button
            mode="text"
            onPress={clearConversation}
            style={styles.clearButton}
            icon="delete"
          >
            बातचीत साफ करें
          </Button>
        </Card.Content>
      </Card>

      {/* Conversation History */}
      <Card style={styles.conversationCard}>
        <Card.Content>
          <Title>बातचीत का इतिहास</Title>
          
          <View style={styles.conversationContainer}>
            {conversation.map((message) => (
              <View 
                key={message.id} 
                style={[
                  styles.messageContainer,
                  message.type === 'user' ? styles.userMessage : styles.assistantMessage
                ]}
              >
                <View style={styles.messageHeader}>
                  <Text style={styles.messageType}>
                    {message.type === 'user' ? '👤 आप' : '🤖 असिस्टेंट'}
                  </Text>
                  <Text style={styles.messageTime}>
                    {message.timestamp.toLocaleTimeString('hi-IN', { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </Text>
                </View>
                <Text style={styles.messageText}>{message.text}</Text>
                
                {message.type === 'assistant' && (
                  <IconButton
                    icon="volume-high"
                    size={16}
                    onPress={() => speakResponse(message.text, message.isHindi)}
                    disabled={state.isSpeaking}
                    style={styles.speakButton}
                  />
                )}
              </View>
            ))}
            
            {state.isProcessing && (
              <View style={styles.processingIndicator}>
                <ActivityIndicator size="small" />
                <Text style={styles.processingText}>असिस्टेंट सोच रहा है...</Text>
              </View>
            )}
          </View>
        </Card.Content>
      </Card>

      <Snackbar
        visible={snackbarVisible}
        onDismiss={() => setSnackbarVisible(false)}
        duration={3000}
        style={styles.snackbar}
      >
        {snackbarMessage}
      </Snackbar>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f4f8',
  },
  assistantCard: {
    elevation: 8,
    margin: 16,
    marginBottom: 8,
    borderRadius: 16,
  },
  assistantHeader: {
    alignItems: 'center',
    marginBottom: 20,
  },
  assistantTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1565c0',
    textAlign: 'center',
  },
  assistantSubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginTop: 4,
  },
  statusContainer: {
    alignItems: 'center',
    marginVertical: 16,
  },
  statusIndicator: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    elevation: 2,
    marginBottom: 12,
  },
  statusText: {
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  currentTextContainer: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 12,
    elevation: 1,
    maxWidth: '90%',
  },
  currentTextLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  currentText: {
    fontSize: 14,
    fontStyle: 'italic',
    color: '#333',
  },
  voiceButtonContainer: {
    alignItems: 'center',
    marginVertical: 24,
  },
  voiceButtonWrapper: {
    marginBottom: 12,
  },
  voiceButton: {
    width: 80,
    height: 80,
  },
  stopButton: {
    marginTop: 8,
  },
  quickCommandsContainer: {
    marginVertical: 16,
  },
  quickCommandsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
  },
  quickCommandsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  quickCommandButton: {
    marginHorizontal: 4,
    marginVertical: 4,
  },
  clearButton: {
    marginTop: 16,
    alignSelf: 'center',
  },
  conversationCard: {
    margin: 16,
    marginTop: 8,
    marginBottom: 20,
    elevation: 4,
    borderRadius: 12,
  },
  conversationContainer: {
    marginTop: 12,
    paddingBottom: 8,
  },
  messageContainer: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    marginVertical: 6,
    borderRadius: 16,
    elevation: 1,
  },
  userMessage: {
    backgroundColor: '#e3f2fd',
    marginLeft: 20,
    borderBottomLeftRadius: 4,
  },
  assistantMessage: {
    backgroundColor: '#f1f8e9',
    marginRight: 20,
    borderBottomRightRadius: 4,
  },
  messageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  messageType: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#666',
  },
  messageTime: {
    fontSize: 10,
    color: '#999',
  },
  messageText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  speakButton: {
    alignSelf: 'flex-end',
    margin: 0,
  },
  processingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  processingText: {
    marginLeft: 8,
    color: '#666',
    fontStyle: 'italic',
  },
  snackbar: {
    backgroundColor: '#333',
  },
});

export default VoiceAssistantScreen;