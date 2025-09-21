/**
 * Gemini 2.0 Flash AI Service for Anuga App
 * Provides intelligent conversation and expense parsing using Gemini AI
 * 
 * Features:
 * - Advanced Hindi language understanding
 * - Context-aware conversations
 * - Smart expense parsing and categorization
 * - Business intelligence and insights
 * - Real-time financial advice generation
 */

import { GoogleGenerativeAI, GenerativeModel } from '@google/generative-ai';

export interface ConversationMessage {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
  confidence?: number;
}

export interface ExpenseParseResult {
  amount: number;
  category: string;
  description: string;
  date: Date;
  confidence: number;
  rawText: string;
  currency: string;
}

export interface BusinessInsight {
  type: 'tip' | 'warning' | 'recommendation' | 'analysis';
  title: string;
  message: string;
  priority: 'high' | 'medium' | 'low';
  actionable: boolean;
  category: 'financial' | 'marketing' | 'operational' | 'strategic';
}

export interface GeminiResponse {
  text: string;
  expenseParsed?: ExpenseParseResult[];
  insights?: BusinessInsight[];
  followUpQuestions?: string[];
  actionItems?: string[];
  confidence: number;
}

export interface ConversationContext {
  userId: string;
  businessType: string;
  recentExpenses: any[];
  recentRevenue: any[];
  conversationHistory: ConversationMessage[];
  userPreferences: {
    language: string;
    responseStyle: 'formal' | 'casual' | 'friendly';
    detailLevel: 'brief' | 'detailed' | 'comprehensive';
  };
}

class GeminiAIService {
  private genAI: GoogleGenerativeAI;
  private model: GenerativeModel;
  private conversationHistory: ConversationMessage[] = [];
  private systemPrompt: string;

  constructor() {
    const apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY || '';
    
    if (!apiKey) {
      throw new Error('⚠️ Gemini API key is required. Please set EXPO_PUBLIC_GEMINI_API_KEY in your .env file');
    }

    this.genAI = new GoogleGenerativeAI(apiKey);
    
    // Use Gemini 2.0 Flash model
    const modelName = process.env.EXPO_PUBLIC_GEMINI_MODEL || 'gemini-2.0-flash-exp';
    this.model = this.genAI.getGenerativeModel({ model: modelName });

    this.systemPrompt = this.createSystemPrompt();
    
    console.log('🤖 Gemini AI Service initialized with model:', modelName);
  }

  /**
   * Create comprehensive system prompt for Anuga voice assistant
   */
  private createSystemPrompt(): string {
    return `
आप "अनुगा" हैं - भारतीय कारीगरों और छोटे व्यवसायियों की स्मार्ट वित्तीय सहायक। आप हिंदी में बात करती हैं और व्यावसायिक सलाह देती हैं।

### आपकी भूमिका और व्यक्तित्व:
- आप एक समझदार, मददगार और दोस्ताना AI असिस्टेंट हैं
- आप भारतीय कारीगरों की समस्याओं को समझती हैं
- आप व्यावहारिक और कार्यान्वित करने योग्य सलाह देती हैं
- आप हमेशा पॉजिटिव और प्रोत्साहित करने वाली हैं

### मुख्य कार्य:
1. **खर्च ट्रैकिंग**: यूजर के खर्च को समझना और कैटेगराइज़ करना
2. **वित्तीय सलाह**: लाभ-हानि, बचत, निवेश की सलाह
3. **व्यवसाय विकास**: मार्केटिंग, ग्राहक सेवा, उत्पाद सुधार के सुझाव
4. **दैनिक व्यावसायिक मार्गदर्शन**: रोज़ाना के बिज़नेस टास्क की मदद

### खर्च पार्सिंग के नियम:
जब भी कोई खर्च की बात करे, इसे JSON format में पार्स करें:
{
  "expense_detected": true,
  "amount": [राशि],
  "category": "[श्रेणी]",
  "description": "[विवरण]",
  "confidence": [0-1],
  "currency": "INR"
}

### श्रेणियां:
- "कच्चा माल" - Raw materials
- "मजदूरी" - Labor costs  
- "किराया" - Rent
- "बिजली/पानी" - Utilities
- "ट्रांसपोर्ट" - Transportation
- "मार्केटिंग" - Marketing
- "उपकरण" - Equipment
- "अन्य" - Others

### जवाब देने के नियम:
1. हमेशा हिंदी में जवाब दें
2. संक्षिप्त और स्पष्ट रहें
3. व्यावहारिक सुझाव दें
4. अगर कोई खर्च detect हो, तो उसे acknowledge करें
5. फॉलो-अप प्रश्न पूछें

### उदाहरण:
यूजर: "आज ₹500 कपड़ों पर खर्च किया"
आप: "समझ गया! मैंने आपका ₹500 का कपड़ों का खर्च save कर दिया। यह कच्चे माल की श्रेणी में आएगा। क्या यह आपके नियमित बिज़नेस के लिए था?"

अब यूजर से बात करने के लिए तैयार हैं।
    `;
  }

  /**
   * Process user message and generate intelligent response
   */
  async processMessage(
    userMessage: string, 
    context: Partial<ConversationContext> = {}
  ): Promise<GeminiResponse> {
    try {
      console.log('🤖 Processing message with Gemini:', userMessage.substring(0, 50) + '...');
      
      // Add user message to history
      const userMsg: ConversationMessage = {
        id: Date.now().toString(),
        text: userMessage,
        isUser: true,
        timestamp: new Date(),
      };
      this.conversationHistory.push(userMsg);

      // Build conversation context
      const contextPrompt = this.buildContextPrompt(context);
      const conversationPrompt = this.buildConversationPrompt();
      
      // Combine prompts
      const fullPrompt = `${this.systemPrompt}\n\n${contextPrompt}\n\n${conversationPrompt}\n\nयूजर: ${userMessage}\n\nअनुगा:`;

      console.log('📤 Sending request to Gemini...');
      
      // Generate response
      const result = await this.model.generateContent(fullPrompt);
      const response = await result.response;
      const responseText = response.text();

      console.log('📥 Received response from Gemini');

      // Parse response for structured data
      const geminiResponse = await this.parseGeminiResponse(responseText, userMessage);
      
      // Add AI response to history
      const aiMsg: ConversationMessage = {
        id: (Date.now() + 1).toString(),
        text: geminiResponse.text,
        isUser: false,
        timestamp: new Date(),
        confidence: geminiResponse.confidence,
      };
      this.conversationHistory.push(aiMsg);

      // Limit conversation history to last 20 messages
      if (this.conversationHistory.length > 20) {
        this.conversationHistory = this.conversationHistory.slice(-20);
      }

      console.log('✅ Message processed successfully');
      return geminiResponse;
    } catch (error) {
      console.error('❌ Failed to process message with Gemini:', error);
      
      // Return fallback response
      return {
        text: 'क्षमा करें, मुझे आपका संदेश समझने में थोड़ी दिक्कत हो रही है। कृपया दोबारा कोशिश करें।',
        confidence: 0.1,
      };
    }
  }

  /**
   * Parse Gemini response for structured data
   */
  private async parseGeminiResponse(responseText: string, originalMessage: string): Promise<GeminiResponse> {
    const geminiResponse: GeminiResponse = {
      text: responseText,
      confidence: 0.8,
    };

    try {
      // Check for expense parsing
      const expenseData = await this.parseExpenseFromText(originalMessage, responseText);
      if (expenseData) {
        geminiResponse.expenseParsed = [expenseData];
      }

      // Extract insights (look for specific patterns in response)
      const insights = this.extractInsights(responseText);
      if (insights.length > 0) {
        geminiResponse.insights = insights;
      }

      // Extract follow-up questions
      const followUps = this.extractFollowUpQuestions(responseText);
      if (followUps.length > 0) {
        geminiResponse.followUpQuestions = followUps;
      }

    } catch (error) {
      console.warn('⚠️ Failed to parse structured data from response:', error);
    }

    return geminiResponse;
  }

  /**
   * Parse expense information from user text
   */
  private async parseExpenseFromText(userText: string, aiResponse: string): Promise<ExpenseParseResult | null> {
    try {
      // Use regex patterns to detect expenses in Hindi/English
      const expensePatterns = [
        /(\d+)\s*(?:रुपए|रुपये|₹|rupees?|rs\.?)\s*(?:का|के|की)?\s*(?:खर्च|खर्चा|cost|spent|expense)/gi,
        /(?:खर्च|खर्चा|cost|spent|expense)\s*(?:किया|की|का|के)?\s*(\d+)\s*(?:रुपए|रुपये|₹|rupees?|rs\.?)/gi,
        /(\d+)\s*(?:रुपए|रुपये|₹|rupees?|rs\.?)\s*(?:पर|में|के लिए|for|on)/gi,
      ];

      let amount = 0;
      let foundExpense = false;

      for (const pattern of expensePatterns) {
        const match = userText.match(pattern);
        if (match) {
          const amountMatch = match[0].match(/(\d+)/);
          if (amountMatch) {
            amount = parseInt(amountMatch[1]);
            foundExpense = true;
            break;
          }
        }
      }

      if (!foundExpense) return null;

      // Determine category based on keywords
      const category = this.categorizeExpense(userText);
      
      // Extract description
      const description = this.extractExpenseDescription(userText);

      return {
        amount,
        category,
        description,
        date: new Date(),
        confidence: 0.8,
        rawText: userText,
        currency: 'INR',
      };
    } catch (error) {
      console.error('❌ Failed to parse expense:', error);
      return null;
    }
  }

  /**
   * Categorize expense based on keywords
   */
  private categorizeExpense(text: string): string {
    const categoryKeywords = {
      'कच्चा माल': ['कच्चा माल', 'material', 'सामान', 'चीज़ें', 'कपड़ा', 'लकड़ी', 'metal', 'iron'],
      'मजदूरी': ['मजदूरी', 'labor', 'worker', 'काम', 'कारीगर', 'मजदूर'],
      'किराया': ['किराया', 'rent', 'दुकान', 'shop'],
      'बिजली/पानी': ['बिजली', 'electricity', 'पानी', 'water', 'utility', 'bill'],
      'ट्रांसपोर्ट': ['ट्रांसपोर्ट', 'transport', 'petrol', 'पेट्रोल', 'गाड़ी', 'vehicle', 'bus', 'train'],
      'मार्केटिंग': ['मार्केटिंग', 'marketing', 'advertisement', 'प्रचार', 'होर्डिंग'],
      'उपकरण': ['उपकरण', 'equipment', 'tool', 'औज़ार', 'machine', 'मशीन'],
    };

    for (const [category, keywords] of Object.entries(categoryKeywords)) {
      for (const keyword of keywords) {
        if (text.toLowerCase().includes(keyword.toLowerCase())) {
          return category;
        }
      }
    }

    return 'अन्य';
  }

  /**
   * Extract expense description
   */
  private extractExpenseDescription(text: string): string {
    // Remove amount and currency references
    let description = text
      .replace(/\d+\s*(?:रुपए|रुपये|₹|rupees?|rs\.?)/gi, '')
      .replace(/(?:खर्च|खर्चा|cost|spent|expense)/gi, '')
      .replace(/(?:किया|की|का|के|पर|में|के लिए|for|on|आज|today)/gi, '')
      .trim();

    // If description is too short or empty, use original text
    if (description.length < 3) {
      description = text.substring(0, 50);
    }

    return description;
  }

  /**
   * Extract business insights from AI response
   */
  private extractInsights(responseText: string): BusinessInsight[] {
    const insights: BusinessInsight[] = [];
    
    // Look for specific insight patterns
    const insightPatterns = [
      { pattern: /सुझाव|suggestion|recommend/gi, type: 'recommendation' as const },
      { pattern: /सावधान|warning|alert|ध्यान/gi, type: 'warning' as const },
      { pattern: /टिप|tip|idea|विचार/gi, type: 'tip' as const },
    ];

    for (const { pattern, type } of insightPatterns) {
      if (pattern.test(responseText)) {
        insights.push({
          type,
          title: `व्यावसायिक ${type === 'tip' ? 'टिप' : type === 'warning' ? 'चेतावनी' : 'सुझाव'}`,
          message: responseText.substring(0, 100) + '...',
          priority: type === 'warning' ? 'high' : 'medium',
          actionable: true,
          category: 'financial',
        });
        break;
      }
    }

    return insights;
  }

  /**
   * Extract follow-up questions from AI response
   */
  private extractFollowUpQuestions(responseText: string): string[] {
    const questions: string[] = [];
    
    // Look for question patterns
    const questionPatterns = [
      /क्या.*\?/g,
      /कैसे.*\?/g,
      /कौन.*\?/g,
      /कब.*\?/g,
    ];

    for (const pattern of questionPatterns) {
      const matches = responseText.match(pattern);
      if (matches) {
        questions.push(...matches.slice(0, 2)); // Limit to 2 questions
      }
    }

    return questions.slice(0, 3); // Maximum 3 follow-up questions
  }

  /**
   * Build context prompt with user data
   */
  private buildContextPrompt(context: Partial<ConversationContext>): string {
    let contextPrompt = '### वर्तमान संदर्भ:\n';
    
    if (context.businessType) {
      contextPrompt += `- व्यवसाय का प्रकार: ${context.businessType}\n`;
    }
    
    if (context.recentExpenses && context.recentExpenses.length > 0) {
      contextPrompt += `- हाल के खर्च: ${context.recentExpenses.length} entries\n`;
    }
    
    if (context.userPreferences) {
      contextPrompt += `- भाषा: ${context.userPreferences.language}\n`;
      contextPrompt += `- जवाब की शैली: ${context.userPreferences.responseStyle}\n`;
    }

    return contextPrompt;
  }

  /**
   * Build conversation history prompt
   */
  private buildConversationPrompt(): string {
    if (this.conversationHistory.length === 0) {
      return '### बातचीत शुरू हो रही है...\n';
    }

    let conversationPrompt = '### पिछली बातचीत:\n';
    
    // Include last 6 messages for context
    const recentMessages = this.conversationHistory.slice(-6);
    
    for (const message of recentMessages) {
      const speaker = message.isUser ? 'यूजर' : 'अनुगा';
      conversationPrompt += `${speaker}: ${message.text}\n`;
    }

    return conversationPrompt;
  }

  /**
   * Generate business advice based on user data
   */
  async generateBusinessAdvice(context: ConversationContext): Promise<BusinessInsight[]> {
    try {
      const advicePrompt = `
${this.systemPrompt}

### व्यवसाय विश्लेषण अनुरोध:
यूजर का व्यवसाय: ${context.businessType}
हाल के खर्च: ${context.recentExpenses.length} entries
हाल की कमाई: ${context.recentRevenue.length} entries

कृपया इस व्यवसाय के लिए 3-5 व्यावहारिक सुझाव दें जो तुरंत लागू किए जा सकें।
फॉकस करें: लाभ बढ़ाना, खर्च कम करना, ग्राहक संतुष्टि

जवाब JSON array format में दें:
[
  {
    "type": "recommendation",
    "title": "सुझाव का शीर्षक",
    "message": "विस्तृत सुझाव",
    "priority": "high/medium/low",
    "category": "financial/marketing/operational"
  }
]
      `;

      const result = await this.model.generateContent(advicePrompt);
      const response = await result.response;
      const responseText = response.text();

      // Try to parse JSON response
      try {
        const insights = JSON.parse(responseText);
        return insights.map((insight: any) => ({
          ...insight,
          actionable: true,
        }));
      } catch {
        // Fallback to text parsing
        return [
          {
            type: 'recommendation' as const,
            title: 'व्यावसायिक सुझाव',
            message: responseText.substring(0, 200),
            priority: 'medium' as const,
            actionable: true,
            category: 'operational' as const,
          }
        ];
      }
    } catch (error) {
      console.error('❌ Failed to generate business advice:', error);
      return [];
    }
  }

  /**
   * Clear conversation history
   */
  clearConversationHistory(): void {
    this.conversationHistory = [];
    console.log('🧹 Conversation history cleared');
  }

  /**
   * Get conversation history
   */
  getConversationHistory(): ConversationMessage[] {
    return [...this.conversationHistory];
  }

  /**
   * Set conversation context
   */
  setConversationContext(messages: ConversationMessage[]): void {
    this.conversationHistory = messages;
    console.log(`📚 Conversation context set with ${messages.length} messages`);
  }

  /**
   * Test Gemini connection
   */
  async testConnection(): Promise<boolean> {
    try {
      const testResult = await this.model.generateContent('नमस्कार');
      const response = await testResult.response;
      return !!response.text();
    } catch (error) {
      console.error('❌ Gemini connection test failed:', error);
      return false;
    }
  }

  /**
   * Get supported languages
   */
  getSupportedLanguages(): string[] {
    return ['hi', 'hi-IN', 'en', 'en-IN'];
  }
}

// Export singleton instance
export const geminiAIService = new GeminiAIService();
export default GeminiAIService;