import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { 
  Card, 
  Title, 
  Paragraph, 
  Button, 
  Text,
  ActivityIndicator,
  Avatar,
  TextInput,
  Chip,
  Snackbar,
  FAB,
  IconButton
} from 'react-native-paper';
import { useFirebase } from '../contexts/FirebaseContext';
import { addExpense, addProduct, getExpenses, getProducts } from '../services/firebase';
import { Expense, Product, ExpenseCategory, ProductCategory } from '../types/firebase';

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
          category: ProductCategory.ELECTRONICS,
          description: 'High-quality bluetooth headphones',
          isActive: true,
        },
        {
          userId: user.uid,
          name: 'JavaScript Book',
          price: 29.99,
          quantity: 1,
          category: ProductCategory.BOOKS,
          description: 'Learn modern JavaScript',
          isActive: true,
        },
        {
          userId: user.uid,
          name: 'Running Shoes',
          price: 129.99,
          quantity: 1,
          category: ProductCategory.SPORTS,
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
    <ScrollView style={styles.container}>
      {/* User Profile Card */}
      <Card style={styles.card}>
        <Card.Content>
          <View style={styles.profileHeader}>
            <Avatar.Text 
              size={50} 
              label={userProfile?.name.charAt(0) || 'U'} 
            />
            <View style={styles.profileInfo}>
              <Title>{userProfile?.name || 'Loading...'}</Title>
              <Paragraph>{userProfile?.email || 'No email'}</Paragraph>
            </View>
            <IconButton
              icon="logout"
              mode="outlined"
              onPress={handleSignOut}
              size={24}
            />
          </View>
          
          <View style={styles.chipContainer}>
            <Chip icon="account" mode="outlined">
              User ID: {user.uid.substring(0, 8)}...
            </Chip>
          </View>
        </Card.Content>
      </Card>

      {/* Quick Stats */}
      <Card style={styles.card}>
        <Card.Content>
          <Title>Quick Stats 📊</Title>
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>${getTotalExpenses().toFixed(2)}</Text>
              <Text style={styles.statLabel}>Total Expenses</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>${getTotalProductValue().toFixed(2)}</Text>
              <Text style={styles.statLabel}>Product Value</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{expenses.length}</Text>
              <Text style={styles.statLabel}>Expenses</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{products.length}</Text>
              <Text style={styles.statLabel}>Products</Text>
            </View>
          </View>
        </Card.Content>
      </Card>

      {/* Recent Expenses */}
      <Card style={styles.card}>
        <Card.Content>
          <Title>Recent Expenses 💳</Title>
          {expenses.length > 0 ? (
            expenses.map((expense, index) => (
              <View key={expense.id || index} style={styles.listItem}>
                <View style={styles.listItemContent}>
                  <Text style={styles.listItemTitle}>{expense.title}</Text>
                  <Text style={styles.listItemSubtitle}>
                    {expense.category} • {expense.date.toLocaleDateString()}
                  </Text>
                </View>
                <Text style={styles.amountText}>${expense.amount.toFixed(2)}</Text>
              </View>
            ))
          ) : (
            <Paragraph>No expenses recorded yet.</Paragraph>
          )}
        </Card.Content>
      </Card>

      {/* Products */}
      <Card style={styles.card}>
        <Card.Content>
          <Title>Your Products 📦</Title>
          {products.length > 0 ? (
            products.slice(0, 3).map((product, index) => (
              <View key={product.id || index} style={styles.listItem}>
                <View style={styles.listItemContent}>
                  <Text style={styles.listItemTitle}>{product.name}</Text>
                  <Text style={styles.listItemSubtitle}>
                    Qty: {product.quantity} • {product.category}
                  </Text>
                </View>
                <Text style={styles.amountText}>${product.price.toFixed(2)}</Text>
              </View>
            ))
          ) : (
            <Paragraph>No products added yet.</Paragraph>
          )}
        </Card.Content>
      </Card>

      {/* Demo Data */}
      <Card style={styles.card}>
        <Card.Content>
          <Title>Demo Features 🚀</Title>
          <Paragraph>
            Add sample expenses and products to test the Firebase integration.
          </Paragraph>
          
          <Button 
            mode="contained" 
            onPress={addDemoData}
            style={styles.button}
            icon="plus"
            loading={loading}
          >
            Add Demo Data
          </Button>
        </Card.Content>
      </Card>

      <FAB
        style={styles.fab}
        icon="refresh"
        onPress={loadUserData}
        label="Refresh"
      />

      <Snackbar
        visible={snackbarVisible}
        onDismiss={() => setSnackbarVisible(false)}
        duration={3000}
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
    padding: 16,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  card: {
    marginBottom: 16,
    elevation: 4,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  profileInfo: {
    marginLeft: 16,
    flex: 1,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 16,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#6200EE',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  listItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  listItemContent: {
    flex: 1,
  },
  listItemTitle: {
    fontSize: 16,
    fontWeight: '500',
  },
  listItemSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  amountText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  buttonContainer: {
    marginTop: 16,
  },
  button: {
    marginVertical: 8,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },
});

export default HomeScreen;