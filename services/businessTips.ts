import * as Speech from 'expo-speech';

interface BusinessTip {
  id: number;
  titleHindi: string;
  titleEnglish: string;
  contentHindi: string;
  contentEnglish: string;
  category: 'finance' | 'marketing' | 'management' | 'growth' | 'savings';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedTime: string; // e.g., "2 minutes"
  tags: string[];
}

export class BusinessTipsService {
  private tips: BusinessTip[] = [
    {
      id: 1,
      titleHindi: "खर्चों को ट्रैक करना क्यों जरूरी है",
      titleEnglish: "Why Track Your Expenses",
      contentHindi: "हर दिन अपने खर्चों को लिखना व्यापार की सफलता के लिए जरूरी है। जब आप जानते हैं कि पैसा कहाँ जा रहा है, तब आप बेहतर फैसले ले सकते हैं। महीने के अंत में खर्च का विश्लेषण करें और देखें कि कहाँ बचत हो सकती है। याद रखें, हर छोटी बचत बड़ा मुनाफा बन सकती है।",
      contentEnglish: "Tracking daily expenses is crucial for business success. When you know where your money goes, you can make better decisions. Analyze expenses monthly and find areas to save. Remember, small savings lead to big profits.",
      category: 'finance',
      difficulty: 'beginner',
      estimatedTime: '2 minutes',
      tags: ['expense tracking', 'budgeting', 'financial planning']
    },
    {
      id: 2,
      titleHindi: "कैश फ्लो मैनेजमेंट की मूल बातें",
      titleEnglish: "Cash Flow Management Basics",
      contentHindi: "कैश फ्लो यानी पैसे का आना-जाना आपके व्यापार की जान है। हमेशा 3-6 महीने का खर्च हाथ में रखें। ग्राहकों से पेमेंट जल्दी लें और सप्लायर्स को पेमेंट 30-45 दिन बाद दें। नकदी की कमी से बचने के लिए अपना कैश फ्लो फॉरकास्ट बनाएं।",
      contentEnglish: "Cash flow is the lifeblood of your business. Always keep 3-6 months of expenses as cash reserve. Collect payments quickly from customers and pay suppliers in 30-45 days. Create cash flow forecasts to avoid shortages.",
      category: 'finance',
      difficulty: 'intermediate',
      estimatedTime: '2 minutes',
      tags: ['cash flow', 'working capital', 'payment terms']
    },
    {
      id: 3,
      titleHindi: "ऑनलाइन मार्केटिंग के फायदे",
      titleEnglish: "Benefits of Online Marketing",
      contentHindi: "आज के समय में ऑनलाइन मार्केटिंग जरूरी है। सोशल मीडिया पर अपने प्रोडक्ट्स की फोटो शेयर करें। WhatsApp Business का इस्तेमाल करके ग्राहकों से जुड़ें। गूगल माय बिजनेस पर अपनी दुकान को लिस्ट करें। यह सब फ्री है और नए ग्राहक लाता है।",
      contentEnglish: "Online marketing is essential today. Share product photos on social media. Use WhatsApp Business to connect with customers. List your shop on Google My Business. These are free and bring new customers.",
      category: 'marketing',
      difficulty: 'beginner',
      estimatedTime: '2 minutes',
      tags: ['digital marketing', 'social media', 'customer acquisition']
    },
    {
      id: 4,
      titleHindi: "इन्वेंटरी मैनेजमेंट की रणनीति",
      titleEnglish: "Inventory Management Strategy",
      contentHindi: "सामान का स्टॉक न कम रखें, न ज्यादा। ABC एनालिसिस करें - A कैटेगरी के प्रोडक्ट्स सबसे जरूरी हैं। फास्ट मूविंग आइटम्स का स्टॉक हमेशा रखें। स्लो मूविंग स्टॉक को डिस्काउंट पर बेचें। रेगुलर स्टॉक चेक करते रहें।",
      contentEnglish: "Keep inventory balanced - not too low, not too high. Do ABC analysis - A category products are most important. Always stock fast-moving items. Sell slow-moving stock at discount. Regular stock checks are essential.",
      category: 'management',
      difficulty: 'intermediate',
      estimatedTime: '2 minutes',
      tags: ['inventory', 'stock management', 'product planning']
    },
    {
      id: 5,
      titleHindi: "ग्राहक संतुष्टि बढ़ाने के तरीके",
      titleEnglish: "Ways to Increase Customer Satisfaction",
      contentHindi: "खुश ग्राहक आपका सबसे अच्छा मार्केटर है। हमेशा मुस्कराकर बात करें। ग्राहकों की शिकायतें तुरंत सुलझाएं। क्वालिटी प्रोडक्ट बेचें, चाहे कम मार्जिन हो। रेगुलर ग्राहकों को छूट दें। त्योहारों में विशेष ऑफर दें।",
      contentEnglish: "Happy customers are your best marketers. Always smile while talking. Resolve complaints immediately. Sell quality products even with less margin. Give discounts to regular customers. Offer festival specials.",
      category: 'management',
      difficulty: 'beginner',
      estimatedTime: '2 minutes',
      tags: ['customer service', 'retention', 'satisfaction']
    },
    {
      id: 6,
      titleHindi: "टैक्स सेविंग के स्मार्ट तरीके",
      titleEnglish: "Smart Tax Saving Methods",
      contentHindi: "व्यापार में मिलने वाली सभी छूट का फायदा उठाएं। GST रिटर्न समय पर भरें। व्यापार के सभी बिल्स संभाल कर रखें। बिजनेस लोन की EMI टैक्स में छूट दिलाती है। CA से सलाह लें। छोटे व्यापारी भी कंपोजिशन स्कीम का फायदा उठा सकते हैं।",
      contentEnglish: "Utilize all business deductions. File GST returns on time. Keep all business bills safely. Business loan EMI gives tax benefits. Consult a CA. Small traders can benefit from composition scheme.",
      category: 'finance',
      difficulty: 'intermediate',
      estimatedTime: '2 minutes',
      tags: ['tax planning', 'GST', 'deductions']
    },
    {
      id: 7,
      titleHindi: "प्रॉफिट मार्जिन कैसे बढ़ाएं",
      titleEnglish: "How to Increase Profit Margin",
      contentHindi: "प्राइसिंग स्ट्रैटेजी पर ध्यान दें। कॉम्पिटिटर्स की कीमतें देखें लेकिन अंधे रूप से कॉपी न करें। वैल्यू एडेड सर्विस दें। बल्क परचेसिंग से कॉस्ट कम करें। वेस्टेज कम करें। हाई मार्जिन प्रोडक्ट्स को प्रमोट करें।",
      contentEnglish: "Focus on pricing strategy. Check competitor prices but don't copy blindly. Provide value-added services. Reduce costs through bulk purchasing. Minimize wastage. Promote high-margin products.",
      category: 'finance',
      difficulty: 'advanced',
      estimatedTime: '2 minutes',
      tags: ['pricing', 'margin', 'profitability']
    },
    {
      id: 8,
      titleHindi: "डिजिटल पेमेंट के फायदे",
      titleEnglish: "Benefits of Digital Payments",
      contentHindi: "UPI, कार्ड पेमेंट एक्सेप्ट करें। कैश हैंडलिंग कम होगी। पेमेंट ट्रैकिंग आसान है। बैंक स्टेटमेंट से रिपोर्ट बना सकते हैं। गवर्नमेंट स्कीम्स का फायदा मिलता है। MDR रेट्स कम हो गए हैं। ग्राहकों को भी सुविधा होती है।",
      contentEnglish: "Accept UPI and card payments. Less cash handling required. Easy payment tracking. Can generate reports from bank statements. Government scheme benefits available. MDR rates have reduced. Customer convenience increases.",
      category: 'finance',
      difficulty: 'beginner',
      estimatedTime: '2 minutes',
      tags: ['digital payments', 'UPI', 'cashless']
    },
    {
      id: 9,
      titleHindi: "व्यापार बढ़ाने की रणनीति",
      titleEnglish: "Business Growth Strategy",
      contentHindi: "नए प्रोडक्ट्स टेस्ट करें। मार्केट रिसर्च करें। कस्टमर फीडबैक लें। पार्टनरशिप के अवसर देखें। ऑनलाइन प्लेटफॉर्म पर भी बेचें। रेफरल प्रोग्राम शुरू करें। क्वालिटी पहले, फिर क्वांटिटी पर फोकस करें।",
      contentEnglish: "Test new products. Do market research. Take customer feedback. Look for partnership opportunities. Sell on online platforms too. Start referral programs. Focus on quality first, then quantity.",
      category: 'growth',
      difficulty: 'intermediate',
      estimatedTime: '2 minutes',
      tags: ['expansion', 'market research', 'product development']
    },
    {
      id: 10,
      titleHindi: "इमरजेंसी फंड की जरूरत",
      titleEnglish: "Need for Emergency Fund",
      contentHindi: "व्यापार में उतार-चढ़ाव होते रहते हैं। हमेशा 6 महीने का खर्च अलग से रखें। यह फंड सिर्फ इमरजेंसी में ही इस्तेमाल करें। FD या लिक्विड फंड में रखें। व्यापार के मुनाफे से हर महीने कुछ हिस्सा इसमें डालें।",
      contentEnglish: "Business has ups and downs. Always keep 6 months expenses separately. Use this fund only for emergencies. Keep in FD or liquid funds. Add a portion from monthly profits to this fund.",
      category: 'savings',
      difficulty: 'beginner',
      estimatedTime: '2 minutes',
      tags: ['emergency fund', 'risk management', 'savings']
    }
  ];

  private lastTipDate: string = '';
  private currentTipIndex: number = 0;

  /**
   * Get today's business tip
   */
  getTodaysTip(): BusinessTip {
    const today = new Date().toDateString();
    
    // If it's a new day, move to next tip
    if (this.lastTipDate !== today) {
      this.currentTipIndex = (this.currentTipIndex + 1) % this.tips.length;
      this.lastTipDate = today;
    }
    
    return this.tips[this.currentTipIndex];
  }

  /**
   * Get random tip from category
   */
  getRandomTipByCategory(category: BusinessTip['category']): BusinessTip {
    const categoryTips = this.tips.filter(tip => tip.category === category);
    const randomIndex = Math.floor(Math.random() * categoryTips.length);
    return categoryTips[randomIndex] || this.tips[0];
  }

  /**
   * Get tips by difficulty level
   */
  getTipsByDifficulty(difficulty: BusinessTip['difficulty']): BusinessTip[] {
    return this.tips.filter(tip => tip.difficulty === difficulty);
  }

  /**
   * Get all available categories
   */
  getCategories(): BusinessTip['category'][] {
    return ['finance', 'marketing', 'management', 'growth', 'savings'];
  }

  /**
   * Search tips by keyword
   */
  searchTips(keyword: string): BusinessTip[] {
    const lowerKeyword = keyword.toLowerCase();
    return this.tips.filter(tip => 
      tip.titleHindi.toLowerCase().includes(lowerKeyword) ||
      tip.titleEnglish.toLowerCase().includes(lowerKeyword) ||
      tip.contentHindi.toLowerCase().includes(lowerKeyword) ||
      tip.contentEnglish.toLowerCase().includes(lowerKeyword) ||
      tip.tags.some(tag => tag.toLowerCase().includes(lowerKeyword))
    );
  }

  /**
   * Speak tip content using text-to-speech
   */
  async speakTip(tip: BusinessTip, language: 'hindi' | 'english' = 'hindi'): Promise<void> {
    const content = language === 'hindi' ? 
      `${tip.titleHindi}। ${tip.contentHindi}` : 
      `${tip.titleEnglish}. ${tip.contentEnglish}`;
    
    return new Promise((resolve, reject) => {
      Speech.speak(content, {
        language: language === 'hindi' ? 'hi-IN' : 'en-US',
        pitch: 1.0,
        rate: 0.75, // Slightly slower for learning
        onDone: () => resolve(),
        onStopped: () => resolve(),
        onError: (error) => {
          console.error('TTS Error:', error);
          reject(error);
        },
      });
    });
  }

  /**
   * Stop current speech
   */
  stopSpeaking(): void {
    Speech.stop();
  }

  /**
   * Get tip statistics
   */
  getTipStats(): { 
    total: number; 
    byCategory: { [key: string]: number }; 
    byDifficulty: { [key: string]: number } 
  } {
    const byCategory: { [key: string]: number } = {};
    const byDifficulty: { [key: string]: number } = {};
    
    this.tips.forEach(tip => {
      byCategory[tip.category] = (byCategory[tip.category] || 0) + 1;
      byDifficulty[tip.difficulty] = (byDifficulty[tip.difficulty] || 0) + 1;
    });
    
    return {
      total: this.tips.length,
      byCategory,
      byDifficulty
    };
  }

  /**
   * Get formatted tip for display
   */
  formatTipForDisplay(tip: BusinessTip, language: 'hindi' | 'english' = 'hindi'): {
    title: string;
    content: string;
    meta: string;
  } {
    return {
      title: language === 'hindi' ? tip.titleHindi : tip.titleEnglish,
      content: language === 'hindi' ? tip.contentHindi : tip.contentEnglish,
      meta: `${tip.category.toUpperCase()} • ${tip.difficulty.toUpperCase()} • ${tip.estimatedTime}`
    };
  }

  /**
   * Get next few tips for preview
   */
  getUpcomingTips(count: number = 3): BusinessTip[] {
    const upcoming: BusinessTip[] = [];
    const startIndex = (this.currentTipIndex + 1) % this.tips.length;
    
    for (let i = 0; i < count; i++) {
      const index = (startIndex + i) % this.tips.length;
      upcoming.push(this.tips[index]);
    }
    
    return upcoming;
  }

  /**
   * Mark tip as read/completed
   */
  markTipAsRead(tipId: number): void {
    // In a real app, this would save to storage
  }
}

export default new BusinessTipsService();