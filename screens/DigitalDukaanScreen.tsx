import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, TextInput, Linking } from 'react-native';
import { 
  Card, 
  Title, 
  Paragraph, 
  Button, 
  Text,
  ActivityIndicator,
  Surface,
  IconButton,
  Divider,
  Chip,
  Snackbar
} from 'react-native-paper';
import { useFirebase } from '../contexts/FirebaseContext';
import { addProduct } from '../services/firebase';
import dialogflowService from '../services/dialogflow';

interface ProductForm {
  name: string;
  price: string;
  description: string;
  category: string;
  weight: string;
}

interface ShippingCalculation {
  weight: number;
  pinCode: string;
  cost: number;
  deliveryDays: string;
}

const DigitalDukaanScreen: React.FC = () => {
  const { user } = useFirebase();
  
  // Product form state
  const [product, setProduct] = useState<ProductForm>({
    name: '',
    price: '',
    description: '',
    category: 'Other',
    weight: ''
  });
  
  // Loading and UI states
  const [loading, setLoading] = useState(false);
  const [generatingDescription, setGeneratingDescription] = useState(false);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  
  // Shipping calculator state
  const [shippingData, setShippingData] = useState<ShippingCalculation>({
    weight: 0,
    pinCode: '',
    cost: 0,
    deliveryDays: ''
  });

  const categories = [
    'Electronics', 'Clothing', 'Home & Garden', 'Books', 'Sports', 
    'Beauty', 'Toys', 'Food', 'Jewelry', 'Other'
  ];

  const showSnackbar = (message: string) => {
    setSnackbarMessage(message);
    setSnackbarVisible(true);
  };

  // Product form handlers
  const handleInputChange = (field: keyof ProductForm, value: string) => {
    setProduct(prev => ({ ...prev, [field]: value }));
  };

  const generateProductDescription = async () => {
    if (!product.name) {
      showSnackbar('पहले प्रोडक्ट का नाम दर्ज करें');
      return;
    }

    setGeneratingDescription(true);
    try {
      // Use Dialogflow to generate catchy product description
      const prompt = `describe product ${product.name} in Hindi and English catchy way for online selling`;
      const response = await dialogflowService.mockDetectIntent(prompt);
      
      // Mock enhanced descriptions for demo
      const mockDescriptions = {
        'mobile': 'स्मार्टफोन जो आपकी जिंदगी को बदल देगा! Latest features के साथ। 📱✨ | Revolutionary smartphone with cutting-edge technology that transforms your daily life!',
        'shirt': 'स्टाइलिश शर्ट जो आपको confident बनाए! Premium quality fabric। 👔💫 | Trendy shirt that boosts your confidence with premium comfort and style!',
        'book': 'ज्ञान से भरपूर किताब जो आपका भविष्य संवार देगी! 📚🌟 | Knowledge-packed book that will shape your bright future!',
        'default': `${product.name} - बेहतरीन क्वालिटी के साथ! आपकी पहली पसंद बने। ⭐️ | Premium quality ${product.name} that becomes your first choice!`
      };

      const lowerName = product.name.toLowerCase();
      let generatedDescription = mockDescriptions.default;
      
      for (const [keyword, description] of Object.entries(mockDescriptions)) {
        if (keyword !== 'default' && lowerName.includes(keyword)) {
          generatedDescription = description;
          break;
        }
      }
      
      setProduct(prev => ({ ...prev, description: generatedDescription }));
      showSnackbar('प्रोडक्ट डिस्क्रिप्शन जेनरेट हो गया! 🎉');
      
    } catch (error) {
      console.error('Description generation error:', error);
      showSnackbar('डिस्क्रिप्शन जेनरेट करने में समस्या');
    } finally {
      setGeneratingDescription(false);
    }
  };

  const saveProduct = async () => {
    if (!product.name || !product.price) {
      showSnackbar('प्रोडक्ट नाम और कीमत जरूरी है');
      return;
    }

    if (!user?.uid) {
      showSnackbar('कृपया पहले लॉगिन करें');
      return;
    }

    setLoading(true);
    try {
      await addProduct({
        userId: user.uid,
        name: product.name,
        price: parseFloat(product.price) || 0,
        description: product.description || 'No description provided',
        category: product.category,
        quantity: 1,
        isActive: true
      });

      showSnackbar('✅ प्रोडक्ट सफलतापूर्वक सेव हो गया!');
      
      // Reset form
      setProduct({
        name: '',
        price: '',
        description: '',
        category: 'Other',
        weight: ''
      });
      
    } catch (error) {
      console.error('Error saving product:', error);
      showSnackbar('प्रोडक्ट सेव करने में समस्या');
    } finally {
      setLoading(false);
    }
  };

  // Shipping cost calculator
  const calculateShipping = () => {
    if (!shippingData.weight || !shippingData.pinCode) {
      showSnackbar('वजन और पिन कोड दोनों दर्ज करें');
      return;
    }

    // Mock shipping formula: weight * 10 + 50 INR
    const weight = parseFloat(shippingData.weight.toString());
    const baseCost = 50;
    const weightCost = weight * 10;
    const totalCost = baseCost + weightCost;

    // Mock delivery days based on pin code
    const pinCode = shippingData.pinCode;
    let deliveryDays = '7-10 days';
    
    if (pinCode.startsWith('1') || pinCode.startsWith('2')) {
      deliveryDays = '2-3 days'; // Metro cities
    } else if (pinCode.startsWith('3') || pinCode.startsWith('4')) {
      deliveryDays = '3-5 days'; // Major cities
    }

    setShippingData(prev => ({
      ...prev,
      cost: totalCost,
      deliveryDays
    }));

    showSnackbar(`शिपिंग कॉस्ट: ₹${totalCost} (${deliveryDays})`);
  };

  // Platform integration (demo placeholders)
  const handlePlatformIntegration = (platform: string) => {
    Alert.alert(
      `${platform} Integration`,
      `यह एक डेमो फीचर है। असली ऐप में यहाँ ${platform} API integration होगी।\n\nFeatures:\n• Product listing\n• Inventory sync\n• Order management\n• Analytics`,
      [
        { text: 'Demo Website', onPress: () => openPlatformDemo(platform) },
        { text: 'ठीक है', style: 'cancel' }
      ]
    );
  };

  const openPlatformDemo = (platform: string) => {
    const urls: { [key: string]: string } = {
      'Amazon': 'https://sellercentral.amazon.in',
      'Flipkart': 'https://seller.flipkart.com',
      'Etsy': 'https://www.etsy.com/sell'
    };
    
    if (urls[platform]) {
      Linking.openURL(urls[platform]);
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <Card style={styles.headerCard}>
        <Card.Content>
          <Title style={styles.headerTitle}>🏪 Digital Dukaan</Title>
          <Paragraph style={styles.headerSubtitle}>
            अपना ऑनलाइन व्यापार शुरू करें
          </Paragraph>
        </Card.Content>
      </Card>

      {/* Product Entry Form */}
      <Card style={styles.formCard}>
        <Card.Content>
          <Title>नया प्रोडक्ट जोड़ें</Title>
          
          {/* Product Name */}
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>प्रोडक्ट नाम *</Text>
            <TextInput
              style={styles.textInput}
              value={product.name}
              onChangeText={(text) => handleInputChange('name', text)}
              placeholder="जैसे: Smartphone, T-Shirt, Book..."
              placeholderTextColor="#999"
            />
          </View>

          {/* Price */}
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>कीमत (₹) *</Text>
            <TextInput
              style={styles.textInput}
              value={product.price}
              onChangeText={(text) => handleInputChange('price', text)}
              placeholder="1000"
              keyboardType="numeric"
              placeholderTextColor="#999"
            />
          </View>

          {/* Category */}
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>कैटेगरी</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.categoryContainer}>
                {categories.map((category) => (
                  <Chip
                    key={category}
                    mode={product.category === category ? 'flat' : 'outlined'}
                    selected={product.category === category}
                    onPress={() => handleInputChange('category', category)}
                    style={styles.categoryChip}
                  >
                    {category}
                  </Chip>
                ))}
              </View>
            </ScrollView>
          </View>

          {/* Description */}
          <View style={styles.inputContainer}>
            <View style={styles.descriptionHeader}>
              <Text style={styles.inputLabel}>प्रोडक्ट डिस्क्रिप्शन</Text>
              <Button
                mode="outlined"
                onPress={generateProductDescription}
                loading={generatingDescription}
                disabled={!product.name || generatingDescription}
                compact
                icon="auto-fix"
              >
                AI Generate
              </Button>
            </View>
            <TextInput
              style={[styles.textInput, styles.multilineInput]}
              value={product.description}
              onChangeText={(text) => handleInputChange('description', text)}
              placeholder="प्रोडक्ट का विस्तृत विवरण..."
              multiline
              numberOfLines={4}
              placeholderTextColor="#999"
            />
          </View>

          {/* Weight for Shipping */}
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>वजन (kg) - शिपिंग के लिए</Text>
            <TextInput
              style={styles.textInput}
              value={product.weight}
              onChangeText={(text) => handleInputChange('weight', text)}
              placeholder="0.5"
              keyboardType="numeric"
              placeholderTextColor="#999"
            />
          </View>

          {/* Save Product Button */}
          <Button
            mode="contained"
            onPress={saveProduct}
            loading={loading}
            disabled={loading || !product.name || !product.price}
            style={styles.saveButton}
            icon="content-save"
          >
            प्रोडक्ट सेव करें
          </Button>
        </Card.Content>
      </Card>

      {/* Multi-Platform Integration */}
      <Card style={styles.platformCard}>
        <Card.Content>
          <Title>प्लेटफॉर्म इंटीग्रेशन</Title>
          <Paragraph style={styles.platformSubtitle}>
            अपने प्रोडक्ट्स को मल्टिपल प्लेटफॉर्म पर बेचें
          </Paragraph>

          <View style={styles.platformGrid}>
            <Surface style={styles.platformButton} elevation={2}>
              <IconButton
                icon="shopping"
                size={40}
                iconColor="#FF9900"
                onPress={() => handlePlatformIntegration('Amazon')}
              />
              <Text style={styles.platformText}>Amazon</Text>
              <Chip mode="outlined" compact>Demo</Chip>
            </Surface>

            <Surface style={styles.platformButton} elevation={2}>
              <IconButton
                icon="cart"
                size={40}
                iconColor="#047BD1"
                onPress={() => handlePlatformIntegration('Flipkart')}
              />
              <Text style={styles.platformText}>Flipkart</Text>
              <Chip mode="outlined" compact>Demo</Chip>
            </Surface>

            <Surface style={styles.platformButton} elevation={2}>
              <IconButton
                icon="heart"
                size={40}
                iconColor="#D5641C"
                onPress={() => handlePlatformIntegration('Etsy')}
              />
              <Text style={styles.platformText}>Etsy</Text>
              <Chip mode="outlined" compact>Demo</Chip>
            </Surface>
          </View>
        </Card.Content>
      </Card>

      {/* Shipping Calculator */}
      <Card style={styles.shippingCard}>
        <Card.Content>
          <Title>शिपिंग कॉस्ट कैलकुलेटर</Title>
          <Paragraph style={styles.shippingSubtitle}>
            वजन और पिन कोड के अनुसार शिपिंग चार्ज
          </Paragraph>

          <View style={styles.shippingInputs}>
            <View style={styles.shippingInputGroup}>
              <Text style={styles.inputLabel}>वजन (kg)</Text>
              <TextInput
                style={styles.shippingInput}
                value={shippingData.weight.toString()}
                onChangeText={(text) => setShippingData(prev => ({ ...prev, weight: parseFloat(text) || 0 }))}
                placeholder="1.0"
                keyboardType="numeric"
                placeholderTextColor="#999"
              />
            </View>

            <View style={styles.shippingInputGroup}>
              <Text style={styles.inputLabel}>पिन कोड</Text>
              <TextInput
                style={styles.shippingInput}
                value={shippingData.pinCode}
                onChangeText={(text) => setShippingData(prev => ({ ...prev, pinCode: text }))}
                placeholder="110001"
                keyboardType="numeric"
                placeholderTextColor="#999"
                maxLength={6}
              />
            </View>
          </View>

          <Button
            mode="contained"
            onPress={calculateShipping}
            style={styles.calculateButton}
            icon="calculator"
          >
            शिपिंग कॉस्ट कैलकुलेट करें
          </Button>

          {shippingData.cost > 0 && (
            <Surface style={styles.shippingResult}>
              <View style={styles.shippingResultRow}>
                <Text style={styles.shippingResultLabel}>शिपिंग चार्ज:</Text>
                <Text style={styles.shippingResultValue}>₹{shippingData.cost}</Text>
              </View>
              <View style={styles.shippingResultRow}>
                <Text style={styles.shippingResultLabel}>डिलिवरी टाइम:</Text>
                <Text style={styles.shippingResultValue}>{shippingData.deliveryDays}</Text>
              </View>
              <Text style={styles.formulaText}>
                फॉर्मूला: वजन × ₹10 + ₹50 (बेस चार्ज)
              </Text>
            </Surface>
          )}
        </Card.Content>
      </Card>

      {/* Quick Tips */}
      <Card style={styles.tipsCard}>
        <Card.Content>
          <Title>💡 मार्केटिंग टिप्स</Title>
          <View style={styles.tipsList}>
            <Text style={styles.tipItem}>• अच्छी क्वालिटी की फोटो लगाएं</Text>
            <Text style={styles.tipItem}>• प्रोडक्ट डिस्क्रिप्शन में keywords इस्तेमाल करें</Text>
            <Text style={styles.tipItem}>• Competitive pricing रखें</Text>
            <Text style={styles.tipItem}>• Customer reviews को encourage करें</Text>
            <Text style={styles.tipItem}>• Fast shipping और good packaging करें</Text>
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
    backgroundColor: '#f5f7fa',
  },
  headerCard: {
    margin: 16,
    marginBottom: 8,
    elevation: 6,
    backgroundColor: '#6c63ff',
    borderRadius: 16,
  },
  headerTitle: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    color: '#e0e7ff',
    fontSize: 14,
  },
  formCard: {
    margin: 16,
    marginVertical: 8,
    elevation: 4,
    borderRadius: 12,
  },
  inputContainer: {
    marginVertical: 12,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fff',
    color: '#333',
  },
  multilineInput: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  categoryContainer: {
    flexDirection: 'row',
    paddingVertical: 8,
  },
  categoryChip: {
    marginRight: 8,
  },
  descriptionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  saveButton: {
    marginTop: 20,
    paddingVertical: 8,
  },
  platformCard: {
    margin: 16,
    marginVertical: 8,
    elevation: 4,
    borderRadius: 12,
  },
  platformSubtitle: {
    color: '#666',
    marginBottom: 16,
  },
  platformGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 12,
  },
  platformButton: {
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    minWidth: 90,
  },
  platformText: {
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 4,
    marginBottom: 4,
  },
  shippingCard: {
    margin: 16,
    marginVertical: 8,
    elevation: 4,
    borderRadius: 12,
  },
  shippingSubtitle: {
    color: '#666',
    marginBottom: 16,
  },
  shippingInputs: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  shippingInputGroup: {
    flex: 1,
    marginHorizontal: 4,
  },
  shippingInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fff',
    textAlign: 'center',
  },
  calculateButton: {
    marginVertical: 12,
  },
  shippingResult: {
    backgroundColor: '#f0f8ff',
    padding: 16,
    borderRadius: 12,
    elevation: 1,
    marginTop: 12,
  },
  shippingResultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  shippingResultLabel: {
    fontSize: 14,
    color: '#666',
  },
  shippingResultValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#2196f3',
  },
  formulaText: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
    marginTop: 8,
    textAlign: 'center',
  },
  tipsCard: {
    margin: 16,
    marginVertical: 8,
    marginBottom: 24,
    elevation: 2,
    borderRadius: 12,
  },
  tipsList: {
    marginTop: 12,
  },
  tipItem: {
    fontSize: 14,
    color: '#555',
    marginVertical: 4,
    lineHeight: 20,
  },
  snackbar: {
    backgroundColor: '#333',
  },
});

export default DigitalDukaanScreen;