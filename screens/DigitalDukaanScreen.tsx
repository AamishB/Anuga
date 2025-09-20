import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, TextInput, Linking, PermissionsAndroid, Platform } from 'react-native';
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
  Snackbar,
  Menu,
  Portal,
  Modal
} from 'react-native-paper';
import { useFirebase } from '../contexts/FirebaseContext';
import { addProduct } from '../services/firebase';
import dialogflowService from '../services/dialogflow';
import Voice from '@react-native-voice/voice';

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
    'Electronics', 'Clothing', 'Home & Garden', 'Books', 'Sports', 
    'Beauty', 'Toys', 'Food', 'Jewelry', 'Other'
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
          <Title style={styles.headerTitle}>🏪 Digital Dukaan Pro</Title>
          <Paragraph style={styles.headerSubtitle}>
            AI-powered multi-platform selling solution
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

          {/* Description with Voice Story */}
          <View style={styles.inputContainer}>
            <View style={styles.descriptionHeader}>
              <Text style={styles.inputLabel}>प्रोडक्ट डिस्क्रिप्शन</Text>
              <View style={styles.descriptionButtons}>
                <IconButton
                  icon="microphone"
                  size={20}
                  iconColor="#e91e63"
                  onPress={startVoiceRecording}
                  style={styles.voiceButton}
                />
                <Menu
                  visible={showDescriptionMenu}
                  onDismiss={() => setShowDescriptionMenu(false)}
                  anchor={
                    <Button
                      mode="outlined"
                      onPress={() => {
                        if (descriptionOptions.length > 0) {
                          setShowDescriptionMenu(true);
                        } else {
                          generateProductDescriptions();
                        }
                      }}
                      loading={generatingDescription}
                      disabled={!product.name || generatingDescription}
                      compact
                      icon="auto-fix"
                    >
                      {descriptionOptions.length > 0 ? 'Choose Style' : 'AI Generate'}
                    </Button>
                  }
                >
                  {descriptionOptions.map((option) => (
                    <Menu.Item
                      key={option.id}
                      onPress={() => selectDescription(option)}
                      title={`${descriptionStyles.find(s => s.key === option.id)?.icon} ${option.style}`}
                    />
                  ))}
                  <Divider />
                  <Menu.Item
                    onPress={() => {
                      setShowDescriptionMenu(false);
                      generateProductDescriptions();
                    }}
                    title="🔄 Regenerate All"
                  />
                </Menu>
              </View>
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
            
            {productStory && (
              <View style={styles.storyPreview}>
                <Text style={styles.storyLabel}>🎬 Generated Story:</Text>
                <Text style={styles.storyText} numberOfLines={3}>{productStory}</Text>
              </View>
            )}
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
            अपने प्रोडक्ट्स को सभी प्लेटफॉर्म पर instantly post करें
          </Paragraph>

          <View style={styles.platformGrid}>
            <Surface style={styles.platformButton} elevation={2}>
              <IconButton
                icon="shopping"
                size={40}
                iconColor="#FF9900"
              />
              <Text style={styles.platformText}>Amazon</Text>
              <Button
                mode="contained"
                compact
                onPress={postToAmazon}
                loading={platformStatus.amazon === 'posting'}
                disabled={!product.name || !product.price}
                buttonColor={getPlatformButtonColor(platformStatus.amazon)}
                style={styles.platformPostButton}
              >
                {getPlatformButtonText(platformStatus.amazon)}
              </Button>
            </Surface>

            <Surface style={styles.platformButton} elevation={2}>
              <IconButton
                icon="cart"
                size={40}
                iconColor="#047BD1"
              />
              <Text style={styles.platformText}>Flipkart</Text>
              <Button
                mode="contained"
                compact
                onPress={postToFlipkart}
                loading={platformStatus.flipkart === 'posting'}
                disabled={!product.name || !product.price}
                buttonColor={getPlatformButtonColor(platformStatus.flipkart)}
                style={styles.platformPostButton}
              >
                {getPlatformButtonText(platformStatus.flipkart)}
              </Button>
            </Surface>

            <Surface style={styles.platformButton} elevation={2}>
              <IconButton
                icon="heart"
                size={40}
                iconColor="#D5641C"
              />
              <Text style={styles.platformText}>Etsy</Text>
              <Button
                mode="contained"
                compact
                onPress={postToEtsy}
                loading={platformStatus.etsy === 'posting'}
                disabled={!product.name || !product.price}
                buttonColor={getPlatformButtonColor(platformStatus.etsy)}
                style={styles.platformPostButton}
              >
                {getPlatformButtonText(platformStatus.etsy)}
              </Button>
            </Surface>

            <Surface style={styles.platformButton} elevation={2}>
              <IconButton
                icon="instagram"
                size={40}
                iconColor="#E4405F"
              />
              <Text style={styles.platformText}>Instagram</Text>
              <Button
                mode="contained"
                compact
                onPress={postToInstagram}
                loading={platformStatus.instagram === 'posting'}
                disabled={!product.name && !productStory}
                buttonColor={getPlatformButtonColor(platformStatus.instagram)}
                style={styles.platformPostButton}
              >
                {getPlatformButtonText(platformStatus.instagram)}
              </Button>
            </Surface>
          </View>
        </Card.Content>
      </Card>

      {/* Quick Tips */}
      <Card style={styles.tipsCard}>
        <Card.Content>
          <Title>💡 Pro Selling Tips</Title>
          <View style={styles.tipsList}>
            <Text style={styles.tipItem}>• Use voice stories to create emotional connection</Text>
            <Text style={styles.tipItem}>• Try different AI description styles for different platforms</Text>
            <Text style={styles.tipItem}>• Post simultaneously to maximize reach</Text>
            <Text style={styles.tipItem}>• Instagram stories work great with voice narratives</Text>
            <Text style={styles.tipItem}>• Monitor platform-specific performance metrics</Text>
          </View>
        </Card.Content>
      </Card>

      {/* Voice Recording Modal */}
      <Portal>
        <Modal 
          visible={showVoiceModal} 
          onDismiss={() => setShowVoiceModal(false)}
          contentContainerStyle={styles.voiceModal}
        >
          <Title>🎙️ Tell Your Product Story</Title>
          <Paragraph style={styles.voiceInstructions}>
            प्रोडक्ट की कहानी बताएं - यह कैसे बना, क्यों special है, आपका experience क्या है...
          </Paragraph>
          
          <View style={styles.voiceControls}>
            <IconButton
              icon={isRecording ? "stop" : "microphone"}
              size={60}
              iconColor={isRecording ? "#f44336" : "#e91e63"}
              onPress={isRecording ? stopVoiceRecording : () => Voice.start('hi-IN')}
              style={[styles.recordButton, isRecording && styles.recordingActive]}
            />
          </View>
          
          {isRecording && (
            <View style={styles.recordingIndicator}>
              <ActivityIndicator animating={true} color="#e91e63" />
              <Text style={styles.recordingText}>Listening...</Text>
            </View>
          )}
          
          {voiceText && (
            <View style={styles.transcriptionBox}>
              <Text style={styles.transcriptionLabel}>Your Story:</Text>
              <Text style={styles.transcriptionText}>{voiceText}</Text>
            </View>
          )}
          
          <View style={styles.voiceModalButtons}>
            <Button 
              mode="outlined" 
              onPress={() => setShowVoiceModal(false)}
              style={styles.modalButton}
            >
              Cancel
            </Button>
            <Button 
              mode="contained" 
              onPress={generateStoryFromVoice}
              disabled={!voiceText || generatingStory}
              loading={generatingStory}
              style={styles.modalButton}
            >
              Generate Story
            </Button>
          </View>
        </Modal>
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
    minHeight: 100,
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
  descriptionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  voiceButton: {
    margin: 0,
    marginRight: 8,
  },
  storyPreview: {
    backgroundColor: '#f0f8ff',
    padding: 12,
    borderRadius: 8,
    marginTop: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#e91e63',
  },
  storyLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#666',
    marginBottom: 4,
  },
  storyText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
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
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  platformButton: {
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    width: '48%',
    marginBottom: 12,
  },
  platformText: {
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 4,
    marginBottom: 8,
  },
  platformPostButton: {
    marginTop: 4,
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
  voiceModal: {
    backgroundColor: 'white',
    margin: 20,
    padding: 20,
    borderRadius: 16,
    elevation: 8,
  },
  voiceInstructions: {
    textAlign: 'center',
    color: '#666',
    marginBottom: 20,
    lineHeight: 22,
  },
  voiceControls: {
    alignItems: 'center',
    marginVertical: 20,
  },
  recordButton: {
    backgroundColor: '#fce4ec',
    borderRadius: 50,
  },
  recordingActive: {
    backgroundColor: '#ffebee',
    elevation: 8,
  },
  recordingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 16,
  },
  recordingText: {
    marginLeft: 8,
    fontSize: 16,
    color: '#e91e63',
    fontWeight: 'bold',
  },
  transcriptionBox: {
    backgroundColor: '#f5f5f5',
    padding: 16,
    borderRadius: 12,
    marginVertical: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  transcriptionLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#666',
    marginBottom: 8,
  },
  transcriptionText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  voiceModalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  modalButton: {
    flex: 1,
    marginHorizontal: 8,
  },
  snackbar: {
    backgroundColor: '#333',
  },
});

export default DigitalDukaanScreen;
