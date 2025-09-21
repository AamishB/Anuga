import React, { useState, useEffect, useCallback } from 'react';
import { 
  View, 
  StyleSheet, 
  ScrollView, 
  TextInput, 
  PermissionsAndroid, 
  Platform,
  Dimensions,
  TouchableOpacity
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

// Mock Firebase Context
const mockFirebaseContext = {
  user: { uid: 'demo-user-123' }
};

// Mock Firebase Service
const mockAddProduct = async (product: any): Promise<void> => {
  console.log('Mock: Adding product to Firebase:', product);
  await new Promise(resolve => setTimeout(resolve, 1000));
  return Promise.resolve();
};

// Mock Voice Service
const mockVoice = {
  start: async (locale: string) => {
    console.log(`Mock: Starting voice recognition with locale ${locale}`);
    return Promise.resolve();
  },
  stop: async () => {
    console.log('Mock: Stopping voice recognition');
    return Promise.resolve();
  },
  destroy: async () => {
    console.log('Mock: Destroying voice recognition');
    return Promise.resolve();
  },
  removeAllListeners: () => {
    console.log('Mock: Removing all voice listeners');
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
  hindiText: string;
  style: string;
}

interface PlatformStatus {
  amazon: 'idle' | 'posting' | 'posted' | 'error';
  flipkart: 'idle' | 'posting' | 'posted' | 'error';
  etsy: 'idle' | 'posting' | 'posted' | 'error';
  instagram: 'idle' | 'posting' | 'posted' | 'error';
}

const { width } = Dimensions.get('window');

// Language dictionary
const translations: Record<string, Record<string, string>> = {
  en: {
    greeting: 'Digital Dukaan! 🏬',
    dashboardTitle: 'Your Financial Shop',
    totalExpenses: 'Total Expenses',
    totalProductsValue: 'Product Value',
    expenseItems: 'Expense Items',
    totalProducts: 'Total Products',
    recentActivity: 'Recent Activity',
    addProduct: 'Add New Product',
    productName: 'Product Name *',
    price: 'Price (₹) *',
    category: 'Category',
    weight: 'Weight (kg) - Optional',
    productDescription: 'Product Description',
    voiceStoryInstructions: 'Tell your product story - how it was made, why it is special, what is your experience...',
    generateStory: 'Generate Story',
    generatedStory: '🎬 Generated Story:',
    readFullStory: 'Read Full Story',
    saveProduct: 'Save Product',
    platformIntegration: 'Platform Integration',
    platformSubtitle: 'Post your products to all platforms instantly',
    post: 'Post',
    posting: 'Posting...',
    posted: 'Posted ✓',
    retry: 'Retry',
    proSellingTips: '💡 Pro Selling Tips',
    tip1: '• Use voice stories to create emotional connections with customers',
    tip2: '• Try different AI description styles for different platforms',
    tip3: '• Post simultaneously to maximize your product reach',
    tip4: '• Instagram stories work great with voice narratives',
    tip5: '• Monitor platform-specific performance metrics regularly',
    tip6: '• Keep product information consistent across all platforms',
    tellStory: '🎙️ Tell Your Product Story',
    listening: 'Listening...',
    yourStory: 'Your Story:',
    cancel: 'Cancel',
    fullStory: '🎬 Full Story',
    close: 'Close',
    aiTools: 'AI Tools',
    aiToolsSubtitle: 'Instantly generate AI product names and marketing copy.',
    productNameIdeas: 'Product Name Ideas',
    generateNames: 'Generate Names',
    marketingCopy: 'Marketing Copy',
    generatedMarketingCopy: 'Generated Marketing Copy',
    chooseStyle: 'Choose Style',
    aiGenerate: 'AI Generate',
    regenerateAll: '🔄 Regenerate All',
    completeDetails: 'Complete product details required for ',
    productNamePriceRequired: 'Product name and price are required',
    loginRequired: 'Please login first',
    validPriceRequired: 'Please enter a valid price',
    productSaved: 'Product saved successfully!',
    errorSavingProduct: 'Error saving product - please try again',
    voiceStartError: 'Could not start voice recording',
    voiceError: 'Voice recording error occurred',
    recordStoryFirst: 'Please record your story first',
    storyGenerationError: 'Error generating story',
    descriptionRequired: 'Please enter product name first',
    descriptionGenerationError: 'Error generating descriptions',
    nameGenerationError: 'Failed to generate product names.',
    marketingCopyError: 'Failed to generate marketing copy.',
    marketingDetailsRequired: 'Product details are required for marketing copy.',
    amazonPostingFailed: 'Amazon posting failed - please retry',
    flipkartPostingFailed: 'Flipkart posting failed - please retry',
    etsyPostingFailed: 'Etsy posting failed - please retry',
    instagramPostingFailed: 'Instagram posting failed - please retry',
    successAmazon: 'Successfully posted to Amazon!',
    successFlipkart: 'Successfully posted to Flipkart!',
    successEtsy: 'Successfully posted to Etsy!',
    successInstagram: 'Successfully posted to Instagram!',
    storyGenerated: 'Story generated successfully!',
    catchy: 'Catchy & Fun',
    professional: 'Professional',
    emotional: 'Emotional Story',
    technical: 'Technical Details',
    styleSelected: ' style selected!',
    noDescriptionProvided: 'No description provided',
    electronics: 'Electronics',
    clothing: 'Clothing',
    'home & garden': 'Home & Garden',
    books: 'Books',
    sports: 'Sports',
    beauty: 'Beauty',
    toys: 'Toys',
    food: 'Food',
    jewelry: 'Jewelry',
    other: 'Other'
  },
  hi: {
    greeting: 'डिजिटल दुकान! 🏬',
    dashboardTitle: 'आपका वित्तीय दुकान',
    totalExpenses: 'कुल खर्च',
    totalProductsValue: 'उत्पाद मूल्य',
    expenseItems: 'खर्च आइटम',
    totalProducts: 'कुल उत्पाद',
    recentActivity: 'हाल के खर्च',
    addProduct: 'नया उत्पाद जोड़ें',
    productName: 'उत्पाद का नाम *',
    price: 'कीमत (₹) *',
    category: 'श्रेणी',
    weight: 'वजन (किग्रा) - वैकल्पिक',
    productDescription: 'उत्पाद विवरण',
    voiceStoryInstructions: 'प्रोडक्ट की कहानी बताएं - यह कैसे बना, क्यों special है, आपका experience क्या है...',
    generateStory: 'कहानी बनाएं',
    generatedStory: '🎬 AI से बनी कहानी:',
    readFullStory: 'पूरी कहानी पढ़ें',
    saveProduct: 'उत्पाद सेव करें',
    platformIntegration: 'प्लेटफ़ॉर्म इंटीग्रेशन',
    platformSubtitle: 'अपने उत्पादों को सभी प्लेटफ़ॉर्म पर तुरंत पोस्ट करें',
    post: 'पोस्ट करें',
    posting: 'पोस्ट हो रहा...',
    posted: 'पोस्ट हो गया ✓',
    retry: 'पुनः प्रयास करें',
    proSellingTips: '💡 प्रो सेलिंग टिप्स',
    tip1: '• ग्राहकों के साथ भावनात्मक संबंध बनाने के लिए वॉइस स्टोरी का उपयोग करें',
    tip2: '• विभिन्न प्लेटफ़ॉर्म के लिए अलग-अलग AI विवरण शैलियों का प्रयास करें',
    tip3: '• अपने उत्पाद की पहुंच को अधिकतम करने के लिए एक साथ पोस्ट करें',
    tip4: '• इंस्टाग्राम स्टोरीज वॉइस नैरेटिव के साथ शानदार काम करती हैं',
    tip5: '• नियमित रूप से प्लेटफ़ॉर्म-विशिष्ट प्रदर्शन मेट्रिक्स की निगरानी करें',
    tip6: '• सभी प्लेटफ़ॉर्म पर उत्पाद की जानकारी को सुसंगत रखें',
    tellStory: '🎙️ अपनी उत्पाद कहानी बताएं',
    listening: 'सुन रहा है...',
    yourStory: 'आपकी कहानी:',
    cancel: 'रद्द करें',
    fullStory: '🎬 पूरी कहानी',
    close: 'बंद करें',
    aiTools: 'एआई टूल्स',
    aiToolsSubtitle: 'उत्पाद के नाम और मार्केटिंग कॉपी तुरंत बनाएं।',
    productNameIdeas: 'उत्पाद नाम विचार',
    generateNames: 'नाम बनाएं',
    marketingCopy: 'मार्केटिंग कॉपी',
    generatedMarketingCopy: 'जनरेट की गई मार्केटिंग कॉपी',
    chooseStyle: 'शैली चुनें',
    aiGenerate: 'एआई से बनाएं',
    regenerateAll: '🔄 सभी पुनः बनाएं',
    completeDetails: 'के लिए उत्पाद विवरण आवश्यक हैं',
    productNamePriceRequired: 'उत्पाद का नाम और कीमत आवश्यक हैं',
    loginRequired: 'कृपया पहले लॉगिन करें',
    validPriceRequired: 'कृपया एक वैध कीमत दर्ज करें',
    productSaved: 'उत्पाद सफलतापूर्वक सेव हो गया!',
    errorSavingProduct: 'उत्पाद सेव करने में त्रुटि - कृपया पुनः प्रयास करें',
    voiceStartError: 'वॉइस रिकॉर्डिंग शुरू नहीं कर सका',
    voiceError: 'वॉइस रिकॉर्डिंग में त्रुटि हुई',
    recordStoryFirst: 'कृपया पहले अपनी कहानी रिकॉर्ड करें',
    storyGenerationError: 'कहानी बनाने में त्रुटि',
    descriptionRequired: 'कृपया पहले उत्पाद का नाम दर्ज करें',
    descriptionGenerationError: 'विवरण बनाने में त्रुटि',
    nameGenerationError: 'उत्पाद के नाम बनाने में विफल रहा।',
    marketingCopyError: 'मार्केटिंग कॉपी बनाने में विफल रहा।',
    marketingDetailsRequired: 'मार्केटिंग कॉपी के लिए उत्पाद विवरण आवश्यक हैं।',
    amazonPostingFailed: 'अमेज़ॅन पर पोस्ट करना विफल रहा - कृपया पुनः प्रयास करें',
    flipkartPostingFailed: 'फ्लिपकार्ट पर पोस्ट करना विफल रहा - कृपया पुनः प्रयास करें',
    etsyPostingFailed: 'एत्सी पर पोस्ट करना विफल रहा - कृपया पुनः प्रयास करें',
    instagramPostingFailed: 'इंस्टाग्राम पर पोस्ट करना विफल रहा - कृपया पुनः प्रयास करें',
    successAmazon: 'अमेज़ॅन पर सफलतापूर्वक पोस्ट किया गया!',
    successFlipkart: 'फ्लिपकार्ट पर सफलतापूर्वक पोस्ट किया गया!',
    successEtsy: 'एत्सी पर पोस्ट करना विफल रहा - कृपया पुनः प्रयास करें',
    successInstagram: 'इंस्टाग्राम पर सफलतापूर्वक पोस्ट किया गया!',
    storyGenerated: 'कहानी सफलतापूर्वक बन गई!',
    catchy: 'आकर्षक और मजेदार',
    professional: 'पेशेवर',
    emotional: 'भावनात्मक कहानी',
    technical: 'तकनीकी विवरण',
    styleSelected: ' शैली चुनी गई!',
    noDescriptionProvided: 'कोई विवरण नहीं दिया गया',
    electronics: 'इलेक्ट्रॉनिक्स',
    clothing: 'कपड़े',
    'home & garden': 'घर और बगीचा',
    books: 'किताबें',
    sports: 'खेल',
    beauty: 'सौंदर्य',
    toys: 'खिलौने',
    food: 'खाना',
    jewelry: 'आभूषण',
    other: 'अन्य'
  },
};

const DigitalDukaanScreen: React.FC = () => {
  const [isEnglish, setIsEnglish] = useState(false);
  const t = (key: string) => isEnglish ? translations.en[key] : translations.hi[key];
  const user = mockFirebaseContext.user;
  
  const [product, setProduct] = useState<ProductForm>({
    name: '',
    price: '',
    description: '',
    category: 'Other',
    weight: '',
    story: undefined,
  });
  
  const [loading, setLoading] = useState(false);
  const [generatingDescription, setGeneratingDescription] = useState(false);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  
  const [descriptionOptions, setDescriptionOptions] = useState<DescriptionOption[]>([]);
  const [showDescriptionMenu, setShowDescriptionMenu] = useState(false);
  
  const [platformStatus, setPlatformStatus] = useState<PlatformStatus>({
    amazon: 'idle',
    flipkart: 'idle',
    etsy: 'idle',
    instagram: 'idle'
  });
  
  const [isRecording, setIsRecording] = useState(false);
  const [voiceText, setVoiceText] = useState('');
  const [showVoiceModal, setShowVoiceModal] = useState(false);
  const [generatingStory, setGeneratingStory] = useState(false);
  const [productStory, setProductStory] = useState('');
  const [showFullStoryModal, setShowFullStoryModal] = useState(false);
  
  const [mockAnalytics, setMockAnalytics] = useState({
    totalSales: '₹ 2160',
    totalProducts: 6,
    totalExpenses: '₹ 1190',
    expenseItems: 5,
    salesGrowth: '+12%',
  });
  const [mockRecentActivity, setMockRecentActivity] = useState([
    { id: '1', title: 'Product Sold: Coffee Mug', value: '₹ 450.00', date: '21/09/2025' },
    { id: '2', title: 'Product Listed: Handmade Shirt', value: '₹ 850.00', date: '20/09/2025' },
    { id: '3', title: 'Ad Campaign Expense', value: '₹ 500.00', date: '20/09/2025' },
    { id: '4', title: 'Product Sold: Leather Wallet', value: '₹ 900.00', date: '19/09/2025' },
  ]);
  const [generatedNames, setGeneratedNames] = useState<string[]>([]);
  const [generatingNames, setGeneratingNames] = useState(false);
  const [generatedMarketingCopy, setGeneratedMarketingCopy] = useState('');
  const [generatingMarketingCopy, setGeneratingMarketingCopy] = useState(false);
  const [showMarketingModal, setShowMarketingModal] = useState(false);

  const categories = [
    'Electronics', 'Clothing', 'Home & Garden', 'Books', 'Sports', 
    'Beauty', 'Toys', 'Food', 'Jewelry', 'Other'
  ];

  const descriptionStyles = [
    { key: 'catchy', label: t('catchy'), icon: '🎯' },
    { key: 'professional', label: t('professional'), icon: '💼' },
    { key: 'emotional', label: t('emotional'), icon: '❤️' },
    { key: 'technical', label: t('technical'), icon: '🔧' }
  ];

  const socialPlatforms = [
    { key: 'facebook', label: 'Facebook', icon: 'facebook', color: '#4267B2' },
    { key: 'twitter', label: 'Twitter', icon: 'twitter', color: '#1DA1F2' },
    { key: 'linkedin', label: 'LinkedIn', icon: 'linkedin', color: '#0A66C2' },
  ];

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
      console.error('Speech recognition error:', e.error);
      setIsRecording(false);
      showSnackbar(t('voiceError'));
    };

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

  const generateProductDescriptions = async () => {
    if (!product.name.trim()) {
      showSnackbar(t('descriptionRequired'));
      return;
    }

    setGeneratingDescription(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      const descriptions: DescriptionOption[] = [
        {
          id: 'catchy',
          text: `Catchy product description for ${product.name}.`,
          hindiText: `उत्पाद का आकर्षक विवरण ${product.name} के लिए।`,
          style: t('catchy')
        },
        {
          id: 'professional',
          text: `Professional product description for ${product.name}.`,
          hindiText: `पेशेवर उत्पाद विवरण ${product.name} के लिए।`,
          style: t('professional')
        },
        {
          id: 'emotional',
          text: `Emotional product description for ${product.name}.`,
          hindiText: `भावनात्मक उत्पाद विवरण ${product.name} के लिए।`,
          style: t('emotional')
        },
        {
          id: 'technical',
          text: `Technical product description for ${product.name}.`,
          hindiText: `तकनीकी उत्पाद विवरण ${product.name} के लिए।`,
          style: t('technical')
        },
      ];

      setDescriptionOptions(descriptions);
      if (descriptions.length > 0) {
        setProduct(prev => ({ ...prev, description: isEnglish ? descriptions[0].text : descriptions[0].hindiText }));
      }
      
      showSnackbar(t('descriptionGenerationError'));
      
    } catch (error) {
      console.error('Description generation error:', error);
      showSnackbar(t('descriptionGenerationError'));
    } finally {
      setGeneratingDescription(false);
    }
  };

  const selectDescription = useCallback((option: DescriptionOption) => {
    setProduct(prev => ({ ...prev, description: isEnglish ? option.text : option.hindiText }));
    setShowDescriptionMenu(false);
    showSnackbar(`${option.style} ${t('styleSelected')}`);
  }, [showSnackbar, isEnglish]);

  const startVoiceRecording = async () => {
    try {
      if (Platform.OS === 'android') {
        console.log('Mock: Requesting microphone permission');
      }

      setShowVoiceModal(true);
      setVoiceText('');
      
      await mockVoice.start('en-US');
      
      setTimeout(() => {
        if (mockVoice.onSpeechResults) {
          mockVoice.onSpeechResults({ 
            value: ['This is my amazing product that I created with love and care. It has excellent quality and provides great value to customers. I have put a lot of effort into making this product special and unique.'] 
          });
        }
        if (mockVoice.onSpeechEnd) {
          mockVoice.onSpeechEnd();
        }
      }, 3000);
      
    } catch (error) {
      console.error('Voice start error:', error);
      showSnackbar(t('voiceStartError'));
    }
  };

  const stopVoiceRecording = async () => {
    try {
      await mockVoice.stop();
      setIsRecording(false);
    } catch (error) {
      console.error('Voice stop error:', error);
    }
  };

  const generateStoryFromVoice = async () => {
    if (!voiceText.trim()) {
      showSnackbar(t('recordStoryFirst'));
      return;
    }

    setGeneratingStory(true);
    try {
      const enhancedStory = await enhanceUserStory(voiceText, product.name);
      setProductStory(enhancedStory);
      
      const summarizedDescription = enhancedStory.substring(0, 180) + '...';
      setProduct(prev => ({ 
        ...prev, 
        description: summarizedDescription
      }));
      
      setShowVoiceModal(false);
      showSnackbar(t('storyGenerated'));
      
    } catch (error) {
      console.error('Story generation error:', error);
      showSnackbar(t('storyGenerationError'));
    } finally {
      setGeneratingStory(false);
    }
  };

  const enhanceUserStory = async (userStory: string, productName: string): Promise<string> => {
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const storyTemplates = [
      `🌟 The Story of ${productName}:
${userStory}
This product represents more than just functionality - it embodies our commitment to quality and customer satisfaction.
\n\n🌟 ${productName} की कहानी:
${userStory}
यह उत्पाद सिर्फ कार्यक्षमता से कहीं अधिक है - यह गुणवत्ता और ग्राहकों की संतुष्टि के प्रति हमारी प्रतिबद्धता को दर्शाता है।`,
      
      `✨ Discover ${productName}:
${userStory}
Born from passion and perfected through dedication, this product tells a story of innovation and care.
\n\n✨ ${productName} की खोज करें:
${userStory}
जुनून से पैदा हुआ और समर्पण के माध्यम से परिपूर्ण, यह उत्पाद नवाचार और देखभाल की कहानी कहता है।`,
      
      `🎯 ${productName} - More than a product:
${userStory}
This represents our journey of creating something meaningful. With attention to detail and commitment to excellence, we've crafted an experience that brings value and joy to your life.
\n\n🎯 ${productName} - एक उत्पाद से बढ़कर:
${userStory}
यह कुछ सार्थक बनाने की हमारी यात्रा को दर्शाता है। विस्तार पर ध्यान और उत्कृष्टता के प्रति प्रतिबद्धता के साथ, हमने एक ऐसा अनुभव तैयार किया है जो आपके जीवन में मूल्य और खुशी लाता है।`
    ];
    
    return storyTemplates[Math.floor(Math.random() * storyTemplates.length)];
  };

  const generateProductNames = async () => {
    if (!product.description.trim()) {
      showSnackbar(t('descriptionRequired'));
      return;
    }

    setGeneratingNames(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      const mockNames = [
        isEnglish ? 'Zenith-Pro' : 'ज़ेन‍िथ-प्रो',
        isEnglish ? 'StellarWear' : 'स्टेलरवियर',
        isEnglish ? 'CraftedSoul' : 'क्राफ्टेडसोल',
        isEnglish ? 'UrbanBloom' : 'अर्बनब्लूम',
        isEnglish ? 'Artisan Essence' : 'आर्टिसन एसेंस',
      ];
      setGeneratedNames(mockNames);
      showSnackbar(t('generateNames'));
    } catch (error) {
      console.error('Name generation error:', error);
      showSnackbar(t('nameGenerationError'));
    } finally {
      setGeneratingNames(false);
    }
  };

  const generateMarketingCopy = async (platform: string) => {
    if (!product.name.trim() || !product.description.trim()) {
      showSnackbar(t('marketingDetailsRequired'));
      return;
    }

    setGeneratingMarketingCopy(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      let copy = '';
      if (platform === 'facebook') {
        copy = isEnglish ? `✨ New Arrival! ✨ Check out our latest product, "${product.name}"! Crafted with passion and designed to make your life better. Buy now! #newproduct #handmade #smallbusiness` : `✨ नया आगमन! ✨ हमारे नवीनतम उत्पाद, "${product.name}" को देखें! जुनून के साथ तैयार किया गया और आपके जीवन को बेहतर बनाने के लिए डिज़ाइन किया गया। अभी खरीदें! #newproduct #handmade #smallbusiness`;
      } else if (platform === 'twitter') {
        copy = isEnglish ? `Introducing the new ${product.name}! A perfect blend of quality and style. Get yours today! #innovation #quality #shoplocal` : `पेश है नया ${product.name}! गुणवत्ता और शैली का एक आदर्श मिश्रण। आज ही अपना पाएं! #innovation #quality #shoplocal`;
      } else if (platform === 'linkedin') {
        copy = isEnglish ? `We are excited to announce the launch of our new product, ${product.name}. This is a testament to our commitment to innovation and excellence. Find out more at the link in bio. #productlaunch #entrepreneurship #businesstools` : `हम अपने नए उत्पाद, ${product.name} के लॉन्च की घोषणा करते हुए उत्साहित हैं। यह नवाचार और उत्कृष्टता के प्रति हमारी प्रतिबद्धता का प्रमाण है। बायो में दिए गए लिंक पर और जानें। #productlaunch #entrepreneurship #businesstools`;
      }
      setGeneratedMarketingCopy(copy);
      setShowMarketingModal(true);
    } catch (error) {
      console.error('Marketing copy generation error:', error);
      showSnackbar(t('marketingCopyError'));
    } finally {
      setGeneratingMarketingCopy(false);
    }
  };

  const postToAmazon = async () => {
    if (!product.name.trim() || !product.price.trim() || !product.description.trim()) {
      showSnackbar(t('completeDetails') + 'Amazon');
      return;
    }
    setPlatformStatus(prev => ({ ...prev, amazon: 'posting' }));
    try {
      await new Promise(resolve => setTimeout(resolve, 2500));
      if (Math.random() > 0.9) throw new Error('Network timeout');
      setPlatformStatus(prev => ({ ...prev, amazon: 'posted' }));
      showSnackbar(t('successAmazon'));
    } catch (error) {
      console.error('Amazon posting error:', error);
      setPlatformStatus(prev => ({ ...prev, amazon: 'error' }));
      showSnackbar(t('amazonPostingFailed'));
    }
  };

  const postToFlipkart = async () => {
    if (!product.name.trim() || !product.price.trim() || !product.description.trim()) {
      showSnackbar(t('completeDetails') + 'Flipkart');
      return;
    }
    setPlatformStatus(prev => ({ ...prev, flipkart: 'posting' }));
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      setPlatformStatus(prev => ({ ...prev, flipkart: 'posted' }));
      showSnackbar(t('successFlipkart'));
    } catch (error) {
      console.error('Flipkart posting error:', error);
      setPlatformStatus(prev => ({ ...prev, flipkart: 'error' }));
      showSnackbar(t('flipkartPostingFailed'));
    }
  };

  const postToEtsy = async () => {
    if (!product.name.trim() || !product.price.trim() || !product.description.trim()) {
      showSnackbar(t('completeDetails') + 'Etsy');
      return;
    }
    setPlatformStatus(prev => ({ ...prev, etsy: 'posting' }));
    try {
      await new Promise(resolve => setTimeout(resolve, 1800));
      setPlatformStatus(prev => ({ ...prev, etsy: 'posted' }));
      showSnackbar(t('successEtsy'));
    } catch (error) {
      console.error('Etsy posting error:', error);
      setPlatformStatus(prev => ({ ...prev, etsy: 'error' }));
      showSnackbar(t('etsyPostingFailed'));
    }
  };

  const postToInstagram = async () => {
    if (!productStory.trim() && !product.description.trim()) {
      showSnackbar(t('instagramPostingFailed'));
      return;
    }
    setPlatformStatus(prev => ({ ...prev, instagram: 'posting' }));
    try {
      await new Promise(resolve => setTimeout(resolve, 2200));
      setPlatformStatus(prev => ({ ...prev, instagram: 'posted' }));
      showSnackbar(t('successInstagram'));
    } catch (error) {
      console.error('Instagram posting error:', error);
      setPlatformStatus(prev => ({ ...prev, instagram: 'error' }));
      showSnackbar(t('instagramPostingFailed'));
    }
  };

  const getPlatformButtonText = (status: string) => {
    switch (status) {
      case 'posting': return t('posting');
      case 'posted': return t('posted');
      case 'error': return t('retry');
      default: return t('post');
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
      showSnackbar(t('productNamePriceRequired'));
      return;
    }
    if (!user?.uid) {
      showSnackbar(t('loginRequired'));
      return;
    }
    const price = parseFloat(product.price);
    if (isNaN(price) || price <= 0) {
      showSnackbar(t('validPriceRequired'));
      return;
    }

    setLoading(true);
    try {
      await mockAddProduct({
        userId: user.uid,
        name: product.name.trim(),
        price: price,
        description: product.description.trim() || t('noDescriptionProvided'),
        category: product.category,
        quantity: 1,
        isActive: true,
        story: productStory.trim() || undefined,
        createdAt: new Date().toISOString()
      });

      showSnackbar(t('productSaved'));
      setProduct({
        name: '', price: '', description: '', category: 'Other', weight: '', story: undefined
      });
      setProductStory('');
      setDescriptionOptions([]);
      setPlatformStatus({
        amazon: 'idle', flipkart: 'idle', etsy: 'idle', instagram: 'idle'
      });
    } catch (error) {
      console.error('Error saving product:', error);
      showSnackbar(t('errorSavingProduct'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerGreeting}>{t('greeting')}</Text>
          <Text style={styles.headerTitle}>{t('dashboardTitle')}</Text>
        </View>
        <TouchableOpacity style={styles.languageToggle} onPress={() => setIsEnglish(!isEnglish)}>
          <Text style={styles.languageText}>{isEnglish ? 'हिंदी' : 'English'}</Text>
        </TouchableOpacity>
      </View>

      {/* Analytics Dashboard Cards */}
      <View style={styles.analyticsGrid}>
        <Surface style={styles.analyticsCard} elevation={2}>
          <View style={styles.analyticsIconContainer}>
            <IconButton icon="cash" size={24} iconColor="#FF8C00" />
            <Text style={styles.analyticsLabel}>{t('totalExpenses')}</Text>
          </View>
          <Text style={styles.analyticsValue}>{mockAnalytics.totalExpenses}</Text>
          <Text style={styles.analyticsGrowth}>{mockAnalytics.salesGrowth}</Text>
        </Surface>
        <Surface style={styles.analyticsCard} elevation={2}>
          <View style={styles.analyticsIconContainer}>
            <IconButton icon="cube-outline" size={24} iconColor="#FF8C00" />
            <Text style={styles.analyticsLabel}>{t('totalProductsValue')}</Text>
          </View>
          <Text style={styles.analyticsValue}>{mockAnalytics.totalSales}</Text>
        </Surface>
        <Surface style={styles.analyticsCard} elevation={2}>
          <View style={styles.analyticsIconContainer}>
            <IconButton icon="receipt" size={24} iconColor="#FF8C00" />
            <Text style={styles.analyticsLabel}>{t('expenseItems')}</Text>
          </View>
          <Text style={styles.analyticsValue}>{mockAnalytics.expenseItems}</Text>
        </Surface>
        <Surface style={styles.analyticsCard} elevation={2}>
          <View style={styles.analyticsIconContainer}>
            <IconButton icon="package-variant-closed" size={24} iconColor="#FF8C00" />
            <Text style={styles.analyticsLabel}>{t('totalProducts')}</Text>
          </View>
          <Text style={styles.analyticsValue}>{mockAnalytics.totalProducts}</Text>
        </Surface>
      </View>

      {/* Recent Activity Card */}
      <Card style={styles.recentActivityCard}>
        <Card.Content>
          <View style={styles.recentActivityHeader}>
            <IconButton icon="format-list-bulleted" size={20} iconColor="#333" />
            <Title style={styles.sectionTitle}>{t('recentActivity')}</Title>
          </View>
          <Divider style={styles.divider} />
          {mockRecentActivity.map(item => (
            <View key={item.id} style={styles.activityItem}>
              <View>
                <Text style={styles.activityTitle}>{item.title}</Text>
                <Text style={styles.activitySubtitle}>{item.date}</Text>
              </View>
              <Text style={styles.activityValue}>{item.value}</Text>
            </View>
          ))}
        </Card.Content>
      </Card>

      {/* AI Features */}
      <Card style={styles.formCard}>
        <Card.Content>
          <Title style={styles.sectionTitle}>{t('aiTools')}</Title>
          <Paragraph style={styles.subtitle}>{t('aiToolsSubtitle')}</Paragraph>

          {/* AI Product Naming */}
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>{t('productNameIdeas')}</Text>
            <View style={styles.aiButtonRow}>
              <Button
                mode="outlined"
                onPress={generateProductNames}
                loading={generatingNames}
                disabled={!product.description.trim() || generatingNames}
                icon="text-box-plus-outline"
                style={styles.generateButton}
              >
                {t('generateNames')}
              </Button>
            </View>
            <View style={styles.chipContainer}>
              {generatedNames.map((name, index) => (
                <Chip key={index} style={styles.optionChip} onPress={() => handleInputChange('name', name)}>
                  {name}
                </Chip>
              ))}
            </View>
          </View>
          
          {/* AI Marketing Copy */}
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>{t('marketingCopy')}</Text>
            <View style={styles.socialGrid}>
              {socialPlatforms.map(platform => (
                <TouchableOpacity
                  key={platform.key}
                  onPress={() => generateMarketingCopy(platform.key)}
                  style={styles.socialButton}
                  disabled={!product.name.trim() || generatingMarketingCopy}
                >
                  <IconButton icon={platform.icon} size={40} iconColor={platform.color} />
                  <Text style={styles.socialText}>{platform.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </Card.Content>
      </Card>

      {/* Product Entry Form (moved to bottom) */}
      <Card style={styles.formCard}>
        <Card.Content>
          <Title style={styles.sectionTitle}>{t('addProduct')}</Title>
          
          {/* Product Name */}
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>{t('productName')}</Text>
            <TextInput
              style={styles.textInput}
              value={product.name}
              onChangeText={(text) => handleInputChange('name', text)}
              placeholder={isEnglish ? "e.g., Smartphone, T-Shirt, Book..." : "उदा. स्मार्टफोन, टी-शर्ट, किताब..."}
              placeholderTextColor="#999"
              maxLength={100}
            />
          </View>

          {/* Price */}
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>{t('price')}</Text>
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
            <Text style={styles.inputLabel}>{t('category')}</Text>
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
                    {isEnglish ? category : translations.hi[category.toLowerCase()] || category}
                  </Chip>
                ))}
              </View>
            </ScrollView>
          </View>

          {/* Weight (optional field) */}
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>{t('weight')}</Text>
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
              <Text style={styles.inputLabel}>{t('productDescription')}</Text>
              <View style={styles.descriptionButtons}>
                <IconButton
                  icon="microphone"
                  size={24}
                  iconColor="#FF8C00"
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
                      {descriptionOptions.length > 0 ? t('chooseStyle') : t('aiGenerate')}
                    </Button>
                  }
                >
                  {descriptionOptions.map((option) => (
                    <Menu.Item
                      key={option.id}
                      onPress={() => selectDescription(option)}
                      title={`${option.style} - ${isEnglish ? option.text.substring(0, 30) : option.hindiText.substring(0, 30)}...`}
                    />
                  ))}
                  <Divider />
                  <Menu.Item
                    onPress={() => {
                      setShowDescriptionMenu(false);
                      generateProductDescriptions();
                    }}
                    title={t('regenerateAll')}
                  />
                </Menu>
              </View>
            </View>
            <TextInput
              style={[styles.textInput, styles.multilineInput]}
              value={product.description}
              onChangeText={(text) => handleInputChange('description', text)}
              placeholder={isEnglish ? "Detailed product description..." : "विस्तृत उत्पाद विवरण..."}
              multiline
              numberOfLines={4}
              placeholderTextColor="#999"
              maxLength={500}
            />
            
            {productStory && (
              <View style={styles.storyPreview}>
                <Text style={styles.storyHeader}>{t('generatedStory')}</Text>
                <Text style={styles.storyText} numberOfLines={3}>{productStory}</Text>
                <Button
                  mode="text"
                  onPress={() => setShowFullStoryModal(true)}
                  style={styles.expandButton}
                  contentStyle={styles.expandButtonContent}
                >
                  <Text style={styles.expandText}>{t('readFullStory')}</Text>
                </Button>
              </View>
            )}
          </View>

          <Button
            mode="contained"
            onPress={saveProduct}
            loading={loading}
            disabled={loading || !product.name.trim() || !product.price.trim()}
            style={styles.saveButton}
            icon="content-save"
          >
            {t('saveProduct')}
          </Button>
        </Card.Content>
      </Card>

      <Card style={styles.formCard}>
        <Card.Content>
          <Title style={styles.sectionTitle}>{t('platformIntegration')}</Title>
          <Paragraph style={styles.subtitle}>{t('platformSubtitle')}</Paragraph>

          <View style={styles.platformGrid}>
            <Surface style={styles.platformButton} elevation={2}>
              <IconButton icon="shopping" size={40} iconColor="#FF8C00" />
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
              <IconButton icon="cart" size={40} iconColor="#047BD1" />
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
              <IconButton icon="heart" size={40} iconColor="#D5641C" />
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
              <IconButton icon="instagram" size={40} iconColor="#E4405F" />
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

      <Card style={styles.formCard}>
        <Card.Content>
          <Title style={styles.sectionTitle}>{t('proSellingTips')}</Title>
          <View style={styles.tipsList}>
            <Text style={styles.tipItem}>{t('tip1')}</Text>
            <Text style={styles.tipItem}>{t('tip2')}</Text>
            <Text style={styles.tipItem}>{t('tip3')}</Text>
            <Text style={styles.tipItem}>{t('tip4')}</Text>
            <Text style={styles.tipItem}>{t('tip5')}</Text>
            <Text style={styles.tipItem}>{t('tip6')}</Text>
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
          <Title style={styles.modalTitle}>{t('tellStory')}</Title>
          <Paragraph style={styles.voiceInstructions}>{t('voiceStoryInstructions')}</Paragraph>
          <View style={styles.voiceControls}>
            <IconButton
              icon={isRecording ? "stop" : "microphone"}
              size={60}
              iconColor={isRecording ? "#f44336" : "#FF8C00"}
              onPress={isRecording ? stopVoiceRecording : startVoiceRecording}
              style={[styles.recordButton, isRecording && styles.recordingActive]}
            />
          </View>
          {isRecording && (
            <View style={styles.recordingIndicator}>
              <ActivityIndicator animating={true} color="#FF8C00" size="small" />
              <Text style={styles.recordingText}>{t('listening')}</Text>
            </View>
          )}
          {voiceText && (
            <View style={styles.transcriptionBox}>
              <Text style={styles.transcriptionLabel}>{t('yourStory')}</Text>
              <Text style={styles.transcriptionText}>{voiceText}</Text>
            </View>
          )}
          <View style={styles.voiceModalButtons}>
            <Button mode="outlined" onPress={() => setShowVoiceModal(false)} style={styles.modalButton}>
              {t('cancel')}
            </Button>
            <Button mode="contained" onPress={generateStoryFromVoice} disabled={!voiceText || generatingStory} loading={generatingStory} style={styles.modalButton}>
              {t('generateStory')}
            </Button>
          </View>
        </Modal>
      </Portal>

      {/* Full Story Modal */}
      <Portal>
        <Modal 
          visible={showFullStoryModal} 
          onDismiss={() => setShowFullStoryModal(false)}
          contentContainerStyle={styles.fullStoryModal}
        >
          <Title style={styles.modalTitle}>{t('fullStory')}</Title>
          <ScrollView style={styles.fullStoryContent}>
            <Text style={styles.fullStoryText}>{productStory}</Text>
          </ScrollView>
          <Button mode="contained" onPress={() => setShowFullStoryModal(false)} style={styles.closeButton}>
            {t('close')}
          </Button>
        </Modal>
      </Portal>

      {/* Marketing Copy Modal */}
      <Portal>
        <Modal visible={showMarketingModal} onDismiss={() => setShowMarketingModal(false)} contentContainerStyle={styles.marketingModal}>
          <Title style={styles.modalTitle}>{t('generatedMarketingCopy')}</Title>
          <ScrollView style={styles.marketingContent}>
            <Text style={styles.marketingText}>{generatedMarketingCopy}</Text>
          </ScrollView>
          <Button mode="contained" onPress={() => setShowMarketingModal(false)} style={styles.closeButton}>
            {t('close')}
          </Button>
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
    backgroundColor: '#F7EFE4',
  },
  header: {
    backgroundColor: '#FF8C00',
    padding: 24,
    paddingTop: 50,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    elevation: 8,
  },
  languageToggle: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  languageText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  headerGreeting: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  headerTitle: {
    color: '#fff',
    fontSize: 14,
  },
  analyticsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    padding: 16,
    paddingTop: 8,
  },
  analyticsCard: {
    width: '48%',
    padding: 16,
    marginBottom: 16,
    borderRadius: 12,
    backgroundColor: '#F5F5F5',
  },
  analyticsIconContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  analyticsLabel: {
    fontSize: 14,
    color: '#555',
    marginLeft: 4,
  },
  analyticsValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  analyticsGrowth: {
    color: '#4CAF50',
    fontWeight: 'bold',
  },
  recentActivityCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    elevation: 2,
    backgroundColor: '#F5F5F5',
  },
  recentActivityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  activityItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  activityTitle: {
    fontSize: 16,
    color: '#333',
  },
  activitySubtitle: {
    fontSize: 12,
    color: '#777',
  },
  activityValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  formCard: {
    margin: 16,
    marginVertical: 8,
    elevation: 4,
    borderRadius: 12,
    backgroundColor: '#F5F5F5',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
    color: '#333',
  },
  subtitle: {
    color: '#666',
    marginBottom: 16,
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
    backgroundColor: '#F0F0F0',
    padding: 12,
    borderRadius: 8,
    marginTop: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#FF8C00',
  },
  storyHeader: {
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
  expandButton: {
    marginTop: 8,
    alignSelf: 'flex-end',
  },
  expandButtonContent: {
    height: 24,
  },
  expandText: {
    fontSize: 12,
    color: '#FF8C00',
  },
  saveButton: {
    marginTop: 20,
    paddingVertical: 8,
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
    backgroundColor: '#fff',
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
    backgroundColor: '#FCE4EC',
    borderRadius: 50,
  },
  recordingActive: {
    backgroundColor: '#FFF8E1',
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
    color: '#FF8C00',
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
  fullStoryModal: {
    backgroundColor: 'white',
    margin: 20,
    padding: 20,
    borderRadius: 16,
    elevation: 8,
    maxHeight: '80%',
  },
  fullStoryContent: {
    marginVertical: 16,
  },
  fullStoryText: {
    fontSize: 16,
    lineHeight: 24,
    color: '#333',
  },
  closeButton: {
    marginTop: 16,
  },
  snackbar: {
    backgroundColor: '#333',
  },
  aiButtonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  generateButton: {
    flex: 1,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  optionChip: {
    marginRight: 8,
    marginBottom: 8,
  },
  socialGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  socialButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
    borderRadius: 12,
    marginHorizontal: 4,
    backgroundColor: '#fff',
    elevation: 2,
  },
  socialText: {
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 4,
  },
  marketingModal: {
    backgroundColor: 'white',
    margin: 20,
    padding: 20,
    borderRadius: 16,
    elevation: 8,
  },
  marketingContent: {
    marginVertical: 16,
    maxHeight: '70%',
  },
  marketingText: {
    fontSize: 16,
    lineHeight: 24,
    color: '#333',
  },
  divider: {
    marginVertical: 8,
  },
});

export default DigitalDukaanScreen;