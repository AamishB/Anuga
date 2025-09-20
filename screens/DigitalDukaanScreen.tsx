import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, TextInput, Linking } from 'react-native';
import { 
  Title, 
  Paragraph, 
  Text,
  ActivityIndicator,
  Surface,
  IconButton,
  Divider,
  Chip,
  Snackbar
} from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { useFirebase } from '../contexts/FirebaseContext';
import { addProduct } from '../services/firebase';
import dialogflowService from '../services/dialogflow';
import { AnugaCard, AnugaButton, StatusIndicator, ScreenHeader } from '../components/AnugaUI';
import { AnugaColors, AnugaSpacing, AnugaBorderRadius, AnugaShadows, DevanagariStyles } from '../config/theme';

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
    'इलेक्ट्रॉनिक्स', 'कपड़े', 'घर और बगीचा', 'किताबें', 'खेल', 
    'सौंदर्य', 'खिलौने', 'खाना', 'ज्वेलरी', 'अन्य'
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
    <LinearGradient
      colors={[AnugaColors.cream, AnugaColors.sandalwood]}
      style={styles.container}
    >
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <ScreenHeader 
          title="डिजिटल दुकान 🏪"
          subtitle="अपना ऑनलाइन व्यापार शुरू करें"
          variant="gradient"
        />

        {/* Product Entry Form */}
        <AnugaCard 
          headerTitle="नया प्रोडक्ट जोड़ें ➕"
          variant="default"
          style={styles.sectionCard}
        >
          {/* Product Name */}
          <View style={styles.inputContainer}>
            <Text style={[styles.inputLabel, DevanagariStyles]}>प्रोडक्ट नाम *</Text>
            <TextInput
              style={styles.textInput}
              value={product.name}
              onChangeText={(text) => handleInputChange('name', text)}
              placeholder="जैसे: साड़ी, जूते, मोबाइल..."
              placeholderTextColor={AnugaColors.mutedText}
            />
          </View>

          {/* Price */}
          <View style={styles.inputContainer}>
            <Text style={[styles.inputLabel, DevanagariStyles]}>कीमत (₹) *</Text>
            <TextInput
              style={styles.textInput}
              value={product.price}
              onChangeText={(text) => handleInputChange('price', text)}
              placeholder="1000"
              keyboardType="numeric"
              placeholderTextColor={AnugaColors.mutedText}
            />
          </View>

          {/* Category */}
          <View style={styles.inputContainer}>
            <Text style={[styles.inputLabel, DevanagariStyles]}>कैटेगरी</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.categoryContainer}>
                {categories.map((category) => (
                  <Chip
                    key={category}
                    mode={product.category === category ? 'flat' : 'outlined'}
                    selected={product.category === category}
                    onPress={() => handleInputChange('category', category)}
                    style={[
                      styles.categoryChip, 
                      { 
                        backgroundColor: product.category === category ? AnugaColors.saffron : AnugaColors.linen,
                        borderColor: AnugaColors.saffron 
                      }
                    ]}
                    textStyle={[DevanagariStyles, { fontSize: 12 }]}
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
              <Text style={[styles.inputLabel, DevanagariStyles]}>प्रोडक्ट डिस्क्रिप्शन</Text>
              <AnugaButton
                title="AI जेनरेट करें"
                onPress={generateProductDescription}
                loading={generatingDescription}
                disabled={!product.name || generatingDescription}
                variant="outline"
                size="small"
                icon="🤖"
              />
            </View>
            <TextInput
              style={[styles.textInput, styles.multilineInput]}
              value={product.description}
              onChangeText={(text) => handleInputChange('description', text)}
              placeholder="प्रोडक्ट का विस्तृत विवरण..."
              multiline
              numberOfLines={4}
              placeholderTextColor={AnugaColors.mutedText}
            />
          </View>

          {/* Weight for Shipping */}
          <View style={styles.inputContainer}>
            <Text style={[styles.inputLabel, DevanagariStyles]}>वजन (kg) - शिपिंग के लिए</Text>
            <TextInput
              style={styles.textInput}
              value={product.weight}
              onChangeText={(text) => handleInputChange('weight', text)}
              placeholder="0.5"
              keyboardType="numeric"
              placeholderTextColor={AnugaColors.mutedText}
            />
          </View>

          {/* Save Product Button */}
          <AnugaButton
            title="प्रोडक्ट सेव करें"
            onPress={saveProduct}
            loading={loading}
            disabled={loading || !product.name || !product.price}
            variant="primary"
            size="large"
            icon="💾"
            fullWidth
            style={styles.saveButton}
          />
        </AnugaCard>

        {/* Multi-Platform Integration */}
        <AnugaCard 
          headerTitle="प्लेटफॉर्म इंटीग्रेशन 🌐"
          variant="accent"
          style={styles.sectionCard}
        >
          <Paragraph style={[styles.platformSubtitle, DevanagariStyles]}>
            अपने प्रोडक्ट्स को मल्टिपल प्लेटफॉर्म पर बेचें
          </Paragraph>

          <View style={styles.platformGrid}>
            <Surface style={styles.platformButton} elevation={2}>
              <Text style={styles.platformIcon}>🛒</Text>
              <Text style={styles.platformText}>Amazon</Text>
              <AnugaButton
                title="Demo"
                onPress={() => handlePlatformIntegration('Amazon')}
                variant="outline"
                size="small"
              />
            </Surface>

            <Surface style={styles.platformButton} elevation={2}>
              <Text style={styles.platformIcon}>🛍️</Text>
              <Text style={styles.platformText}>Flipkart</Text>
              <AnugaButton
                title="Demo"
                onPress={() => handlePlatformIntegration('Flipkart')}
                variant="outline"
                size="small"
              />
            </Surface>

            <Surface style={styles.platformButton} elevation={2}>
              <Text style={styles.platformIcon}>🎨</Text>
              <Text style={styles.platformText}>Etsy</Text>
              <AnugaButton
                title="Demo"
                onPress={() => handlePlatformIntegration('Etsy')}
                variant="outline"
                size="small"
              />
            </Surface>

            <Surface style={styles.platformButton} elevation={2}>
              <Text style={styles.platformIcon}>📸</Text>
              <Text style={styles.platformText}>Instagram</Text>
              <AnugaButton
                title="Demo"
                onPress={() => handlePlatformIntegration('Instagram')}
                variant="outline"
                size="small"
              />
            </Surface>
          </View>
        </AnugaCard>

        {/* Shipping Calculator */}
        <AnugaCard 
          headerTitle="शिपिंग कॉस्ट कैलकुलेटर 📦"
          variant="minimal"
          style={styles.sectionCard}
        >
          <Paragraph style={[styles.shippingSubtitle, DevanagariStyles]}>
            वजन और पिन कोड के अनुसार शिपिंग चार्ज
          </Paragraph>

          <View style={styles.shippingInputs}>
            <View style={styles.shippingInputGroup}>
              <Text style={[styles.inputLabel, DevanagariStyles]}>वजन (kg)</Text>
              <TextInput
                style={styles.shippingInput}
                value={shippingData.weight.toString()}
                onChangeText={(text) => setShippingData(prev => ({ ...prev, weight: parseFloat(text) || 0 }))}
                placeholder="1.0"
                keyboardType="numeric"
                placeholderTextColor={AnugaColors.mutedText}
              />
            </View>

            <View style={styles.shippingInputGroup}>
              <Text style={[styles.inputLabel, DevanagariStyles]}>पिन कोड</Text>
              <TextInput
                style={styles.shippingInput}
                value={shippingData.pinCode}
                onChangeText={(text) => setShippingData(prev => ({ ...prev, pinCode: text }))}
                placeholder="110001"
                keyboardType="numeric"
                placeholderTextColor={AnugaColors.mutedText}
                maxLength={6}
              />
            </View>
          </View>

          <AnugaButton
            title="शिपिंग कॉस्ट कैलकुलेट करें"
            onPress={calculateShipping}
            variant="secondary"
            size="medium"
            icon="🧮"
            fullWidth
            style={styles.calculateButton}
          />

          {shippingData.cost > 0 && (
            <Surface style={styles.shippingResult}>
              <View style={styles.shippingResultRow}>
                <Text style={[styles.shippingResultLabel, DevanagariStyles]}>शिपिंग चार्ज:</Text>
                <Text style={styles.shippingResultValue}>₹{shippingData.cost}</Text>
              </View>
              <View style={styles.shippingResultRow}>
                <Text style={[styles.shippingResultLabel, DevanagariStyles]}>डिलिवरी टाइम:</Text>
                <Text style={[styles.shippingResultValue, DevanagariStyles]}>{shippingData.deliveryDays}</Text>
              </View>
              <Text style={[styles.formulaText, DevanagariStyles]}>
                फॉर्मूला: वजन × ₹10 + ₹50 (बेस चार्ज)
              </Text>
            </Surface>
          )}
        </AnugaCard>

        {/* Quick Tips */}
        <AnugaCard 
          headerTitle="मार्केटिंग टिप्स 💡"
          variant="accent"
          style={styles.sectionCard}
        >
          <View style={styles.tipsList}>
            <Text style={[styles.tipItem, DevanagariStyles]}>🎯 अच्छी क्वालिटी की फोटो लगाएं</Text>
            <Text style={[styles.tipItem, DevanagariStyles]}>🔍 प्रोडक्ट डिस्क्रिप्शन में keywords इस्तेमाल करें</Text>
            <Text style={[styles.tipItem, DevanagariStyles]}>💰 Competitive pricing रखें</Text>
            <Text style={[styles.tipItem, DevanagariStyles]}>⭐ Customer reviews को encourage करें</Text>
            <Text style={[styles.tipItem, DevanagariStyles]}>🚚 Fast shipping और good packaging करें</Text>
            <Text style={[styles.tipItem, DevanagariStyles]}>📱 Social media पर प्रमोशन करें</Text>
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
  
  // Section Cards
  sectionCard: {
    marginHorizontal: AnugaSpacing.base,
    marginBottom: AnugaSpacing.lg,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: AnugaBorderRadius.lg,
  },
  
  // Form Input Styles
  inputContainer: {
    marginVertical: AnugaSpacing.base,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: AnugaSpacing.sm,
    color: AnugaColors.primaryText,
    lineHeight: 20,
    includeFontPadding: false,
  },
  textInput: {
    borderWidth: 2,
    borderColor: AnugaColors.mutedText,
    borderRadius: AnugaBorderRadius.lg,
    padding: AnugaSpacing.base,
    fontSize: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    color: AnugaColors.primaryText,
    lineHeight: 22,
    includeFontPadding: false,
    ...AnugaShadows.sm,
  },
  multilineInput: {
    minHeight: 100,
    textAlignVertical: 'top',
    borderColor: AnugaColors.saffron,
  },
  
  // Category Selection
  categoryContainer: {
    flexDirection: 'row',
    paddingVertical: AnugaSpacing.xs,
    gap: AnugaSpacing.xs,
  },
  categoryChip: {
    marginRight: AnugaSpacing.xs,
  },
  
  // Description Section
  descriptionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: AnugaSpacing.xs,
  },
  
  // Save Button
  saveButton: {
    marginTop: AnugaSpacing.xl,
    marginBottom: AnugaSpacing.lg,
  },
  
  // Platform Integration
  platformSubtitle: {
    color: AnugaColors.secondaryText,
    marginBottom: AnugaSpacing.base,
    textAlign: 'center',
  },
  platformGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: AnugaSpacing.sm,
    gap: AnugaSpacing.sm,
  },
  platformButton: {
    alignItems: 'center',
    padding: AnugaSpacing.base,
    borderRadius: AnugaBorderRadius.lg,
    width: '48%',
    backgroundColor: AnugaColors.offWhite,
    borderWidth: 1,
    borderColor: AnugaColors.mutedText,
  },
  platformIcon: {
    fontSize: 32,
    marginBottom: AnugaSpacing.xs,
  },
  platformText: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: AnugaSpacing.xs,
    color: AnugaColors.primaryText,
  },
  
  // Shipping Calculator
  shippingSubtitle: {
    color: AnugaColors.secondaryText,
    marginBottom: AnugaSpacing.base,
    textAlign: 'center',
  },
  shippingInputs: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: AnugaSpacing.base,
    gap: AnugaSpacing.sm,
  },
  shippingInputGroup: {
    flex: 1,
  },
  shippingInput: {
    borderWidth: 1,
    borderColor: AnugaColors.stone,
    borderRadius: AnugaBorderRadius.base,
    padding: AnugaSpacing.sm,
    fontSize: 16,
    backgroundColor: AnugaColors.offWhite,
    textAlign: 'center',
    color: AnugaColors.primaryText,
  },
  calculateButton: {
    marginVertical: AnugaSpacing.sm,
  },
  shippingResult: {
    backgroundColor: AnugaColors.sandalwood,
    padding: AnugaSpacing.base,
    borderRadius: AnugaBorderRadius.lg,
    marginTop: AnugaSpacing.base,
    borderWidth: 1,
    borderColor: AnugaColors.success,
    ...AnugaShadows.sm,
  },
  shippingResultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: AnugaSpacing.xs,
  },
  shippingResultLabel: {
    fontSize: 14,
    color: AnugaColors.secondaryText,
  },
  shippingResultValue: {
    fontSize: 14,
    fontWeight: '700',
    color: AnugaColors.success,
  },
  formulaText: {
    fontSize: 12,
    color: AnugaColors.mutedText,
    fontStyle: 'italic',
    marginTop: AnugaSpacing.xs,
    textAlign: 'center',
  },
  
  // Tips Section
  tipsList: {
    marginTop: AnugaSpacing.sm,
  },
  tipItem: {
    fontSize: 14,
    color: AnugaColors.primaryText,
    marginVertical: AnugaSpacing.xs,
    lineHeight: 20,
  },
  
  // Bottom padding and snackbar
  bottomPadding: {
    height: AnugaSpacing['3xl'],
  },
  snackbar: {
    backgroundColor: AnugaColors.charcoal,
    marginBottom: AnugaSpacing.xl,
  },
});

export default DigitalDukaanScreen;