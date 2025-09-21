import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { 
  Text, 
  ActivityIndicator,
  Snackbar,
  FAB
} from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import * as Speech from 'expo-speech';
import { useFirebase } from '../contexts/FirebaseContext';
import { AnugaCard, AnugaButton, StatusIndicator, QuickStat, ScreenHeader } from '../components/AnugaUI';
import { AnugaColors, AnugaSpacing, AnugaBorderRadius } from '../config/theme';

// Simple Firebase functions for MVP (we'll add these to firebase.ts later)
const getUserSkillLevel = async (userId: string): Promise<number> => {
  // Mock implementation - returns random skill level for demo
  return Math.floor(Math.random() * 5) + 1;
};

const saveUserSkillLevel = async (userId: string, skillLevel: number): Promise<void> => {
  // Mock implementation - just console log for now
  console.log(`Saving skill level ${skillLevel} for user ${userId}`);
};

const getUserTrendPreferences = async (userId: string): Promise<any> => {
  // Mock implementation
  return {};
};

const saveUserTrendPreference = async (userId: string, trendId: number, tried: boolean): Promise<void> => {
  // Mock implementation
  console.log(`Saving trend ${trendId} as ${tried} for user ${userId}`);
};

const SkillCenterScreen: React.FC = () => {
  const { user } = useFirebase();
  
  // Core state management
  const [loading, setLoading] = useState(false);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  // Feature 1: Skill Assessment Data
  const [userSkillLevel, setUserSkillLevel] = useState(0); // 0-5
  const [skillFeedback, setSkillFeedback] = useState('');
  
  // Feature 2: Trend Recommendations Data
  const [personalizedTrends, setPersonalizedTrends] = useState([
    {
      id: 1,
      emoji: '🌱',
      name: 'प्राकृतिक रंग',
      description: 'हल्दी, मेहंदी से रंग बनाएं',
      potentialEarning: 0,
      difficulty: 'आसान',
      audioTip: 'आजकल लोग प्राकृतिक रंगों को पसंद करते हैं। हल्दी और मेहंदी का इस्तेमाल करके अपने बर्तनों में सुंदर रंग भरें।',
      tried: false
    },
    {
      id: 2,
      emoji: '✨',
      name: 'सादा डिज़ाइन',
      description: 'कम रंग, साफ़ आकार',
      potentialEarning: 0,
      difficulty: 'आसान',
      audioTip: 'सादा और साफ़ डिज़ाइन आजकल बहुत popular है। बहुत ज़्यादा design न करें, simple और clean रखें।',
      tried: false
    },
    {
      id: 3,
      emoji: '💝',
      name: 'नाम की कलाकारी',
      description: 'बर्तन पर नाम लिखना',
      potentialEarning: 0,
      difficulty: 'मध्यम',
      audioTip: 'ग्राहक के नाम को बर्तन पर सुंदर तरीके से लिखें। लोग अपना नाम देखकर खुश होते हैं और अधिक पैसे देते हैं।',
      tried: false
    }
  ]);

  // Placeholder data for upcoming features
  const [placeholderData] = useState({
    weekProgress: { completed: 4, total: 7 },
    skillProgress: 80,
    earningsGrowth: 15,
    communityMessages: [
      { user: 'राम', message: 'मिट्टी कैसे तैयार करें?', time: '2 min ago' },
      { user: 'सुनीता', message: 'नया design share किया', time: '5 min ago' }
    ],
    achievements: [
      { name: 'First Skill', icon: '🥉', unlocked: true },
      { name: 'Week Streak', icon: '🥈', unlocked: false },
      { name: 'Trend Master', icon: '🥇', unlocked: false },
      { name: 'Helper', icon: '🎯', unlocked: false }
    ]
  });

  useEffect(() => {
    loadUserData();
    // Welcome message on first load
    setTimeout(() => {
      speakWelcome();
    }, 1000);
  }, []);

  const loadUserData = async () => {
    if (!user?.uid) return;
    
    setLoading(true);
    try {
      // Load user's current skill level
      const skillLevel = await getUserSkillLevel(user.uid);
      setUserSkillLevel(skillLevel);
      
      // Calculate personalized earnings based on skill level
      calculatePersonalizedEarnings(skillLevel);
      
      // Load user's trend preferences
      const preferences = await getUserTrendPreferences(user.uid);
      updateTrendTriedStatus(preferences);
      
    } catch (error) {
      console.error('Error loading user data:', error);
      showSnackbar('Error loading data');
    } finally {
      setLoading(false);
    }
  };

  const calculatePersonalizedEarnings = (skillLevel: number) => {
    const baseEarnings = [300, 500, 800]; // Base earnings for each trend
    const multiplier = Math.max(1, skillLevel / 2); // Higher skill = higher earnings
    
    setPersonalizedTrends(prev => prev.map((trend, index) => ({
      ...trend,
      potentialEarning: Math.round(baseEarnings[index] * multiplier)
    })));
  };

  const updateTrendTriedStatus = (preferences: any) => {
    setPersonalizedTrends(prev => prev.map(trend => ({
      ...trend,
      tried: preferences[trend.id] || false
    })));
  };

  // FEATURE 1: Voice-Based Skill Assessment
  const startVoiceSkillAssessment = async () => {
    setIsListening(true);
    
    try {
      // For demo purposes, we'll simulate voice input after a short delay
      setTimeout(() => {
        simulateVoiceInput();
      }, 2000);
    } catch (error) {
      console.error('Voice recognition error:', error);
      setIsListening(false);
      showSnackbar('Voice recognition में समस्या आई');
    }
  };

  const simulateVoiceInput = () => {
    // Simulate different voice responses for demo
    const responses = [
      { years: '2 साल', skillLevel: 2, feedback: 'अच्छी शुरुआत! अब नई techniques सीखने का समय है।' },
      { years: '5 साल', skillLevel: 3, feedback: 'बहुत अच्छे! अब आप advanced designs try कर सकते हैं।' },
      { years: '10 साल', skillLevel: 4, feedback: 'एक्सपर्ट लेवल! अब आप दूसरों को भी सिखा सकते हैं।' }
    ];
    
    const randomResponse = responses[Math.floor(Math.random() * responses.length)];
    
    setUserSkillLevel(randomResponse.skillLevel);
    setSkillFeedback(randomResponse.feedback);
    setIsListening(false);
    
    // Save to Firebase
    if (user?.uid) {
      saveUserSkillLevel(user.uid, randomResponse.skillLevel);
    }
    
    // Recalculate earnings based on new skill level
    calculatePersonalizedEarnings(randomResponse.skillLevel);
    
    // Speak the feedback
    Speech.speak(randomResponse.feedback, { language: 'hi-IN', rate: 0.8 });
    
    showSnackbar(`स्किल लेवल अपडेट: ${randomResponse.skillLevel}/5 ⭐`);
  };

  // FEATURE 2: Smart Trend Recommendations
  const playTrendAudio = async (trend: any) => {
    if (isSpeaking) {
      Speech.stop();
      setIsSpeaking(false);
      return;
    }
    
    try {
      setIsSpeaking(true);
      
      Speech.speak(trend.audioTip, {
        language: 'hi-IN',
        rate: 0.8,
        onDone: () => {
          setIsSpeaking(false);
        },
        onError: () => {
          setIsSpeaking(false);
        }
      });
      
    } catch (error) {
      console.error('Speech error:', error);
      setIsSpeaking(false);
    }
  };

  const tryTrend = async (trendId: number) => {
    const trend = personalizedTrends.find(t => t.id === trendId);
    if (!trend || !user?.uid) return;
    
    // Update local state
    setPersonalizedTrends(prev => prev.map(t => 
      t.id === trendId ? { ...t, tried: true } : t
    ));
    
    // Save to Firebase
    try {
      await saveUserTrendPreference(user.uid, trendId, true);
      showSnackbar(`${trend.name} को आपकी list में जोड़ दिया गया! 🎨`);
      
      // Speak encouragement
      Speech.speak(`बहुत बढ़िया! ${trend.name} try करने के लिए thanks!`, {
        language: 'hi-IN',
        rate: 0.8
      });
      
    } catch (error) {
      console.error('Error saving trend preference:', error);
      // Revert local state
      setPersonalizedTrends(prev => prev.map(t => 
        t.id === trendId ? { ...t, tried: false } : t
      ));
      showSnackbar('कुछ गलत हुआ। कृपया दोबारा कोशिश करें।');
    }
  };

  const speakWelcome = async () => {
    try {
      const welcomeMessage = `नमस्कार! हुनर केंद्र में आपका स्वागत है। यहां आप अपने skills को बढ़ा सकते हैं और नए trends सीख सकते हैं।`;
      Speech.speak(welcomeMessage, { language: 'hi-IN', rate: 0.8 });
      setIsSpeaking(true);
      setTimeout(() => setIsSpeaking(false), 8000);
    } catch (error) {
      console.error('Speech error:', error);
    }
  };

  const handlePlaceholderAction = (featureName: string) => {
    Speech.speak(`${featureName} feature जल्दी आ रहा है!`, { language: 'hi-IN' });
    showSnackbar(`🚀 ${featureName} जल्दी आ रहा है!`);
  };

  const showSnackbar = (message: string) => {
    setSnackbarMessage(message);
    setSnackbarVisible(true);
  };

  const renderSkillStars = () => {
    return (
      <View style={styles.starsContainer}>
        {[...Array(5)].map((_, index) => (
          <Text key={index} style={styles.star}>
            {index < userSkillLevel ? '⭐' : '⭐'}
          </Text>
        ))}
      </View>
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color={AnugaColors.saffron} />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <LinearGradient 
      colors={[AnugaColors.cream, AnugaColors.sandalwood]}
      style={styles.container}
    >
      <ScreenHeader 
        title="🎨 हुनर केंद्र" 
        subtitle="आपकी skills बढ़ाने का center"
        variant="gradient"
        rightAction={{
          icon: 'volume-high',
          onPress: speakWelcome
        }}
      />

      {/* Quick Stats Grid */}
      <View style={styles.statsGrid}>
        <QuickStat
          label="कारीगर स्तर"
          value={`${userSkillLevel}/5`}
          icon="⭐"
          color="saffron"
        />
        <QuickStat
          label="सप्ताह प्रगति"
          value={`${placeholderData.weekProgress.completed}/${placeholderData.weekProgress.total}`}
          icon="📅"
          color="indigo"
        />
        <QuickStat
          label="कुशलता स्कोर"
          value={`${placeholderData.skillProgress}%`}
          icon="📈"
          color="success"
          change={{
            value: `+${placeholderData.earningsGrowth}%`,
            type: "increase"
          }}
        />
        <QuickStat
          label="नए ट्रेंड्स"
          value={personalizedTrends.filter(t => !t.tried).length}
          icon="✨"
          color="terracotta"
        />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Skill Assessment Section */}
        <AnugaCard 
          headerTitle="🎯 अपने हुनर की जांच" 
          headerSubtitle="बोलकर बताएं आपका experience"
          variant="default"
          style={styles.sectionCard}
        >
          {userSkillLevel > 0 ? (
            <View style={styles.skillDisplay}>
              <Text style={styles.skillLevelText}>आपका वर्तमान स्तर:</Text>
              <View style={styles.skillStarsRow}>
                <View style={styles.starsContainer}>
                  {renderSkillStars()}
                </View>
                <Text style={styles.skillLevelNumber}>({userSkillLevel}/5)</Text>
              </View>
              {skillFeedback ? (
                <View style={styles.feedbackCard}>
                  <Text style={styles.feedbackText}>💬 {skillFeedback}</Text>
                </View>
              ) : null}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>अभी तक स्किल लेवल की जांच नहीं की गई</Text>
              <StatusIndicator 
                status="info" 
                text="Voice बटन दबाकर अपना experience बताएं" 
                icon="🎤"
                size="small"
              />
            </View>
          )}
          <View style={styles.actionButtonsContainer}>
            <AnugaButton 
              title={isListening ? "🎤 सुन रहा है..." : "🎤 आवाज़ से बताएं"}
              onPress={startVoiceSkillAssessment}
              variant="primary"
              size="medium"
              loading={isListening}
              style={styles.actionButton}
            />
            <AnugaButton 
              title="📊 रिपोर्ट देखें"
              onPress={() => handlePlaceholderAction('स्किल रिपोर्ट')}
              variant="secondary"
              size="medium"
              style={styles.actionButton}
            />
          </View>
        </AnugaCard>

        {/* Smart Trend Recommendations */}
        <AnugaCard 
          headerTitle="✨ स्मार्ट ट्रेंड सुझाव" 
          headerSubtitle="आपके स्तर के अनुसार personalized"
          variant="accent"
          style={styles.sectionCard}
        >
          {personalizedTrends.map((trend) => (
            <View key={trend.id} style={styles.listItem}>
              <View style={styles.listItemContent}>
                <View style={styles.trendHeader}>
                  <Text style={styles.trendEmoji}>{trend.emoji}</Text>
                  <View style={styles.trendInfo}>
                    <Text style={styles.listItemTitle}>{trend.name}</Text>
                    <Text style={styles.listItemSubtitle}>{trend.description}</Text>
                  </View>
                </View>
                <View style={styles.trendActions}>
                  <TouchableOpacity 
                    style={styles.audioButton} 
                    onPress={() => playTrendAudio(trend)}
                  >
                    <Text style={styles.audioButtonText}>🔊 सुनें</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[
                      styles.tryButton,
                      {
                        backgroundColor: trend.tried ? AnugaColors.success : AnugaColors.saffron,
                      }
                    ]} 
                    onPress={() => tryTrend(trend.id)}
                    disabled={trend.tried}
                  >
                    <Text style={[
                      styles.tryButtonText,
                      { color: AnugaColors.whiteText }
                    ]}>
                      {trend.tried ? '✅ किया' : '✨ करें'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
              <View style={styles.trendBadge}>
                <Text style={styles.amountText}>₹{trend.potentialEarning}</Text>
                <Text style={styles.difficultyText}>{trend.difficulty}</Text>
              </View>
            </View>
          ))}
        </AnugaCard>

        {/* Learning Path - Coming Soon */}
        <AnugaCard 
          headerTitle="📚 सीखने का रास्ता" 
          headerSubtitle="व्यवस्थित तरीके से skill बढ़ाएं"
          variant="minimal"
          style={styles.sectionCard}
        >
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>🚀 जल्दी आ रहा है!</Text>
            <StatusIndicator 
              status="info" 
              text="Step-by-step learning modules और progress tracking" 
              icon="⏳"
              size="small"
            />
          </View>
          <View style={styles.placeholderActions}>
            <TouchableOpacity 
              style={styles.placeholderButton}
              onPress={() => handlePlaceholderAction('वीडियो लर्निंग')}
            >
              <Text style={styles.placeholderEmoji}>🎥</Text>
              <Text style={styles.placeholderButtonText}>Video</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.placeholderButton}
              onPress={() => handlePlaceholderAction('ऑडियो टूटोरियल')}
            >
              <Text style={styles.placeholderEmoji}>🎧</Text>
              <Text style={styles.placeholderButtonText}>Audio</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.placeholderButton}
              onPress={() => handlePlaceholderAction('कारीगर समुदाय')}
            >
              <Text style={styles.placeholderEmoji}>👥</Text>
              <Text style={styles.placeholderButtonText}>Community</Text>
            </TouchableOpacity>
          </View>
        </AnugaCard>

        {/* Community Help - Coming Soon */}
        <AnugaCard 
          headerTitle="👥 समुदायिक सहायता" 
          headerSubtitle="अन्य कारीगरों से जुड़ें और सीखें"
          variant="minimal"
          style={styles.sectionCard}
        >
          <View style={styles.communityPreview}>
            {placeholderData.communityMessages.map((msg, index) => (
              <View key={index} style={styles.communityMessage}>
                <Text style={styles.communityIcon}>👤</Text>
                <Text style={styles.communityText}>
                  <Text style={styles.communityUser}>{msg.user}</Text>: {msg.message}
                </Text>
                <Text style={styles.communityTime}>{msg.time}</Text>
              </View>
            ))}
          </View>
          <StatusIndicator 
            status="info" 
            text="🚀 Community features जल्दी आ रहे हैं!" 
            icon="⏳"
            size="small"
          />
          <View style={styles.helpOptions}>
            <TouchableOpacity 
              style={styles.helpButton}
              onPress={() => handlePlaceholderAction('Q&A Forum')}
            >
              <Text style={styles.helpEmoji}>❓</Text>
              <Text style={styles.helpText}>Q&A Forum</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.helpButton}
              onPress={() => handlePlaceholderAction('Expert Chat')}
            >
              <Text style={styles.helpEmoji}>💬</Text>
              <Text style={styles.helpText}>Expert Chat</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.helpButton}
              onPress={() => handlePlaceholderAction('Workshop')}
            >
              <Text style={styles.helpEmoji}>🛠️</Text>
              <Text style={styles.helpText}>Workshop</Text>
            </TouchableOpacity>
          </View>
        </AnugaCard>

        <View style={styles.bottomPadding} />
      </ScrollView>

      {/* Voice Help FAB */}
      <FAB
        icon={isSpeaking ? "volume-off" : "volume-high"}
        style={[styles.fab, { backgroundColor: isSpeaking ? AnugaColors.error : AnugaColors.indigo }]}
        onPress={() => {
          if (isSpeaking) {
            Speech.stop();
            setIsSpeaking(false);
          } else {
            speakWelcome();
          }
        }}
        label="Voice Help"
      />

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
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 18,
    color: AnugaColors.primaryText,
    marginTop: AnugaSpacing.lg,
    textAlign: 'center',
  },
  scrollView: {
    flex: 1,
  },
  
  // Stats Grid
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: AnugaSpacing.base,
    marginVertical: AnugaSpacing.lg,
    gap: AnugaSpacing.base,
  },
  
  // Section Cards
  sectionCard: {
    marginHorizontal: AnugaSpacing.base,
    marginBottom: AnugaSpacing.lg,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
  },
  
  // List Items
  listItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: AnugaSpacing.base,
    paddingHorizontal: AnugaSpacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: AnugaColors.linen,
    marginBottom: AnugaSpacing.sm,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderRadius: AnugaBorderRadius.sm,
  },
  listItemContent: {
    flex: 1,
    paddingRight: AnugaSpacing.sm,
  },
  listItemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: AnugaColors.primaryText,
    marginBottom: 4,
    lineHeight: 22,
    includeFontPadding: false,
  },
  listItemSubtitle: {
    fontSize: 14,
    color: AnugaColors.secondaryText,
    fontWeight: '400',
    lineHeight: 20,
    includeFontPadding: false,
  },
  amountText: {
    fontSize: 16,
    fontWeight: '700',
    color: AnugaColors.success,
  },
  
  // Empty States
  emptyState: {
    alignItems: 'center',
    paddingVertical: AnugaSpacing.lg,
  },
  emptyStateText: {
    fontSize: 16,
    color: AnugaColors.secondaryText,
    textAlign: 'center',
    marginBottom: AnugaSpacing.base,
    fontWeight: '500',
  },
  
  // Action Buttons
  actionButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: AnugaSpacing.base,
    gap: AnugaSpacing.sm,
  },
  actionButton: {
    flex: 1,
  },

  // Skill Assessment
  skillDisplay: {
    alignItems: 'center',
    marginBottom: AnugaSpacing.lg,
    padding: AnugaSpacing.lg,
    backgroundColor: AnugaColors.indigo + '10',
    borderRadius: AnugaBorderRadius.lg,
  },
  skillLevelText: {
    fontSize: 16,
    color: AnugaColors.primaryText,
    marginBottom: AnugaSpacing.sm,
  },
  skillStarsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  starsContainer: {
    flexDirection: 'row',
    marginRight: AnugaSpacing.sm,
  },
  star: {
    fontSize: 20,
    marginHorizontal: 1,
  },
  skillLevelNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: AnugaColors.indigo,
  },
  feedbackCard: {
    padding: AnugaSpacing.lg,
    marginTop: AnugaSpacing.lg,
    borderRadius: AnugaBorderRadius.lg,
    backgroundColor: AnugaColors.success + '20',
    alignSelf: 'stretch',
  },
  feedbackText: {
    fontSize: 16,
    color: AnugaColors.primaryText,
    textAlign: 'center',
    lineHeight: 22,
  },

  // Trend Cards
  trendHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: AnugaSpacing.sm,
  },
  trendEmoji: {
    fontSize: 24,
    marginRight: AnugaSpacing.sm,
  },
  trendInfo: {
    flex: 1,
  },
  trendBadge: {
    alignItems: 'center',
  },
  difficultyText: {
    fontSize: 12,
    color: AnugaColors.warning,
  },
  trendActions: {
    flexDirection: 'row',
    gap: AnugaSpacing.sm,
    marginTop: AnugaSpacing.sm,
  },
  audioButton: {
    flex: 1,
    padding: AnugaSpacing.sm,
    backgroundColor: AnugaColors.info + '20',
    borderRadius: AnugaBorderRadius.base,
    alignItems: 'center',
  },
  audioButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: AnugaColors.info,
  },
  tryButton: {
    flex: 1,
    padding: AnugaSpacing.sm,
    borderRadius: AnugaBorderRadius.base,
    alignItems: 'center',
  },
  tryButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },

  // Placeholder Sections
  placeholderActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: AnugaSpacing.sm,
  },
  placeholderButton: {
    flex: 1,
    alignItems: 'center',
    padding: AnugaSpacing.lg,
    backgroundColor: AnugaColors.mutedText + '10',
    borderRadius: AnugaBorderRadius.lg,
  },
  placeholderEmoji: {
    fontSize: 24,
    marginBottom: AnugaSpacing.xs,
  },
  placeholderButtonText: {
    fontSize: 12,
    color: AnugaColors.mutedText,
    fontWeight: '600',
  },

  // Community Preview
  communityPreview: {
    gap: AnugaSpacing.sm,
    marginBottom: AnugaSpacing.lg,
  },
  communityMessage: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: AnugaSpacing.sm,
    backgroundColor: AnugaColors.mutedText + '5',
    borderRadius: AnugaBorderRadius.base,
  },
  communityIcon: {
    fontSize: 16,
    marginRight: AnugaSpacing.xs,
  },
  communityText: {
    flex: 1,
    fontSize: 13,
    color: AnugaColors.primaryText,
  },
  communityUser: {
    fontWeight: '600',
    color: AnugaColors.terracotta,
  },
  communityTime: {
    fontSize: 11,
    color: AnugaColors.mutedText,
    marginLeft: AnugaSpacing.xs,
  },

  // Help Options
  helpOptions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: AnugaSpacing.sm,
    marginTop: AnugaSpacing.base,
  },
  helpButton: {
    flex: 1,
    alignItems: 'center',
    padding: AnugaSpacing.lg,
    backgroundColor: AnugaColors.mutedText + '10',
    borderRadius: AnugaBorderRadius.lg,
  },
  helpEmoji: {
    fontSize: 24,
    marginBottom: AnugaSpacing.xs,
  },
  helpText: {
    fontSize: 12,
    color: AnugaColors.mutedText,
    fontWeight: '600',
  },

  // Bottom padding
  bottomPadding: {
    height: AnugaSpacing['3xl'],
  },
  
  // FAB
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },

  // Snackbar
  snackbar: {
    backgroundColor: AnugaColors.terracotta,
    marginBottom: AnugaSpacing.xl,
  },
});

export default SkillCenterScreen;