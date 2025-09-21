import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { 
  Title, 
  Paragraph, 
  Text,
  ActivityIndicator,
  Avatar,
  Chip,
  Snackbar,
  FAB,
  IconButton
} from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { useFirebase } from '../contexts/FirebaseContext';
import { addExpense, addProduct, getExpenses, getProducts } from '../services/firebase';
import { Expense, Product, ExpenseCategory, ProductCategory } from '../types/firebase';
import { AnugaCard, AnugaButton, StatusIndicator, QuickStat, ScreenHeader } from '../components/AnugaUI';
import { AnugaColors, AnugaSpacing, AnugaBorderRadius, AnugaShadows } from '../config/theme';

const HomeScreen: React.FC = () => {
  const { user, userProfile, signOut } = useFirebase();
  const [loading, setLoading] = useState(false);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');

  useEffect(() => {
    if (user) {
      loadUserData();
    }
  }, [user]);

  const showSnackbar = (message: string) => {
    setSnackbarMessage(message);
    setSnackbarVisible(true);
  };

  const loadUserData = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const [userExpenses, userProducts] = await Promise.all([
        getExpenses(user.uid, 5), // Get last 5 expenses
        getProducts(user.uid), // Get all products
      ]);
      
      setExpenses(userExpenses);
      setProducts(userProducts);
    } catch (error) {
      console.error('Error loading user data:', error);
      showSnackbar('Error loading data');
    } finally {
      setLoading(false);
    }
  };

  const addDemoData = async () => {
    if (!user) return;

    try {
      setLoading(true);
      
      // Add demo expenses
      const demoExpenses: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>[] = [
        {
          userId: user.uid,
          title: 'Grocery Shopping',
          amount: 85.50,
          category: ExpenseCategory.FOOD,
          description: 'Weekly groceries from supermarket',
          date: new Date(),
        },
        {
          userId: user.uid,
          title: 'Gas Station',
          amount: 45.00,
          category: ExpenseCategory.TRANSPORT,
          description: 'Fuel for car',
          date: new Date(Date.now() - 86400000), // Yesterday
        },
        {
          userId: user.uid,
          title: 'Coffee',
          amount: 4.50,
          category: ExpenseCategory.FOOD,
          description: 'Morning coffee',
          date: new Date(),
        },
      ];

      // Add demo products
      const demoProducts: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>[] = [
        {
          userId: user.uid,
          name: 'Wireless Headphones',
          price: 199.99,
          quantity: 2,
          category: ProductCategory.TEXTILES,
          description: 'High-quality bluetooth headphones',
          isActive: true,
        },
        {
          userId: user.uid,
          name: 'JavaScript Book',
          price: 29.99,
          quantity: 1,
          category: ProductCategory.POTTERY,
          description: 'Learn modern JavaScript',
          isActive: true,
        },
        {
          userId: user.uid,
          name: 'Running Shoes',
          price: 129.99,
          quantity: 1,
          category: ProductCategory.HANDICRAFTS,
          description: 'Professional running shoes',
          isActive: true,
        },
      ];

      // Add expenses and products
      await Promise.all([
        ...demoExpenses.map(expense => addExpense(expense)),
        ...demoProducts.map(product => addProduct(product)),
      ]);

      showSnackbar('Demo data added successfully!');
      await loadUserData(); // Refresh the data
      
    } catch (error) {
      console.error('Error adding demo data:', error);
      showSnackbar('Error adding demo data');
    } finally {
      setLoading(false);
    }
  };

  const getTotalExpenses = () => {
    return expenses.reduce((total, expense) => total + expense.amount, 0);
  };

  const getTotalProductValue = () => {
    return products.reduce((total, product) => total + (product.price * product.quantity), 0);
  };

  const handleSignOut = async () => {
    try {
      Alert.alert(
        'Sign Out',
        'Are you sure you want to sign out?',
        [
          {
            text: 'Cancel',
            style: 'cancel',
          },
          {
            text: 'Sign Out',
            style: 'destructive',
            onPress: async () => {
              try {
                await signOut();
                showSnackbar('Signed out successfully');
              } catch (error) {
                console.error('Sign out error:', error);
                showSnackbar('Error signing out');
              }
            },
          },
        ],
      );
    } catch (error) {
      console.error('Error:', error);
    }
  };

  if (loading && !user) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  // Since we now handle authentication at the App level, 
  // this component will only render when user is authenticated
  if (!user) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <LinearGradient
      colors={[AnugaColors.cream, AnugaColors.sandalwood]}
      style={styles.container}
    >
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Welcome Header */}
        <ScreenHeader 
          title={`नमस्ते, ${userProfile?.name?.split(' ')[0] || 'मित्र'}! 🙏`}
          subtitle="आपका वित्तीय डैशबोर्ड"
          variant="gradient"
          rightAction={{
            icon: "logout",
            onPress: handleSignOut
          }}
        />

        {/* Quick Stats Grid */}
        <View style={styles.statsGrid}>
          <QuickStat
            label="कुल खर्च"
            value={`₹${getTotalExpenses().toFixed(0)}`}
            icon="💰"
            color="saffron"
            change={{
              value: "+12%",
              type: "increase"
            }}
          />
          <QuickStat
            label="उत्पाद मूल्य"
            value={`₹${getTotalProductValue().toFixed(0)}`}
            icon="📦"
            color="indigo"
          />
          <QuickStat
            label="खर्च आइटम"
            value={expenses.length}
            icon="📊"
            color="terracotta"
          />
          <QuickStat
            label="उत्पाद"
            value={products.length}
            icon="🏪"
            color="success"
          />
        </View>

        {/* Recent Expenses */}
        <AnugaCard 
          headerTitle="हाल के खर्च" 
          headerIcon="💳"
          variant="default"
          style={styles.sectionCard}
        >
          {expenses.length > 0 ? (
            expenses.map((expense, index) => (
              <View key={expense.id || index} style={styles.listItem}>
                <View style={styles.listItemContent}>
                  <Text style={styles.listItemTitle}>{expense.title}</Text>
                  <Text style={styles.listItemSubtitle}>
                    {expense.category} • {expense.date.toLocaleDateString('hi-IN')}
                  </Text>
                </View>
                <Text style={styles.amountText}>₹{expense.amount.toFixed(2)}</Text>
              </View>
            ))
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>अभी तक कोई खर्च दर्ज नहीं किया गया</Text>
              <StatusIndicator 
                status="info" 
                text="डेमो डेटा जोड़ने के लिए नीचे बटन दबाएं" 
                icon="💡"
                size="small"
              />
            </View>
          )}
        </AnugaCard>

        {/* Products */}
        <AnugaCard 
          headerTitle="आपके उत्पाद" 
          headerIcon="📦"
          variant="accent"
          style={styles.sectionCard}
        >
          {products.length > 0 ? (
            products.slice(0, 3).map((product, index) => (
              <View key={product.id || index} style={styles.listItem}>
                <View style={styles.listItemContent}>
                  <Text style={styles.listItemTitle}>{product.name}</Text>
                  <Text style={styles.listItemSubtitle}>
                    मात्रा: {product.quantity} • {product.category}
                  </Text>
                </View>
                <Text style={styles.amountText}>₹{product.price.toFixed(2)}</Text>
              </View>
            ))
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>अभी तक कोई उत्पाद नहीं जोड़े गए</Text>
              <StatusIndicator 
                status="info" 
                text="अपने बिजनेस को ट्रैक करना शुरू करें" 
                icon="🚀"
                size="small"
              />
            </View>
          )}
        </AnugaCard>

        {/* Quick Actions */}
        <AnugaCard 
          headerTitle="त्वरित कार्य" 
          headerIcon="⚡"
          variant="minimal"
          style={styles.sectionCard}
        >
          <Paragraph style={styles.demoDescription}>
            Firebase इंटीग्रेशन को टेस्ट करने के लिए सैंपल डेटा जोड़ें।
          </Paragraph>
          
          <View style={styles.actionButtonsContainer}>
            <AnugaButton 
              title="डेमो डेटा जोड़ें"
              onPress={addDemoData}
              variant="primary"
              size="medium"
              icon="➕"
              loading={loading}
              style={styles.actionButton}
            />
            
            <AnugaButton 
              title="डेटा रिफ्रेश करें"
              onPress={loadUserData}
              variant="secondary"
              size="medium"
              icon="🔄"
              loading={loading}
              style={styles.actionButton}
            />
          </View>
        </AnugaCard>

        {/* Account Status */}
        <AnugaCard 
          headerTitle="खाता स्थिति" 
          headerIcon="👤"
          variant="default"
          style={styles.sectionCard}
        >
          <View style={styles.profileSection}>
            <Avatar.Text 
              size={60} 
              label={userProfile?.name.charAt(0) || 'U'}
              style={{ backgroundColor: AnugaColors.saffron }}
            />
            <View style={styles.profileInfo}>
              <Title style={styles.profileName}>
                {userProfile?.name || 'लोड हो रहा...'}
              </Title>
              <Text style={styles.profileEmail}>
                {userProfile?.email || 'कोई ईमेल नहीं'}
              </Text>
              <Chip 
                icon="account" 
                mode="outlined" 
                style={styles.userIdChip}
                textStyle={{ fontSize: 12 }}
              >
                ID: {user.uid.substring(0, 8)}...
              </Chip>
            </View>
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
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: AnugaSpacing.xl,
  },
  loadingText: {
    marginTop: AnugaSpacing.base,
    fontSize: 16,
    color: AnugaColors.secondaryText,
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
  
  // Demo Section
  demoDescription: {
    fontSize: 15,
    color: AnugaColors.secondaryText,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: AnugaSpacing.sm,
  },
  
  // Profile Section
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: AnugaSpacing.sm,
  },
  profileInfo: {
    marginLeft: AnugaSpacing.base,
    flex: 1,
  },
  profileName: {
    fontSize: 18,
    fontWeight: '600',
    color: AnugaColors.primaryText,
    marginBottom: 2,
  },
  profileEmail: {
    fontSize: 14,
    color: AnugaColors.secondaryText,
    marginBottom: AnugaSpacing.xs,
  },
  userIdChip: {
    alignSelf: 'flex-start',
    backgroundColor: AnugaColors.linen,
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

export default HomeScreen;