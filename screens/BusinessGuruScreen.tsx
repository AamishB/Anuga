import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, TextInput } from 'react-native';
import { 
  Card, 
  Title, 
  Paragraph, 
  Button, 
  Text,
  ActivityIndicator,
  Chip,
  Snackbar,
  Surface,
  IconButton,
  Dialog,
  Portal,
  Divider,
  FAB
} from 'react-native-paper';
import * as Speech from 'expo-speech';
import { useFirebase } from '../contexts/FirebaseContext';
import { addExpense } from '../services/firebase';
import voiceExpenseParser from '../services/voiceExpenseParser';
import profitLossCalculator, { FinancialSummary, BusinessMetrics } from '../services/profitLossCalculator';
import businessTips from '../services/businessTips';
import { ExpensePieChart, ExpenseBarChart, ProfitLossChart } from '../components/Charts';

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
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2196f3" />
        <Text style={styles.loadingText}>व्यापारिक डेटा लोड हो रहा है...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header Card */}
      <Card style={styles.headerCard}>
        <Card.Content>
          <Title style={styles.headerTitle}>💼 Business Guru</Title>
          <Paragraph style={styles.headerSubtitle}>
            आपका स्मार्ट वित्तीय सहायक
          </Paragraph>
        </Card.Content>
      </Card>

      {/* Quick Actions */}
      <Card style={styles.actionCard}>
        <Card.Content>
          <Title>त्वरित कार्य</Title>
          <View style={styles.actionButtons}>
            <Button 
              mode="contained" 
              onPress={handleExpenseVoiceInput}
              style={styles.actionButton}
              icon="microphone"
            >
              खर्च जोड़ें
            </Button>
            
            <Button 
              mode="contained" 
              onPress={showDailyTip}
              style={styles.actionButton}
              icon="lightbulb"
            >
              आज की टिप
            </Button>
            
            <Button 
              mode="outlined" 
              onPress={loadData}
              style={styles.actionButton}
              icon="refresh"
              loading={loading}
            >
              रिफ्रेश
            </Button>
          </View>

          {/* Quick Expense Buttons */}
          <Text style={styles.sectionTitle}>त्वरित खर्च एंट्री:</Text>
          <View style={styles.quickExpenseButtons}>
            {voiceExpenseParser.getExamplePhrases().slice(0, 4).map((phrase, index) => (
              <Chip 
                key={index}
                onPress={() => quickExpenseEntry(phrase)}
                style={styles.quickChip}
                mode="outlined"
              >
                {phrase}
              </Chip>
            ))}
          </View>
        </Card.Content>
      </Card>

      {/* Business Metrics */}
      {businessMetrics && (
        <Card style={styles.metricsCard}>
          <Card.Content>
            <Title>व्यापारिक सूचकांक</Title>
            
            <View style={styles.metricsGrid}>
              <View style={styles.metricItem}>
                <Text style={styles.metricLabel}>आज का मुनाफा</Text>
                <Text style={[
                  styles.metricValue,
                  { color: businessMetrics.dailyProfit >= 0 ? '#4caf50' : '#f44336' }
                ]}>
                  ₹{businessMetrics.dailyProfit.toFixed(0)}
                </Text>
              </View>

              <View style={styles.metricItem}>
                <Text style={styles.metricLabel}>महीने का मुनाफा</Text>
                <Text style={[
                  styles.metricValue,
                  { color: businessMetrics.monthlyProfit >= 0 ? '#4caf50' : '#f44336' }
                ]}>
                  ₹{businessMetrics.monthlyProfit.toFixed(0)}
                </Text>
              </View>

              <View style={styles.metricItem}>
                <Text style={styles.metricLabel}>मुख्य खर्च</Text>
                <Text style={styles.metricValue}>{businessMetrics.topExpenseCategory}</Text>
              </View>

              <View style={styles.metricItem}>
                <Text style={styles.metricLabel}>कैश फ्लो</Text>
                <Chip 
                  mode="flat"
                  style={{
                    backgroundColor: 
                      businessMetrics.cashFlow === 'positive' ? '#e8f5e8' :
                      businessMetrics.cashFlow === 'negative' ? '#ffebee' : '#f5f5f5'
                  }}
                >
                  {businessMetrics.cashFlow === 'positive' ? '🟢 Positive' :
                   businessMetrics.cashFlow === 'negative' ? '🔴 Negative' : '⚪ Neutral'}
                </Chip>
              </View>
            </View>
          </Card.Content>
        </Card>
      )}

      {/* Chart Toggle */}
      <Card style={styles.chartCard}>
        <Card.Content>
          <View style={styles.chartHeader}>
            <Title>डेटा विश्लेषण</Title>
            <View style={styles.chartToggle}>
              <Button 
                mode={chartView === 'pie' ? 'contained' : 'outlined'}
                onPress={() => setChartView('pie')}
                compact
              >
                Pie
              </Button>
              <Button 
                mode={chartView === 'bar' ? 'contained' : 'outlined'}
                onPress={() => setChartView('bar')}
                compact
              >
                Bar
              </Button>
              <Button 
                mode={chartView === 'profit' ? 'contained' : 'outlined'}
                onPress={() => setChartView('profit')}
                compact
              >
                P&L
              </Button>
            </View>
          </View>
          
          {financialSummary && (
            <>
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
            </>
          )}
        </Card.Content>
      </Card>

      {/* Insights */}
      {financialSummary && (
        <Card style={styles.insightsCard}>
          <Card.Content>
            <Title>व्यापारिक सुझाव</Title>
            {profitLossCalculator.generateInsights(financialSummary).map((insight, index) => (
              <Surface key={index} style={styles.insightItem}>
                <Text style={styles.insightText}>{insight}</Text>
              </Surface>
            ))}
          </Card.Content>
        </Card>
      )}

      {/* Voice Expense Entry Dialog */}
      <Portal>
        <Dialog visible={expenseDialogVisible} onDismiss={() => setExpenseDialogVisible(false)}>
          <Dialog.Title>आवाज से खर्च जोड़ें</Dialog.Title>
          <Dialog.Content>
            <Text style={styles.dialogLabel}>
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
            
            <Button 
              mode="outlined" 
              onPress={parseExpenseText}
              style={styles.parseButton}
            >
              पार्स करें
            </Button>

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
            <Button onPress={() => setExpenseDialogVisible(false)}>रद्द करें</Button>
            <Button 
              onPress={saveExpenseToFirestore} 
              mode="contained"
              disabled={!parsedExpense || loading}
              loading={loading}
            >
              सेव करें
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      {/* Daily Tip Dialog */}
      <Portal>
        <Dialog visible={tipDialogVisible} onDismiss={() => setTipDialogVisible(false)}>
          <Dialog.Title>📚 आज की व्यापारिक टिप</Dialog.Title>
          <Dialog.Content>
            {currentTip && (
              <>
                <View style={styles.languageToggle}>
                  <Button 
                    mode={selectedLanguage === 'hindi' ? 'contained' : 'outlined'}
                    onPress={() => setSelectedLanguage('hindi')}
                    compact
                  >
                    हिंदी
                  </Button>
                  <Button 
                    mode={selectedLanguage === 'english' ? 'contained' : 'outlined'}
                    onPress={() => setSelectedLanguage('english')}
                    compact
                  >
                    English
                  </Button>
                </View>

                <Title style={styles.tipTitle}>
                  {businessTips.formatTipForDisplay(currentTip, selectedLanguage).title}
                </Title>
                
                <Text style={styles.tipMeta}>
                  {businessTips.formatTipForDisplay(currentTip, selectedLanguage).meta}
                </Text>
                
                <Text style={styles.tipContent}>
                  {businessTips.formatTipForDisplay(currentTip, selectedLanguage).content}
                </Text>

                <View style={styles.tipActions}>
                  <Button 
                    mode="contained"
                    onPress={isSpeaking ? stopSpeaking : speakTip}
                    icon={isSpeaking ? "stop" : "volume-high"}
                    loading={isSpeaking}
                  >
                    {isSpeaking ? 'रोकें' : 'सुनें'}
                  </Button>
                  
                  <Button 
                    mode="outlined"
                    onPress={getNextTip}
                    icon="shuffle"
                  >
                    अगली टिप
                  </Button>
                </View>
              </>
            )}
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setTipDialogVisible(false)}>बंद करें</Button>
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
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  headerCard: {
    margin: 16,
    marginBottom: 8,
    elevation: 4,
    backgroundColor: '#6a1b9a',
  },
  headerTitle: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    color: '#e1bee7',
    fontSize: 14,
  },
  actionCard: {
    margin: 16,
    marginVertical: 8,
    elevation: 4,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 12,
    flexWrap: 'wrap',
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 4,
    marginVertical: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
  },
  quickExpenseButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  quickChip: {
    margin: 4,
  },
  metricsCard: {
    margin: 16,
    marginVertical: 8,
    elevation: 4,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  metricItem: {
    width: '48%',
    marginVertical: 8,
    alignItems: 'center',
  },
  metricLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  chartCard: {
    margin: 16,
    marginVertical: 8,
    elevation: 4,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  chartToggle: {
    flexDirection: 'row',
    gap: 8,
  },
  insightsCard: {
    margin: 16,
    marginVertical: 8,
    elevation: 4,
  },
  insightItem: {
    backgroundColor: '#e3f2fd',
    padding: 12,
    borderRadius: 8,
    marginVertical: 4,
    elevation: 1,
  },
  insightText: {
    fontSize: 14,
    color: '#1565c0',
    lineHeight: 20,
  },
  dialogLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    minHeight: 80,
    textAlignVertical: 'top',
    marginVertical: 8,
  },
  parseButton: {
    marginVertical: 8,
  },
  parsedResult: {
    backgroundColor: '#f0f8f0',
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
    elevation: 1,
  },
  parsedLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#2e7d32',
  },
  parsedDetail: {
    fontSize: 13,
    color: '#388e3c',
    marginVertical: 2,
  },
  languageToggle: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 16,
  },
  tipTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 8,
  },
  tipMeta: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginBottom: 12,
  },
  tipContent: {
    fontSize: 14,
    lineHeight: 22,
    color: '#333',
    marginVertical: 12,
  },
  tipActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  snackbar: {
    backgroundColor: '#333',
  },
});

export default BusinessGuruScreen;