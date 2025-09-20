import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { Text, Surface, IconButton, ActivityIndicator } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import * as Speech from 'expo-speech';
import { AnugaColors, AnugaSpacing, AnugaBorderRadius, AnugaShadows, DevanagariStyles } from '../config/theme';

const { width } = Dimensions.get('window');

interface ConversationMessage {
  id: string;
  type: 'user' | 'assistant';
  text: string;
  timestamp: Date;
  isHindi?: boolean;
}

interface ConversationViewProps {
  conversation: ConversationMessage[];
  isProcessing: boolean;
  isSpeaking: boolean;
  onSpeakMessage: (text: string, isHindi?: boolean) => void;
  onClear: () => void;
  onClose?: () => void;
}

const ConversationView: React.FC<ConversationViewProps> = ({
  conversation,
  isProcessing,
  isSpeaking,
  onSpeakMessage,
  onClear,
  onClose,
}) => {
  const scrollViewRef = useRef<ScrollView>(null);

  // Auto-scroll to bottom when new messages are added
  useEffect(() => {
    if (scrollViewRef.current && conversation.length > 0) {
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [conversation.length, isProcessing]);

  const formatTime = (timestamp: Date) => {
    return timestamp.toLocaleTimeString('hi-IN', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={[AnugaColors.saffron, AnugaColors.deepSaffron]}
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <BlurView intensity={20} style={styles.headerBlur}>
          {onClose && (
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Text style={[styles.closeButtonText, DevanagariStyles]}>← वापस</Text>
            </TouchableOpacity>
          )}
          <Text style={[styles.headerTitle, DevanagariStyles]}>बातचीत</Text>
          <TouchableOpacity style={styles.clearButton} onPress={onClear}>
            <Text style={[styles.clearButtonText, DevanagariStyles]}>🗑️ साफ करें</Text>
          </TouchableOpacity>
        </BlurView>
      </LinearGradient>

      {/* Conversation List */}
      <ScrollView 
        ref={scrollViewRef}
        style={styles.conversationList}
        contentContainerStyle={styles.conversationContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        bounces={true}
        nestedScrollEnabled={true}
      >
        {conversation.map((message, index) => (
          <View 
            key={message.id} 
            style={[
              styles.messageContainer,
              message.type === 'user' ? styles.userMessage : styles.assistantMessage
            ]}
          >
            {/* Message Bubble */}
            <Surface style={[
              styles.messageBubble,
              message.type === 'user' ? styles.userBubble : styles.assistantBubble
            ]}>
              {/* Message Header */}
              <View style={styles.messageHeader}>
                <View style={styles.messageTypeContainer}>
                  <Text style={styles.messageTypeIcon}>
                    {message.type === 'user' ? '👤' : '🤖'}
                  </Text>
                  <Text style={[styles.messageTypeText, DevanagariStyles]}>
                    {message.type === 'user' ? 'आप' : 'असिस्टेंट'}
                  </Text>
                </View>
                <Text style={styles.messageTime}>
                  {formatTime(message.timestamp)}
                </Text>
              </View>

              {/* Message Text */}
              <Text style={[
                styles.messageText,
                message.type === 'user' ? styles.userMessageText : styles.assistantMessageText
              ]}>
                {message.text}
              </Text>

              {/* Assistant Message Actions */}
              {message.type === 'assistant' && (
                <View style={styles.messageActions}>
                  <TouchableOpacity
                    style={styles.speakButton}
                    onPress={() => onSpeakMessage(message.text, message.isHindi)}
                    disabled={isSpeaking}
                  >
                    <LinearGradient
                      colors={['#4CAF50', '#45A049']}
                      style={styles.speakButtonGradient}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                    >
                      <Text style={styles.speakButtonIcon}>
                        {isSpeaking ? '⏸️' : '🔊'}
                      </Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              )}
            </Surface>
          </View>
        ))}

        {/* Processing Indicator */}
        {isProcessing && (
          <View style={styles.processingContainer}>
            <Surface style={styles.processingBubble}>
              <View style={styles.processingContent}>
                <ActivityIndicator size="small" color="#667eea" />
                <Text style={styles.processingText}>असिस्टेंट सोच रहा है...</Text>
              </View>
              <View style={styles.typingDots}>
                <View style={[styles.typingDot, styles.dot1]} />
                <View style={[styles.typingDot, styles.dot2]} />
                <View style={[styles.typingDot, styles.dot3]} />
              </View>
            </Surface>
          </View>
        )}

        {/* Empty State */}
        {conversation.length === 0 && !isProcessing && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateIcon}>🎤</Text>
            <Text style={styles.emptyStateTitle}>कोई बातचीत नहीं</Text>
            <Text style={styles.emptyStateText}>
              वॉयस असिस्टेंट से बात करना शुरू करें
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    paddingTop: 50,
    paddingBottom: 20,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  headerBlur: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    position: 'relative',
  },
  closeButton: {
    position: 'absolute',
    left: 20,
    zIndex: 10,
  },
  closeButtonText: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 16,
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: 'rgba(255, 255, 255, 0.95)',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
    flex: 1,
    textAlign: 'center',
  },
  clearButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  clearButtonText: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 14,
    fontWeight: '600',
  },
  conversationList: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  conversationContent: {
    flexGrow: 1,
    padding: 16,
    paddingBottom: 120,
    minHeight: '100%',
  },
  messageContainer: {
    marginVertical: 8,
    paddingHorizontal: 4,
  },
  userMessage: {
    alignItems: 'flex-end',
  },
  assistantMessage: {
    alignItems: 'flex-start',
  },
  messageBubble: {
    maxWidth: width * 0.8,
    borderRadius: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  userBubble: {
    backgroundColor: '#667eea',
    borderBottomRightRadius: 4,
    marginLeft: 20,
  },
  assistantBubble: {
    backgroundColor: '#ffffff',
    borderBottomLeftRadius: 4,
    marginRight: 20,
  },
  messageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  messageTypeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  messageTypeIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  messageTypeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
  },
  messageTime: {
    fontSize: 10,
    color: '#999',
    fontWeight: '500',
  },
  messageText: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    fontSize: 16,
    lineHeight: 22,
  },
  userMessageText: {
    color: 'rgba(255, 255, 255, 0.95)',
  },
  assistantMessageText: {
    color: '#333',
  },
  messageActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingHorizontal: 12,
    paddingBottom: 12,
    paddingTop: 4,
  },
  speakButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  speakButtonGradient: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  speakButtonIcon: {
    fontSize: 16,
  },
  processingContainer: {
    alignItems: 'flex-start',
    marginVertical: 8,
  },
  processingBubble: {
    backgroundColor: '#f0f2f5',
    borderRadius: 16,
    borderBottomLeftRadius: 4,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginRight: 20,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 1,
  },
  processingContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  processingText: {
    marginLeft: 8,
    color: AnugaColors.saffron,
    fontSize: 14,
    fontWeight: '500',
    fontStyle: 'italic',
  },
  typingDots: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  typingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#667eea',
    marginHorizontal: 2,
  },
  dot1: {
    // Animation can be added here
  },
  dot2: {
    // Animation can be added here
  },
  dot3: {
    // Animation can be added here
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyStateIcon: {
    fontSize: 64,
    marginBottom: 16,
    opacity: 0.5,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
  },
});

export default ConversationView;