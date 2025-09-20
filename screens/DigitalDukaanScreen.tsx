import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, TextInput, Linking, PermissionsAndroid, Platform } from 'react-native';
import { 
  Title, 
  Paragraph, 
  Text,
  ActivityIndicator,
  Surface,
  IconButton,
  Divider,
  Chip,
  Snackbar,
  Menu,
  Portal,
  Modal
} from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { useFirebase } from '../contexts/FirebaseContext';
import { addProduct } from '../services/firebase';
import dialogflowService from '../services/dialogflow';

interface ProductForm {
  name: string;
  price: string;
  description: string;
  category: string;
  weight: string;
  story?: string; // Added optional story property
}

interface DescriptionOption {
  id: string;
  text: string;
  style: string; // 'professional', 'catchy', 'emotional', 'technical'
}

interface PlatformStatus {
  amazon: 'idle' | 'posting' | 'posted' | 'error';
  flipkart: 'idle' | 'posting' | 'posted' | 'error';
  etsy: 'idle' | 'posting' | 'posted' | 'error';
  instagram: 'idle' | 'posting' | 'posted' | 'error';
}

const DigitalDukaanScreen: React.FC = () => {
  const { user } = useFirebase();
  
  // Product form state
  const [product, setProduct] = useState<ProductForm>({
    name: '',
    price: '',
    description: '',
    category: 'Other',
    weight: '',
    story: undefined,
  });
  
  // Loading and UI states
  const [loading, setLoading] = useState(false);
  const [generatingDescription, setGeneratingDescription] = useState(false);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  
  // AI Description states
  const [descriptionOptions, setDescriptionOptions] = useState<DescriptionOption[]>([]);
  const [showDescriptionMenu, setShowDescriptionMenu] = useState(false);
  const [selectedDescriptionStyle, setSelectedDescriptionStyle] = useState('catchy');
  
  // Platform posting states
  const [platformStatus, setPlatformStatus] = useState<PlatformStatus>({
    amazon: 'idle',
    flipkart: 'idle',
    etsy: 'idle',
    instagram: 'idle'
  });
  
  // Voice recording states
  const [isRecording, setIsRecording] = useState(false);
  const [voiceText, setVoiceText] = useState('');
  const [showVoiceModal, setShowVoiceModal] = useState(false);
  const [generatingStory, setGeneratingStory] = useState(false);
  const [productStory, setProductStory] = useState('');

  const categories = [
    'इलेक्ट्रॉनिक्स', 'कपड़े', 'घर और बगीचा', 'किताबें', 'खेल', 
    'सौंदर्य', 'खिलौने', 'खाना', 'ज्वेलरी', 'अन्य'
  ];

  const descriptionStyles = [
    { key: 'catchy', label: 'Catchy & Fun', icon: '🎯' },
    { key: 'professional', label: 'Professional', icon: '💼' },
    { key: 'emotional', label: 'Emotional Story', icon: '❤️' },
    { key: 'technical', label: 'Technical Details', icon: '🔧' }
  ];

  // Voice recording setup
  useEffect(() => {
    Voice.onSpeechStart = onSpeechStart;
    Voice.onSpeechEnd = onSpeechEnd;
    Voice.onSpeechResults = onSpeechResults;
    Voice.onSpeechError = onSpeechError;

    return () => {
      Voice.destroy().then(Voice.removeAllListeners);
    };
  }, []);

  const onSpeechStart = () => {
    setIsRecording(true);
  };

  const onSpeechEnd = () => {
    setIsRecording(false);
  };

  const onSpeechResults = (e: any) => {
    if (e.value && e.value[0]) {
      setVoiceText(e.value[0]);
    }
  };

  const onSpeechError = (e: any) => {
    console.error('Speech recognition error:', e.error);
    setIsRecording(false);
    showSnackbar('वॉइस रिकॉर्डिंग में समस्या');
  };

  const showSnackbar = (message: string) => {
    setSnackbarMessage(message);
    setSnackbarVisible(true);
  };

  const handleInputChange = (field: keyof ProductForm, value: string) => {
    setProduct(prev => ({ ...prev, [field]: value }));
  };

  // Enhanced AI description generation with multiple options
  const generateProductDescriptions = async () => {
    if (!product.name) {
      showSnackbar('पहले प्रोडक्ट का नाम दर्ज करें');
      return;
    }

    setGeneratingDescription(true);
    try {
      const descriptions: DescriptionOption[] = [];
      
      // Generate different styles of descriptions
      const mockDescriptions = {
        catchy: {
          mobile: '📱 स्मार्टफोन जो आपकी जिंदगी को बदल देगा! Latest features के साथ। ✨ | Revolutionary smartphone with cutting-edge technology!',
          shirt: '👔 स्टाइलिश शर्ट जो आपको confident बनाए! Premium quality fabric। 💫 | Trendy shirt that boosts your confidence!',
          book: '📚 ज्ञान से भरपूर किताब जो आपका भविष्य संवार देगी! 🌟 | Knowledge-packed book for your bright future!',
          default: `🎯 ${product.name} - बेहतरीन क्वालिटी के साथ! आपकी पहली पसंद। ⭐️ | Premium ${product.name} that's your first choice!`
        },
        professional: {
          mobile: 'Premium smartphone with advanced specifications, excellent build quality, and comprehensive warranty support.',
          shirt: 'High-quality shirt crafted from premium materials, offering superior comfort and professional appearance.',
          book: 'Comprehensive guide providing valuable insights and practical knowledge for professional development.',
          default: `Professional-grade ${product.name} designed for quality-conscious customers seeking reliability and performance.`
        },
        emotional: {
          mobile: 'इस फोन के साथ अपने प्रियजनों से जुड़े रहें। हर moment को capture करें और यादें बनाएं।',
          shirt: 'यह शर्ट आपको खुशी देगी। जब आप इसे पहनेंगे तो आपका confidence बढ़ेगा।',
          book: 'यह किताब आपकी life को inspire करेगी। नए सपने देखने की हिम्मत मिलेगी।',
          default: `${product.name} - आपकी खुशियों का साथी। हर दिन को special बनाने के लिए।`
        },
        technical: {
          mobile: 'Advanced processor, high-resolution display, multi-camera setup, fast charging, 5G connectivity.',
          shirt: '100% cotton fabric, pre-shrunk, color-fast dyes, reinforced stitching, available in multiple sizes.',
          book: 'ISBN verified, high-quality paper, perfect binding, comprehensive index, bibliography included.',
          default: `${product.name} - Technical specifications and features designed for optimal performance and durability.`
        }
      };

      // Generate descriptions for each style
      descriptionStyles.forEach((style) => {
        const lowerName = product.name.toLowerCase();
        const styleDescriptions = mockDescriptions[style.key as keyof typeof mockDescriptions];
        let description = styleDescriptions.default;

        for (const [keyword, desc] of Object.entries(styleDescriptions)) {
          if (keyword !== 'default' && lowerName.includes(keyword)) {
            description = desc;
            break;
          }
        }

        descriptions.push({
          id: style.key,
          text: description,
          style: style.label
        });
      });

      setDescriptionOptions(descriptions);
      
      // Set the first (catchy) description as default
      if (descriptions.length > 0) {
        setProduct(prev => ({ ...prev, description: descriptions[0].text }));
      }
      
      showSnackbar('🎉 Multiple descriptions generated!');
      
    } catch (error) {
      console.error('Description generation error:', error);
      showSnackbar('डिस्क्रिप्शन जेनरेट करने में समस्या');
    } finally {
      setGeneratingDescription(false);
    }
  };

  const selectDescription = (option: DescriptionOption) => {
    setProduct(prev => ({ ...prev, description: option.text }));
    setShowDescriptionMenu(false);
    showSnackbar(`${option.style} style selected!`);
  };

  // Voice recording functions
  const startVoiceRecording = async () => {
    try {
      if (!Voice) {
        showSnackbar('Voice module not initialized');
        return;
      }

      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
          {
            title: 'Microphone Permission',
            message: 'App needs access to microphone to record your story',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          }
        );
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          showSnackbar('Microphone permission required');
          return;
        }
      }

      setShowVoiceModal(true);
      setVoiceText('');
      await Voice.start('hi-IN'); // Hindi + English recognition
    } catch (error) {
      console.error('Voice start error:', error);
      showSnackbar('वॉइस रिकॉर्डिंग start नहीं हो सका');
    }
  };

  const stopVoiceRecording = async () => {
    try {
      await Voice.stop();
      setIsRecording(false);
    } catch (error) {
      console.error('Voice stop error:', error);
    }
  };

  const generateStoryFromVoice = async () => {
    if (!voiceText) {
      showSnackbar('पहले अपनी story record करें');
      return;
    }

    setGeneratingStory(true);
    try {
      // Enhanced story generation based on voice input
      const enhancedStory = await enhanceUserStory(voiceText, product.name);
      setProductStory(enhancedStory);
      
      // Also update product description with story
      setProduct(prev => ({ 
        ...prev, 
        description: enhancedStory.substring(0, 200) + '...' // Truncate for description
      }));
      
      setShowVoiceModal(false);
      showSnackbar('🎬 Story generated successfully!');
      
    } catch (error) {
      console.error('Story generation error:', error);
      showSnackbar('Story generate करने में समस्या');
    } finally {
      setGeneratingStory(false);
    }
  };

  const enhanceUserStory = async (userStory: string, productName: string): Promise<string> => {
    // Mock AI story enhancement
    const storyTemplates = [
      `🌟 ${productName} की कहानी:\n\n${userStory}\n\nयह प्रोडक्ट न सिर्फ आपकी जरूरत पूरी करता है, बल्कि आपके सपनों को भी साकार करता है। Quality और trust का perfect combination।`,
      
      `✨ Discover the story behind ${productName}:\n\n${userStory}\n\nEvery detail has been carefully crafted to bring you an exceptional experience. This isn't just a product - it's a promise of quality and satisfaction.`,
      
      `🎯 ${productName} - More than just a product:\n\n${userStory}\n\nBorn from passion and perfected through dedication, this product represents our commitment to excellence and your happiness.`
    ];
    
    // Return random enhanced story
    return storyTemplates[Math.floor(Math.random() * storyTemplates.length)];
  };

  // Platform posting functions
  const postToAmazon = async () => {
    if (!product.name || !product.price || !product.description) {
      showSnackbar('Complete product details required for Amazon posting');
      return;
    }

    setPlatformStatus(prev => ({ ...prev, amazon: 'posting' }));
    
    try {
      // Simulate API call to Amazon Seller Central
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Mock Amazon posting logic
      const amazonPayload = {
        title: product.name,
        price: product.price,
        description: product.description,
        category: product.category,
        userId: user?.uid
      };

      console.log('Posting to Amazon:', amazonPayload);
      
      setPlatformStatus(prev => ({ ...prev, amazon: 'posted' }));
      showSnackbar('✅ Successfully posted to Amazon!');
      
    } catch (error) {
      setPlatformStatus(prev => ({ ...prev, amazon: 'error' }));
      showSnackbar('Amazon posting failed');
    }
  };

  const postToFlipkart = async () => {
    if (!product.name || !product.price || !product.description) {
      showSnackbar('Complete product details required for Flipkart posting');
      return;
    }

    setPlatformStatus(prev => ({ ...prev, flipkart: 'posting' }));
    
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const flipkartPayload = {
        productName: product.name,
        sellingPrice: product.price,
        productDescription: product.description,
        category: product.category,
        sellerId: user?.uid
      };

      console.log('Posting to Flipkart:', flipkartPayload);
      
      setPlatformStatus(prev => ({ ...prev, flipkart: 'posted' }));
      showSnackbar('✅ Successfully posted to Flipkart!');
      
    } catch (error) {
      setPlatformStatus(prev => ({ ...prev, flipkart: 'error' }));
      showSnackbar('Flipkart posting failed');
    }
  };

  const postToEtsy = async () => {
    if (!product.name || !product.price || !product.description) {
      showSnackbar('Complete product details required for Etsy posting');
      return;
    }

    setPlatformStatus(prev => ({ ...prev, etsy: 'posting' }));
    
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const etsyPayload = {
        title: product.name,
        price: product.price,
        description: product.description,
        tags: [product.category.toLowerCase(), 'handmade', 'unique'],
        shopId: user?.uid
      };

      console.log('Posting to Etsy:', etsyPayload);
      
      setPlatformStatus(prev => ({ ...prev, etsy: 'posted' }));
      showSnackbar('✅ Successfully posted to Etsy!');
      
    } catch (error) {
      setPlatformStatus(prev => ({ ...prev, etsy: 'error' }));
      showSnackbar('Etsy posting failed');
    }
  };

  const postToInstagram = async () => {
    if (!productStory && !product.description) {
      showSnackbar('Product story or description required for Instagram');
      return;
    }

    setPlatformStatus(prev => ({ ...prev, instagram: 'posting' }));
    
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const instagramPayload = {
        caption: productStory || product.description,
        hashtags: [`#${product.category}`, '#handmade', '#quality', '#shopping'],
        productName: product.name,
        userId: user?.uid
      };

      console.log('Posting to Instagram:', instagramPayload);
      
      setPlatformStatus(prev => ({ ...prev, instagram: 'posted' }));
      showSnackbar('✅ Successfully posted to Instagram!');
      
    } catch (error) {
      setPlatformStatus(prev => ({ ...prev, instagram: 'error' }));
      showSnackbar('Instagram posting failed');
    }
  };

  const getPlatformButtonText = (status: string) => {
    switch (status) {
      case 'posting': return 'Posting...';
      case 'posted': return 'Posted ✓';
      case 'error': return 'Retry';
      default: return 'Post';
    }
  };

  const getPlatformButtonColor = (status: string) => {
    switch (status) {
      case 'posted': return '#4CAF50';
      case 'error': return '#f44336';
      default: return undefined;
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
        userId: user?.uid || '', // Ensure userId is provided or fallback to an empty string
        name: product.name,
        price: parseFloat(product.price) || 0,
        description: product.description || 'No description provided',
        category: product.category,
        // weight property removed as it's not supported by Product type
        quantity: 1,
        isActive: true,
        // story property removed as it's not supported by Product type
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
      setProductStory('');
      setDescriptionOptions([]);
      setPlatformStatus({
        amazon: 'idle',
        flipkart: 'idle',
        etsy: 'idle',
        instagram: 'idle'
      });
      
    } catch (error) {
      console.error('Error saving product:', error);
      showSnackbar('प्रोडक्ट सेव करने में समस्या');
    } finally {
      setLoading(false);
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

          {/* Description with Voice Story */}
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
              placeholderTextColor={AnugaColors.mutedText}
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
  snackbar: {
    backgroundColor: AnugaColors.charcoal,
    marginBottom: AnugaSpacing.xl,
  },
});

export default DigitalDukaanScreen;
