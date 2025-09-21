import React, { useState, useEffect, useCallback } from 'react';
import { 
  View, 
  StyleSheet, 
  ScrollView, 
  TextInput, 
  PermissionsAndroid, 
  Platform,
  Dimensions 
} from 'react-native';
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
import { collection, addDoc } from 'firebase/firestore';
import { firestore as db } from '../config/firebase';

// Mock Firebase Context
const mockFirebaseContext = {
  user: { uid: 'डेमो-उपयोगकर्ता-123' }
};

// Mock Firebase Service
const mockAddProduct = async (product: any): Promise<void> => {
  console.log('मॉक: Firebase में उत्पाद जोड़ना:', product);
  await new Promise(resolve => setTimeout(resolve, 1000));
  return Promise.resolve();
};

// Mock Dialogflow Service
const mockDialogflowService = {
  mockDetectIntent: async (query: string) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    return { fulfillmentText: `: ${query} के लिए उत्पन्न प्रतिक्रिया` };
  }
};

// Mock Voice Service
const mockVoice = {
  start: async (locale: string) => {
    console.log(`मॉक: ${locale} के साथ वॉयस रिकग्निशन शुरू करना`);
    return Promise.resolve();
  },
  stop: async () => {
    console.log('मॉक: वॉयस रिकग्निशन रोकना');
    return Promise.resolve();
  },
  destroy: async () => {
    console.log('मॉक: वॉयस रिकग्निशन नष्ट करना');
    return Promise.resolve();
  },
  removeAllListeners: () => {
    console.log('मॉक: सभी वॉयस लिस्नर्स को हटाना');
  },
  onSpeechStart: null as (() => void) | null,
  onSpeechEnd: null as (() => void) | null,
  onSpeechResults: null as ((e: any) => void) | null,
  onSpeechError: null as ((e: any) => void) | null,
};

// Interfaces
interface ProductForm {
  name: string;
  price: string;
  description: string;
  category: string;
  weight: string;
  story?: string;
}

interface DescriptionOption {
  id: string;
  text: string;
  style: string;
}

interface PlatformStatus {
  amazon: 'idle' | 'posting' | 'posted' | 'error';
  flipkart: 'idle' | 'posting' | 'posted' | 'error';
  etsy: 'idle' | 'posting' | 'posted' | 'error';
  instagram: 'idle' | 'posting' | 'posted' | 'error';
}

const { width } = Dimensions.get('window');

const DigitalDukaanScreen: React.FC = () => {
  // Use mock context
  const user = mockFirebaseContext.user;
  
  // Product form state
  const [product, setProduct] = useState<ProductForm>({
    name: '',
    price: '',
    description: '',
    category: 'अन्य',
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
    { key: 'catchy', label: 'आकर्षक और मजेदार', icon: '🎯' },
    { key: 'professional', label: 'पेशेवर', icon: '💼' },
    { key: 'emotional', label: 'भावनात्मक कहानी', icon: '❤️' },
    { key: 'technical', label: 'तकनीकी विवरण', icon: '🔧' }
  ];

  // Mock voice recording setup
  useEffect(() => {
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
      console.error('वॉयस रिकग्निशन त्रुटि:', e.error);
      setIsRecording(false);
      showSnackbar('वॉयस रिकॉर्डिंग में त्रुटि हुई');
    };

    // Assign mock handlers
    mockVoice.onSpeechStart = onSpeechStart;
    mockVoice.onSpeechEnd = onSpeechEnd;
    mockVoice.onSpeechResults = onSpeechResults;
    mockVoice.onSpeechError = onSpeechError;

    return () => {
      mockVoice.destroy().then(mockVoice.removeAllListeners);
    };
  }, []);

  const showSnackbar = useCallback((message: string) => {
    setSnackbarMessage(message);
    setSnackbarVisible(true);
  }, []);

  const handleInputChange = useCallback((field: keyof ProductForm, value: string) => {
    setProduct(prev => ({ ...prev, [field]: value }));
  }, []);

  // Enhanced AI description generation with multiple options
  const generateProductDescriptions = async () => {
    if (!product.name.trim()) {
      showSnackbar('पहले प्रोडक्ट का नाम दर्ज करें');
      return;
    }

    setGeneratingDescription(true);
    try {
      const descriptions: DescriptionOption[] = [];
      
      // Generate different styles of descriptions
      const mockDescriptions = {
        catchy: {
          mobile: '📱 क्रांतिकारी स्मार्टफोन जो आपकी जिंदगी बदल देगा! नवीनतम फीचर्स शामिल। ✨ | स्मार्टफोन जो आपकी जिंदगी बदल देगा!',
          shirt: '👔 स्टाइलिश शर्ट जो आपके आत्मविश्वास को बढ़ाएगी! प्रीमियम गुणवत्ता वाला कपड़ा। 💫 | स्टाइलिश शर्ट जो आपको आत्मविश्वासी बनाए!',
          book: '📚 ज्ञान से भरपूर किताब जो आपके उज्ज्वल भविष्य के लिए है! 🌟 | ज्ञान से भरपूर किताब जो आपका भविष्य संवारेगी!',
          default: `🎯 ${product.name} - प्रीमियम गुणवत्ता जो आपकी पहली पसंद बनेगी! ⭐️ | बेहतरीन क्वालिटी के साथ!`
        },
        professional: {
          mobile: 'पेशेवर उपयोगकर्ताओं के लिए उन्नत विशिष्टताओं, उत्कृष्ट निर्माण गुणवत्ता और व्यापक वारंटी समर्थन वाला प्रीमियम स्मार्टफोन।',
          shirt: 'प्रीमियम सामग्री से निर्मित उच्च गुणवत्ता वाली शर्ट, जो कार्यस्थल में उत्कृष्टता के लिए बेहतर आराम और पेशेवर रूप प्रदान करती है।',
          book: 'पेशेवर विकास और करियर उन्नति के लिए मूल्यवान अंतर्दृष्टि और व्यावहारिक ज्ञान प्रदान करने वाली व्यापक गाइड।',
          default: `गुणवत्ता-सचेत ग्राहकों के लिए विश्वसनीयता और बेहतर प्रदर्शन की पेशकश करने के लिए डिज़ाइन किया गया पेशेवर-ग्रेड ${product.name}।`
        },
        emotional: {
          mobile: 'अपने प्रियजनों से जुड़ने के लिए इस अद्भुत फोन का उपयोग करें। हर पल को कैद करें और अपने परिवार के साथ यादगार पल बनाएं।',
          shirt: 'यह शर्ट आपको खुशी और आत्मविश्वास देगी। हर बार जब आप इसे पहनेंगे तो अच्छा महसूस करें और स्थायी छाप छोड़ें।',
          book: 'यह किताब आपके जीवन की यात्रा को प्रेरित करेगी। नए सपने देखने और अपने लक्ष्यों को प्राप्त करने का साहस खोजें।',
          default: `${product.name} - आपकी खुशी का साथी। हर दिन को खास और अर्थपूर्ण बनाना।`
        },
        technical: {
          mobile: 'उन्नत प्रोसेसर आर्किटेक्चर, उच्च-रिज़ॉल्यूशन OLED डिस्प्ले, मल्टी-लेंस कैमरा सिस्टम, फास्ट चार्जिंग तकनीक, 5G कनेक्टिविटी समर्थन।',
          shirt: '100% प्रीमियम कॉटन फैब्रिक, प्री-श्रंक ट्रीटमेंट, कलरफास्ट डाई, मजबूत सिलाई, विभिन्न आकारों में उपलब्ध।',
          book: 'ISBN सत्यापित प्रकाशन, उच्च गुणवत्ता वाला पेपर स्टॉक, परफेक्ट बाइंडिंग, व्यापक इंडेक्स, विस्तृत बिब्लियोग्राफी, सहकर्मी-समीक्षित सामग्री।',
          default: `${product.name} - इष्टतम प्रदर्शन, स्थायित्व और उपयोगकर्ता संतोष के लिए डिज़ाइन की गई तकनीकी विशिष्टताएँ और इंजीनियरिंग विशेषताएँ।`
        }
      };

      // Generate descriptions for each style
      descriptionStyles.forEach((style) => {
        const lowerName = product.name.toLowerCase();
        const styleDescriptions = mockDescriptions[style.key as keyof typeof mockDescriptions];
        let description = styleDescriptions.default;

        // Check for keywords in product name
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
      
      showSnackbar('विभिन्न डिस्क्रिप्शन सफलतापूर्वक उत्पन्न किए गए!');
      
    } catch (error) {
      console.error('डिस्क्रिप्शन उत्पन्न करने में त्रुटि:', error);
      showSnackbar('डिस्क्रिप्शन उत्पन्न करने में समस्या');
    } finally {
      setGeneratingDescription(false);
    }
  };

  const selectDescription = useCallback((option: DescriptionOption) => {
    setProduct(prev => ({ ...prev, description: option.text }));
    setShowDescriptionMenu(false);
    showSnackbar(`${option.style} शैली चुनी गई!`);
  }, [showSnackbar]);

  // Voice recording functions with mock implementation
  const startVoiceRecording = async () => {
    try {
      // Mock permission handling for Android
      if (Platform.OS === 'android') {
        console.log('मॉक: माइक्रोफोन अनुमति का अनुरोध करना');
        // In real app, use: PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.RECORD_AUDIO)
      }

      setShowVoiceModal(true);
      setVoiceText('');
      
      // Mock voice recording start
      await mockVoice.start('en-US');
      
      // Simulate voice input after 3 seconds for demo
      setTimeout(() => {
        if (mockVoice.onSpeechResults) {
          mockVoice.onSpeechResults({ 
            value: ['यह मेरा अद्भुत उत्पाद है जिसे मैंने प्यार और देखभाल के साथ बनाया है। इसमें उत्कृष्ट गुणवत्ता है और यह ग्राहकों को महान मूल्य प्रदान करता है। मैंने इस उत्पाद को विशेष और अद्वितीय बनाने में बहुत प्रयास किया है।'] 
          });
        }
        if (mockVoice.onSpeechEnd) {
          mockVoice.onSpeechEnd();
        }
      }, 3000);
      
    } catch (error) {
      console.error('वॉयस शुरू करने में त्रुटि:', error);
      showSnackbar('वॉयस रिकॉर्डिंग शुरू नहीं हो सकी');
    }
  };

  const stopVoiceRecording = async () => {
    try {
      await mockVoice.stop();
      setIsRecording(false);
    } catch (error) {
      console.error('वॉयस रोकने में त्रुटि:', error);
    }
  };

  const generateStoryFromVoice = async () => {
    if (!voiceText.trim()) {
      showSnackbar('कृपया पहले अपनी कहानी रिकॉर्ड करें');
      return;
    }

    setGeneratingStory(true);
    try {
      const enhancedStory = await enhanceUserStory(voiceText, product.name);
      setProductStory(enhancedStory);
      
      // Update product description with story summary
      const summarizedDescription = enhancedStory.substring(0, 180) + '...';
      setProduct(prev => ({ 
        ...prev, 
        description: summarizedDescription
      }));
      
      setShowVoiceModal(false);
      showSnackbar('कहानी सफलतापूर्वक उत्पन्न की गई!');
      
    } catch (error) {
      console.error('कहानी उत्पन्न करने में त्रुटि:', error);
      showSnackbar('कहानी उत्पन्न करने में त्रुटि');
    } finally {
      setGeneratingStory(false);
    }
  };

  const enhanceUserStory = async (userStory: string, productName: string): Promise<string> => {
    // Simulate AI processing delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const storyTemplates = [
      `🌟 ${productName} की कहानी:

${userStory}

यह उत्पाद केवल कार्यक्षमता से अधिक का प्रतिनिधित्व करता है - यह गुणवत्ता और ग्राहक संतोष के प्रति हमारी प्रतिबद्धता को दर्शाता है। हर विवरण को सावधानीपूर्वक विचार किया गया है ताकि आपको एक असाधारण अनुभव प्रदान किया जा सके।`,
      
      `✨ ${productName} की खोज करें:

${userStory}

जुनून से उत्पन्न और समर्पण के माध्यम से परिपूर्ण, यह उत्पाद नवाचार और देखभाल की कहानी बताता है। इसे केवल आपकी आवश्यकताओं को पूरा करने के लिए नहीं, बल्कि हर दिन आपको प्रेरित और प्रसन्न करने के लिए डिज़ाइन किया गया है।`,
      
      `🎯 ${productName} - केवल एक उत्पाद से अधिक:

${userStory}

यह कुछ अर्थपूर्ण बनाने की हमारी यात्रा का प्रतिनिधित्व करता है। विस्तार पर ध्यान और उत्कृष्टता के प्रति प्रतिबद्धता के साथ, हमने एक ऐसा अनुभव तैयार किया है जो आपके जीवन में मूल्य और खुशी लाता है।`
    ];
    
    return storyTemplates[Math.floor(Math.random() * storyTemplates.length)];
  };

  // Platform posting functions with proper error handling
  const postToAmazon = async () => {
    if (!product.name.trim() || !product.price.trim() || !product.description.trim()) {
      showSnackbar('Amazon पर पोस्ट करने के लिए पूर्ण उत्पाद विवरण आवश्यक हैं');
      return;
    }

    setPlatformStatus(prev => ({ ...prev, amazon: 'posting' }));
    
    try {
      await new Promise(resolve => setTimeout(resolve, 2500));
      
      const amazonPayload = {
        title: product.name,
        price: parseFloat(product.price) || 0,
        description: product.description,
        category: product.category,
        sellerId: user?.uid,
        timestamp: new Date().toISOString()
      };

      console.log('Posting to Amazon Seller Central:', amazonPayload);
      
      // Simulate occasional failures for realism
      if (Math.random() > 0.9) {
        throw new Error('Network timeout');
      }
      
      setPlatformStatus(prev => ({ ...prev, amazon: 'posted' }));
      showSnackbar('Amazon पर सफलतापूर्वक पोस्ट किया गया!');
      
    } catch (error) {
      console.error('Amazon posting error:', error);
      setPlatformStatus(prev => ({ ...prev, amazon: 'error' }));
      showSnackbar('Amazon पर पोस्ट करने में विफल - कृपया पुनः प्रयास करें');
    }
  };

  const postToFlipkart = async () => {
    if (!product.name.trim() || !product.price.trim() || !product.description.trim()) {
      showSnackbar('Flipkart पर पोस्ट करने के लिए पूर्ण उत्पाद विवरण आवश्यक हैं');
      return;
    }

    setPlatformStatus(prev => ({ ...prev, flipkart: 'posting' }));
    
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const flipkartPayload = {
        productName: product.name,
        sellingPrice: parseFloat(product.price) || 0,
        productDescription: product.description,
        category: product.category,
        sellerId: user?.uid,
        listingDate: new Date().toISOString()
      };

      console.log('Posting to Flipkart Seller Hub:', flipkartPayload);
      
      setPlatformStatus(prev => ({ ...prev, flipkart: 'posted' }));
      showSnackbar('Flipkart पर सफलतापूर्वक पोस्ट किया गया!');
      
    } catch (error) {
      console.error('Flipkart posting error:', error);
      setPlatformStatus(prev => ({ ...prev, flipkart: 'error' }));
      showSnackbar('Flipkart पर पोस्ट करने में विफल - कृपया पुनः प्रयास करें');
    }
  };

  const postToEtsy = async () => {
    if (!product.name.trim() || !product.price.trim() || !product.description.trim()) {
      showSnackbar('Etsy पर पोस्ट करने के लिए पूर्ण उत्पाद विवरण आवश्यक हैं');
      return;
    }

    setPlatformStatus(prev => ({ ...prev, etsy: 'posting' }));
    
    try {
      await new Promise(resolve => setTimeout(resolve, 1800));
      
      const etsyPayload = {
        title: product.name,
        price: parseFloat(product.price) || 0,
        description: product.description,
        tags: [product.category.toLowerCase(), 'handmade', 'unique', 'quality'],
        shopId: user?.uid,
        createdAt: new Date().toISOString()
      };

      console.log('Posting to Etsy Shop:', etsyPayload);
      
      setPlatformStatus(prev => ({ ...prev, etsy: 'posted' }));
      showSnackbar('Etsy पर सफलतापूर्वक पोस्ट किया गया!');
      
    } catch (error) {
      console.error('Etsy posting error:', error);
      setPlatformStatus(prev => ({ ...prev, etsy: 'error' }));
      showSnackbar('Etsy पर पोस्ट करने में विफल - कृपया पुनः प्रयास करें');
    }
  };

  const postToInstagram = async () => {
    if (!productStory.trim() && !product.description.trim()) {
      showSnackbar('Instagram पर पोस्ट करने के लिए उत्पाद कहानी या विवरण आवश्यक है');
      return;
    }

    setPlatformStatus(prev => ({ ...prev, instagram: 'posting' }));
    
    try {
      await new Promise(resolve => setTimeout(resolve, 2200));
      
      const instagramPayload = {
        caption: productStory || product.description,
        hashtags: [
          `#${product.category.toLowerCase()}`,
          '#handmade',
          '#quality', 
          '#shopping',
          '#smallbusiness',
          '#entrepreneur'
        ],
        productName: product.name,
        userId: user?.uid,
        mediaType: 'story',
        publishedAt: new Date().toISOString()
      };

      console.log('Posting to Instagram Business:', instagramPayload);
      
      setPlatformStatus(prev => ({ ...prev, instagram: 'posted' }));
      showSnackbar('Instagram पर सफलतापूर्वक पोस्ट किया गया!');
      
    } catch (error) {
      console.error('Instagram posting error:', error);
      setPlatformStatus(prev => ({ ...prev, instagram: 'error' }));
      showSnackbar('Instagram पर पोस्ट करने में विफल - कृपया पुनः प्रयास करें');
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
    if (!product.name.trim() || !product.price.trim()) {
      showSnackbar('उत्पाद का नाम और मूल्य आवश्यक हैं');
      return;
    }

    if (!user?.uid) {
      showSnackbar('कृपया पहले लॉगिन करें');
      return;
    }

    const price = parseFloat(product.price);
    if (isNaN(price) || price <= 0) {
      showSnackbar('कृपया एक मान्य मूल्य दर्ज करें');
      return;
    }

    setLoading(true);
    try {
      // Save product to Firestore
      await addDoc(collection(db, 'products'), {
        userId: user.uid,
        name: product.name.trim(),
        price: price,
        description: product.description.trim() || 'कोई विवरण नहीं दिया गया',
        category: product.category,
        weight: product.weight.trim() || 'N/A',
        story: productStory.trim() || undefined,
        createdAt: new Date().toISOString(),
      });

      showSnackbar('उत्पाद सफलतापूर्वक सहेजा गया!');

      // Reset form
      setProduct({
        name: '',
        price: '',
        description: '',
        category: 'अन्य',
        weight: '',
        story: undefined,
      });
      setProductStory('');
      setDescriptionOptions([]);
      setPlatformStatus({
        amazon: 'idle',
        flipkart: 'idle',
        etsy: 'idle',
        instagram: 'idle',
      });
    } catch (error) {
      console.error('Error saving product:', error);
      showSnackbar('उत्पाद सहेजने में त्रुटि - कृपया पुनः प्रयास करें');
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
          <Title style={styles.sectionTitle}>Add New Product</Title>
          
          {/* Product Name */}
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Product Name *</Text>
            <TextInput
              style={styles.textInput}
              value={product.name}
              onChangeText={(text) => handleInputChange('name', text)}
              placeholder="e.g., Smartphone, T-Shirt, Book..."
              placeholderTextColor="#999"
              maxLength={100}
            />
          </View>

          {/* Price */}
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Price (₹) *</Text>
            <TextInput
              style={styles.textInput}
              value={product.price}
              onChangeText={(text) => handleInputChange('price', text.replace(/[^0-9.]/g, ''))}
              placeholder="1000"
              keyboardType="decimal-pad"
              placeholderTextColor="#999"
              maxLength={10}
            />
          </View>

          {/* Category */}
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Category</Text>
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

          {/* Weight (optional field, kept in UI but not saved to backend) */}
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Weight (kg) - Optional</Text>
            <TextInput
              style={styles.textInput}
              value={product.weight}
              onChangeText={(text) => handleInputChange('weight', text.replace(/[^0-9.]/g, ''))}
              placeholder="1.0"
              keyboardType="decimal-pad"
              placeholderTextColor="#999"
              maxLength={10}
            />
          </View>

          {/* Description with Voice Story */}
          <View style={styles.inputContainer}>
            <View style={styles.descriptionHeader}>
              <Text style={styles.inputLabel}>Product Description</Text>
              <View style={styles.descriptionButtons}>
                <IconButton
                  icon="microphone"
                  size={24}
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
                      disabled={!product.name.trim() || generatingDescription}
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
              placeholder="Detailed product description..."
              multiline
              numberOfLines={4}
              placeholderTextColor="#999"
              maxLength={500}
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
            disabled={loading || !product.name.trim() || !product.price.trim()}
            style={styles.saveButton}
            icon="content-save"
          >
            Save Product
          </Button>
        </Card.Content>
      </Card>

      {/* Multi-Platform Integration */}
      <Card style={styles.platformCard}>
        <Card.Content>
          <Title style={styles.sectionTitle}>Platform Integration</Title>
          <Paragraph style={styles.platformSubtitle}>
            Post your products to all platforms instantly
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
                disabled={!product.name.trim() || !product.price.trim()}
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
                disabled={!product.name.trim() || !product.price.trim()}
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
                disabled={!product.name.trim() || !product.price.trim()}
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
                disabled={!product.name.trim() && !productStory.trim()}
                buttonColor={getPlatformButtonColor(platformStatus.instagram)}
                style={styles.platformPostButton}
              >
                {getPlatformButtonText(platformStatus.instagram)}
              </Button>
            </Surface>
          </View>
        </Card.Content>
      </Card>

      {/* Pro Tips */}
      <Card style={styles.tipsCard}>
        <Card.Content>
          <Title style={styles.sectionTitle}>💡 प्रो सेलिंग टिप्स</Title>
          <View style={styles.tipsList}>
            <Text style={styles.tipItem}>• वॉयस कहानियों का उपयोग करके ग्राहकों के साथ भावनात्मक संबंध बनाएं</Text>
            <Text style={styles.tipItem}>• विभिन्न प्लेटफॉर्म के लिए अलग-अलग AI डिस्क्रिप्शन स्टाइल आज़माएं</Text>
            <Text style={styles.tipItem}>• अपने उत्पाद की पहुंच को अधिकतम करने के लिए एक साथ पोस्ट करें</Text>
            <Text style={styles.tipItem}>• वॉयस नैरेटिव्स के साथ इंस्टाग्राम कहानियां बेहतरीन काम करती हैं</Text>
            <Text style={styles.tipItem}>• प्लेटफॉर्म-विशिष्ट प्रदर्शन मेट्रिक्स को नियमित रूप से मॉनिटर करें</Text>
            <Text style={styles.tipItem}>• सभी प्लेटफॉर्म पर उत्पाद की जानकारी को सुसंगत रखें</Text>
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
          <Title style={styles.modalTitle}>🎙️ Tell Your Product Story</Title>
          <Paragraph style={styles.voiceInstructions}>
            प्रोडक्ट की कहानी बताएं - यह कैसे बना, क्यों special है, आपका experience क्या है...
          </Paragraph>
          
          <View style={styles.voiceControls}>
            <IconButton
              icon={isRecording ? "stop" : "microphone"}
              size={60}
              iconColor={isRecording ? "#f44336" : "#e91e63"}
              onPress={isRecording ? stopVoiceRecording : startVoiceRecording}
              style={[styles.recordButton, isRecording && styles.recordingActive]}
            />
          </View>
          
          {isRecording && (
            <View style={styles.recordingIndicator}>
              <ActivityIndicator animating={true} color="#e91e63" size="small" />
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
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
  modalTitle: {
    textAlign: 'center',
    marginBottom: 16,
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
