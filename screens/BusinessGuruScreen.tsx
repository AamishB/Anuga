import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, TextInput } from 'react-native';
import { 
  Title, 
  Paragraph, 
  Text,
  ActivityIndicator,
  Chip,
  Snackbar,
  Surface,
  IconButton,
  Dialog,
  Portal,
  Divider
} from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import * as Speech from 'expo-speech';
import { useFirebase } from '../contexts/FirebaseContext';
import { addExpense } from '../services/firebase';
import voiceExpenseParser from '../services/voiceExpenseParser';
import profitLossCalculator, { FinancialSummary, BusinessMetrics } from '../services/profitLossCalculator';
import businessTips from '../services/businessTips';
import { ExpensePieChart, ExpenseBarChart, ProfitLossChart } from '../components/Charts';
import { AnugaCard, AnugaButton, StatusIndicator, QuickStat, ScreenHeader } from '../components/AnugaUI';
import { AnugaColors, AnugaSpacing, AnugaBorderRadius, AnugaShadows, DevanagariStyles } from '../config/theme';

const BusinessGuruScreen: React.FC = () => {
  const { user } = useFirebase();
  
  // State management
  const [loading, setLoading] = useState(false);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  // Financial data state
  const [financialSummary, setFinancialSummary] = useState<FinancialSummary | null>(null);
  const [businessMetrics, setBusinessMetrics] = useState<BusinessMetrics | null>(null);
  
  // Voice expense entry state
  const [expenseDialogVisible, setExpenseDialogVisible] = useState(false);
  const [expenseText, setExpenseText] = useState('');
  const [parsedExpense, setParsedExpense] = useState<any>(null);
  
  // Daily tip state
  const [currentTip, setCurrentTip] = useState<any>(null);
  const [tipDialogVisible, setTipDialogVisible] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState<'hindi' | 'english'>('hindi');
  
  // Chart view state
  const [chartView, setChartView] = useState<'pie' | 'bar' | 'profit'>('pie');

  useEffect(() => {
    loadData();
    setCurrentTip(businessTips.getTodaysTip());
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      if (user?.uid) {
        // Load real data from Firestore
        const [summary, metrics] = await Promise.all([
          profitLossCalculator.calculateFinancialSummary(user.uid),
          profitLossCalculator.calculateBusinessMetrics(user.uid)
        ]);
        setFinancialSummary(summary);
        setBusinessMetrics(metrics);
      } else {
        // Use demo data when user not available or Firestore not accessible
        const demoSummary = profitLossCalculator.getDemoFinancialSummary();
        setFinancialSummary(demoSummary);
        setBusinessMetrics({
          dailyProfit: 500,
          monthlyProfit: 7000,
          topExpenseCategory: 'Business',
          topSellingProduct: 'Product A',
          averageDailyExpense: 600,
          cashFlow: 'positive'
        });
      }
    } catch (error) {
      console.error('Error loading business data:', error);
      showSnackbar('डेटा लोड करने में समस्या हुई');
      // Use demo data as fallback
      setFinancialSummary(profitLossCalculator.getDemoFinancialSummary());
    } finally {
      setLoading(false);
    }
  };

  const showSnackbar = (message: string) => {
    setSnackbarMessage(message);
    setSnackbarVisible(true);
  };

  // Voice expense entry functions
  const handleExpenseVoiceInput = () => {
    setExpenseDialogVisible(true);
    setParsedExpense(null);
  };

  const parseExpenseText = () => {
    if (!expenseText.trim()) {
      showSnackbar('कृपया खर्च का विवरण दर्ज करें');
      return;
    }

    const parsed = voiceExpenseParser.parseExpense(expenseText);
    const validation = voiceExpenseParser.validateExpense(parsed);
    
    if (validation.isValid) {
      setParsedExpense(parsed);
    } else {
      showSnackbar(validation.errors.join(', '));
    }
  };

  const saveExpenseToFirestore = async () => {
    if (!parsedExpense || !user?.uid) {
      showSnackbar('खर्च सेव करने में समस्या');
      return;
    }

    try {
      setLoading(true);
      await addExpense({
        userId: user.uid,
        title: `${parsedExpense.category} Expense`,
        amount: parsedExpense.amount,
        category: parsedExpense.category,
        description: parsedExpense.description,
        date: new Date()
      });
      
      showSnackbar(`✅ ₹${parsedExpense.amount} का खर्च सेव हो गया`);
      setExpenseDialogVisible(false);
      setExpenseText('');
      setParsedExpense(null);
      
      // Reload data to reflect new expense
      loadData();
    } catch (error) {
      console.error('Error saving expense:', error);
      showSnackbar('खर्च सेव करने में त्रुटि');
    } finally {
      setLoading(false);
    }
  };

  // Daily tip functions
  const showDailyTip = () => {
    setTipDialogVisible(true);
  };

  const speakTip = async () => {
    if (!currentTip) return;
    
    try {
      setIsSpeaking(true);
      await businessTips.speakTip(currentTip, selectedLanguage);
      businessTips.markTipAsRead(currentTip.id);
    } catch (error) {
      console.error('TTS Error:', error);
      showSnackbar('बोलने में समस्या हुई');
    } finally {
      setIsSpeaking(false);
    }
  };

  const stopSpeaking = () => {
    businessTips.stopSpeaking();
    setIsSpeaking(false);
  };

  const getNextTip = () => {
    const randomTip = businessTips.getRandomTipByCategory('finance');
    setCurrentTip(randomTip);
  };

  // Quick expense buttons
  const quickExpenseEntry = (text: string) => {
    setExpenseText(text);
    setExpenseDialogVisible(true);
    // Auto-parse after a short delay
    setTimeout(() => {
      const parsed = voiceExpenseParser.parseExpense(text);
      if (voiceExpenseParser.validateExpense(parsed).isValid) {
        setParsedExpense(parsed);
      }
    }, 100);
  };

  if (loading && !financialSummary) {
    return (
      <LinearGradient
        colors={[AnugaColors.cream, AnugaColors.sandalwood]}
        style={styles.loadingContainer}
      >
        <ActivityIndicator size="large" color={AnugaColors.saffron} />
        <Text style={styles.loadingText}>व्यापारिक डेटा लोड हो रहा है...</Text>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient
      colors={[AnugaColors.cream, AnugaColors.sandalwood]}
      style={styles.container}
    >
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <ScreenHeader 
          title="व्यापार गुरु 💼"
          subtitle="आपका स्मार्ट वित्तीय सहायक"
          variant="gradient"
          rightAction={{
            icon: "refresh",
            onPress: loadData
          }}
        />

        {/* Quick Actions */}
        <AnugaCard 
          headerTitle="त्वरित कार्य ⚡"
          variant="default"
          style={styles.sectionCard}
        >
          <View style={styles.quickActionsGrid}>
            <AnugaButton 
              title="खर्च जोड़ें"
              onPress={handleExpenseVoiceInput}
              variant="primary"
              size="medium"
              icon="🎤"
              style={styles.quickActionButton}
            />
            
            <AnugaButton 
              title="आज की टिप"
              onPress={showDailyTip}
              variant="secondary"
              size="medium"
              icon="💡"
              style={styles.quickActionButton}
            />
          </View>

          {/* Quick Expense Chips */}
          <Text style={styles.sectionSubtitle}>त्वरित खर्च एंट्री:</Text>
          <View style={styles.quickExpenseChips}>
            {voiceExpenseParser.getExamplePhrases().slice(0, 4).map((phrase, index) => (
              <Chip 
                key={index}
                onPress={() => quickExpenseEntry(phrase)}
                style={styles.expenseChip}
                mode="outlined"
                textStyle={styles.chipText}
              >
                {phrase}
              </Chip>
            ))}
          </View>
        </AnugaCard>

        {/* Business Metrics */}
        {businessMetrics && (
          <AnugaCard 
            headerTitle="व्यापारिक सूचकांक 📊"
            variant="accent"
            style={styles.sectionCard}
          >
            <View style={styles.metricsGrid}>
              <QuickStat
                label="आज का मुनाफा"
                value={`₹${businessMetrics.dailyProfit.toFixed(0)}`}
                icon="💰"
                color={businessMetrics.dailyProfit >= 0 ? "success" : "warning"}
                change={{
                  value: businessMetrics.dailyProfit >= 0 ? "+12%" : "-8%",
                  type: businessMetrics.dailyProfit >= 0 ? "increase" : "decrease"
                }}
              />
              
              <QuickStat
                label="महीने का मुनाफा"
                value={`₹${businessMetrics.monthlyProfit.toFixed(0)}`}
                icon="📈"
                color="saffron"
              />
            </View>
            
            <View style={styles.statusRow}>
              <View style={styles.statusItem}>
                <Text style={styles.statusLabel}>मुख्य खर्च:</Text>
                <Text style={styles.statusValue}>{businessMetrics.topExpenseCategory}</Text>
              </View>
              
              <View style={styles.statusItem}>
                <Text style={styles.statusLabel}>कैश फ्लो:</Text>
                <StatusIndicator 
                  status={
                    businessMetrics.cashFlow === 'positive' ? 'success' :
                    businessMetrics.cashFlow === 'negative' ? 'error' : 'neutral'
                  }
                  text={
                    businessMetrics.cashFlow === 'positive' ? 'Positive' :
                    businessMetrics.cashFlow === 'negative' ? 'Negative' : 'Neutral'
                  }
                  icon={
                    businessMetrics.cashFlow === 'positive' ? '🟢' :
                    businessMetrics.cashFlow === 'negative' ? '🔴' : '⚪'
                  }
                  size="small"
                />
              </View>
            </View>
          </AnugaCard>
        )}

        {/* Chart Analysis */}
        <AnugaCard 
          headerTitle="डेटा विश्लेषण 📈"
          variant="minimal"
          style={styles.sectionCard}
        >
          <View style={styles.chartToggle}>
            <AnugaButton 
              title="Pie"
              onPress={() => setChartView('pie')}
              variant={chartView === 'pie' ? 'primary' : 'outline'}
              size="small"
            />
            <AnugaButton 
              title="Bar"
              onPress={() => setChartView('bar')}
              variant={chartView === 'bar' ? 'primary' : 'outline'}
              size="small"
            />
            <AnugaButton 
              title="P&L"
              onPress={() => setChartView('profit')}
              variant={chartView === 'profit' ? 'primary' : 'outline'}
              size="small"
            />
          </View>
          
          {financialSummary && (
            <View style={styles.chartContainer}>
              {chartView === 'pie' && (
                <ExpensePieChart 
                  expensesByCategory={financialSummary.expensesByCategory}
                  totalExpenses={financialSummary.totalExpenses}
                />
              )}
              {chartView === 'bar' && (
                <ExpenseBarChart 
                  expensesByCategory={financialSummary.expensesByCategory}
                  totalExpenses={financialSummary.totalExpenses}
                />
              )}
              {chartView === 'profit' && (
                <ProfitLossChart 
                  profit={financialSummary.profit}
                  totalRevenue={financialSummary.totalRevenue}
                  totalExpenses={financialSummary.totalExpenses}
                />
              )}
            </View>
          )}
        </AnugaCard>

        {/* Insights */}
        {financialSummary && (
          <AnugaCard 
            headerTitle="व्यापारिक सुझाव 🎯"
            variant="accent"
            style={styles.sectionCard}
          >
            {profitLossCalculator.generateInsights(financialSummary).map((insight, index) => (
              <Surface key={index} style={styles.insightItem}>
                <Text style={[styles.insightText, DevanagariStyles]}>{insight}</Text>
              </Surface>
            ))}
          </AnugaCard>
        )}

        <View style={styles.bottomPadding} />
      </ScrollView>

      {/* Voice Expense Entry Dialog */}
      <Portal>
        <Dialog visible={expenseDialogVisible} onDismiss={() => setExpenseDialogVisible(false)}>
          <Dialog.Title style={DevanagariStyles}>आवाज से खर्च जोड़ें</Dialog.Title>
          <Dialog.Content>
            <Text style={[styles.dialogLabel, DevanagariStyles]}>
              खर्च का विवरण बोलें या लिखें (जैसे: "500 रुपए कपड़े के लिए खर्च"):
            </Text>
            
            <TextInput
              style={styles.textInput}
              value={expenseText}
              onChangeText={setExpenseText}
              placeholder="आज 500 रुपए कपड़े के लिए खर्च..."
              multiline
              numberOfLines={3}
              autoFocus
            />
            
            <AnugaButton 
              title="पार्स करें"
              onPress={parseExpenseText}
              variant="outline"
              size="small"
              style={styles.parseButton}
            />

            {parsedExpense && (
              <Surface style={styles.parsedResult}>
                <Text style={styles.parsedLabel}>पार्स किया गया खर्च:</Text>
                <Text style={styles.parsedDetail}>राशि: ₹{parsedExpense.amount}</Text>
                <Text style={styles.parsedDetail}>कैटेगरी: {parsedExpense.category}</Text>
                <Text style={styles.parsedDetail}>विवरण: {parsedExpense.description}</Text>
                <Text style={styles.parsedDetail}>
                  विश्वसनीयता: {(parsedExpense.confidence * 100).toFixed(0)}%
                </Text>
              </Surface>
            )}
          </Dialog.Content>
          <Dialog.Actions>
            <AnugaButton 
              title="रद्द करें"
              onPress={() => setExpenseDialogVisible(false)}
              variant="outline"
              size="small"
            />
            <AnugaButton 
              title="सेव करें"
              onPress={saveExpenseToFirestore} 
              variant="primary"
              size="small"
              disabled={!parsedExpense || loading}
              loading={loading}
            />
          </Dialog.Actions>
        </Dialog>
      </Portal>

      {/* Daily Tip Dialog */}
      <Portal>
        <Dialog visible={tipDialogVisible} onDismiss={() => setTipDialogVisible(false)}>
          <Dialog.Title style={DevanagariStyles}>📚 आज की व्यापारिक टिप</Dialog.Title>
          <Dialog.Content>
            {currentTip && (
              <>
                <View style={styles.languageToggle}>
                  <AnugaButton 
                    title="हिंदी"
                    onPress={() => setSelectedLanguage('hindi')}
                    variant={selectedLanguage === 'hindi' ? 'primary' : 'outline'}
                    size="small"
                  />
                  <AnugaButton 
                    title="English"
                    onPress={() => setSelectedLanguage('english')}
                    variant={selectedLanguage === 'english' ? 'primary' : 'outline'}
                    size="small"
                  />
                </View>

                <Title style={[styles.tipTitle, DevanagariStyles]}>
                  {businessTips.formatTipForDisplay(currentTip, selectedLanguage).title}
                </Title>
                
                <Text style={styles.tipMeta}>
                  {businessTips.formatTipForDisplay(currentTip, selectedLanguage).meta}
                </Text>
                
                <Text style={[styles.tipContent, DevanagariStyles]}>
                  {businessTips.formatTipForDisplay(currentTip, selectedLanguage).content}
                </Text>

                <View style={styles.tipActions}>
                  <AnugaButton 
                    title={isSpeaking ? 'रोकें' : 'सुनें'}
                    onPress={isSpeaking ? stopSpeaking : speakTip}
                    variant={isSpeaking ? 'outline' : 'primary'}
                    size="small"
                    icon={isSpeaking ? "⏹️" : "🔊"}
                    loading={isSpeaking}
                  />
                  
                  <AnugaButton 
                    title="अगली टिप"
                    onPress={getNextTip}
                    variant="secondary"
                    size="small"
                    icon="🔀"
                  />
                </View>
              </>
            )}
          </Dialog.Content>
          <Dialog.Actions>
            <AnugaButton 
              title="बंद करें"
              onPress={() => setTipDialogVisible(false)}
              variant="outline"
            />
          </Dialog.Actions>
        </Dialog>
      </Portal>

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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: AnugaSpacing.base,
    ...DevanagariStyles,
  },

  // Section Cards
  sectionCard: {
    marginHorizontal: AnugaSpacing.base,
    marginBottom: AnugaSpacing.lg,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: AnugaBorderRadius.lg,
  },

  // Quick Actions
  quickActionsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: AnugaSpacing.base,
    gap: AnugaSpacing.sm,
  },
  quickActionButton: {
    flex: 1,
  },
  sectionSubtitle: {
    fontWeight: '600',
    marginBottom: AnugaSpacing.sm,
    ...DevanagariStyles,
  },
  quickExpenseChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: AnugaSpacing.xs,
  },
  expenseChip: {
    backgroundColor: AnugaColors.linen,
    borderColor: AnugaColors.saffron,
  },
  chipText: {
    ...DevanagariStyles,
  },

  // Metrics
  metricsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: AnugaSpacing.lg,
    gap: AnugaSpacing.base,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    paddingVertical: AnugaSpacing.base,
    paddingHorizontal: AnugaSpacing.base,
    borderRadius: AnugaBorderRadius.sm,
    marginBottom: AnugaSpacing.sm,
  },
  statusItem: {
    flex: 1,
  },
  statusLabel: {
    ...DevanagariStyles,
    marginBottom: AnugaSpacing.xs,
    fontSize: 16,
    fontWeight: '600',
    color: AnugaColors.primaryText,
  },
  statusValue: {
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 22,
    includeFontPadding: false,
    paddingVertical: 2,
  },

  // Charts
  chartToggle: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: AnugaSpacing.sm,
    marginBottom: AnugaSpacing.base,
  },
  chartContainer: {
    alignItems: 'center',
    paddingVertical: AnugaSpacing.base,
  },

  // Insights
  insightItem: {
    backgroundColor: AnugaColors.sandalwood,
    padding: AnugaSpacing.base,
    borderRadius: AnugaBorderRadius.base,
    marginVertical: AnugaSpacing.xs,
    borderLeftWidth: 3,
    borderLeftColor: AnugaColors.saffron,
    ...AnugaShadows.sm,
  },
  insightText: {
    fontSize: 14,
    color: AnugaColors.primaryText,
    lineHeight: 20,
  },

  // Dialog styles
  dialogLabel: {
    marginBottom: AnugaSpacing.base,
    ...DevanagariStyles,
  },
  textInput: {
    borderWidth: 1,
    borderColor: AnugaColors.stone,
    borderRadius: AnugaBorderRadius.base,
    padding: AnugaSpacing.base,
    fontSize: 16,
    minHeight: 80,
    textAlignVertical: 'top',
    marginVertical: AnugaSpacing.sm,
    backgroundColor: AnugaColors.offWhite,
  },
  parseButton: {
    alignSelf: 'center',
    marginVertical: AnugaSpacing.sm,
  },
  parsedResult: {
    backgroundColor: AnugaColors.sandalwood,
    padding: AnugaSpacing.base,
    borderRadius: AnugaBorderRadius.base,
    marginTop: AnugaSpacing.base,
    borderWidth: 1,
    borderColor: AnugaColors.success,
  },
  parsedLabel: {
    fontWeight: '600',
    marginBottom: AnugaSpacing.sm,
    ...DevanagariStyles,
  },
  parsedDetail: {
    marginVertical: 2,
    ...DevanagariStyles,
  },

  // Tip Dialog
  languageToggle: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: AnugaSpacing.sm,
    marginBottom: AnugaSpacing.base,
  },
  tipTitle: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    marginVertical: AnugaSpacing.sm,
    color: AnugaColors.primaryText,
  },
  tipMeta: {
    fontSize: 12,
    color: AnugaColors.secondaryText,
    textAlign: 'center',
    marginBottom: AnugaSpacing.base,
  },
  tipContent: {
    fontSize: 14,
    lineHeight: 22,
    color: AnugaColors.primaryText,
    marginVertical: AnugaSpacing.base,
  },
  tipActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: AnugaSpacing.base,
    gap: AnugaSpacing.sm,
  },

  // Bottom padding
  bottomPadding: {
    height: AnugaSpacing['3xl'],
  },

  // Snackbar
  snackbar: {
    backgroundColor: AnugaColors.charcoal,
    marginBottom: AnugaSpacing.xl,
  },
});

export default BusinessGuruScreen;