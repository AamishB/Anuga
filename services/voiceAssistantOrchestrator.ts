/**
 * Voice Assistant Orchestrator for Anuga App
 * Coordinates Google Cloud STT, Gemini AI, and Google Cloud TTS services
 * to provide a seamless voice assistant experience
 * 
 * Features:
 * - Complete voice interaction loop (STT → Gemini → TTS)
 * - Error handling and fallback mechanisms
 * - State management for voice assistant
 * - Real-time status updates
 * - Context-aware conversations
 */

// Import services with type-only imports to avoid compilation errors
import type { STTResult } from './googleCloudSTT';
import type { TTSRequest, TTSResult } from './googleCloudTTS';
import type { ConversationMessage, GeminiResponse, ConversationContext } from './geminiAI';

// Import Firebase services - using require to avoid compilation issues
// import { firebaseService } from './firebase';
import type { User } from '../types/firebase';

export interface VoiceAssistantState {
  isActive: boolean;
  isListening: boolean;
  isProcessing: boolean;
  isSpeaking: boolean;
  currentStatus: string;
  lastError: string | null;
  lastInteraction: Date | null;
}

export interface VoiceInteractionResult {
  success: boolean;
  userText: string;
  aiResponse: string;
  expensesParsed: number;
  processingTime: number;
  error?: string;
}

export interface VoiceAssistantConfig {
  autoListen: boolean;
  continuousMode: boolean;
  responseStyle: 'formal' | 'casual' | 'friendly';
  maxListeningTime: number; // in seconds
  enableContextMemory: boolean;
  enableExpenseTracking: boolean;
}

class VoiceAssistantOrchestrator {
  private state: VoiceAssistantState;
  private config: VoiceAssistantConfig;
  private conversationContext: Partial<ConversationContext>;
  private statusListeners: Array<(state: VoiceAssistantState) => void> = [];
  
  // Service instances (will be loaded dynamically)
  private sttService: any = null;
  private ttsService: any = null;
  private geminiService: any = null;

  constructor() {
    this.state = {
      isActive: false,
      isListening: false,
      isProcessing: false,
      isSpeaking: false,
      currentStatus: 'Inactive',
      lastError: null,
      lastInteraction: null,
    };

    this.config = {
      autoListen: false,
      continuousMode: false,
      responseStyle: 'friendly',
      maxListeningTime: 10,
      enableContextMemory: true,
      enableExpenseTracking: true,
    };

    this.conversationContext = {};

    console.log('🤖 Voice Assistant Orchestrator initialized');
  }

  /**
   * Initialize all AI services
   */
  async initialize(user?: User): Promise<boolean> {
    // Log after dynamic import
    setTimeout(() => {
      console.log('DEBUG: TTS service after import:', this.ttsService);
      console.log('DEBUG: STT service after import:', this.sttService);
      console.log('DEBUG: Gemini service after import:', this.geminiService);
    }, 100);
    try {
      console.log('🚀 Initializing Voice Assistant services...');
      
      this.updateStatus('Initializing...', false);

      // Dynamically import services to avoid compilation issues
      try {
        const { googleCloudSTTService } = await import('./googleCloudSTT');
        const { googleCloudTTSService } = await import('./googleCloudTTS');
        const { geminiAIService } = await import('./geminiAI');

        this.sttService = googleCloudSTTService;
        this.ttsService = googleCloudTTSService;
        this.geminiService = geminiAIService;
      } catch (error) {
        console.warn('⚠️ Failed to import AI services, using fallback methods');
        return false;
      }

      // Initialize STT service
      if (this.sttService) {
        const sttReady = await this.sttService.initialize();
        if (!sttReady) {
          console.warn('⚠️ STT service failed to initialize');
        }
      }

      // Test services connectivity
      const servicesStatus = await this.testServices();
      
      if (servicesStatus.gemini) {
        console.log('✅ Gemini AI service ready');
      }
      
      if (servicesStatus.tts) {
        console.log('✅ TTS service ready');
      }

      if (servicesStatus.stt) {
        console.log('✅ STT service ready');
      }

      // Setup conversation context
      if (user) {
        this.conversationContext = {
          userId: user.uid,
          businessType: user.businessType || 'General Business',
          userPreferences: {
            language: 'hi',
            responseStyle: this.config.responseStyle,
            detailLevel: 'detailed',
          },
          recentExpenses: [],
          recentRevenue: [],
          conversationHistory: [],
        };
      }

      this.updateStatus('Ready', false);
      console.log('✅ Voice Assistant initialized successfully');
      
      return true;
    } catch (error) {
      console.error('❌ Failed to initialize Voice Assistant:', error);
      this.updateStatus('Initialization Failed', true);
      return false;
    }
  }

  /**
   * Start a complete voice interaction
   */
  async startVoiceInteraction(): Promise<VoiceInteractionResult> {
    const startTime = Date.now();
    
    const result: VoiceInteractionResult = {
      success: false,
      userText: '',
      aiResponse: '',
      expensesParsed: 0,
      processingTime: 0,
    };

    try {
      console.log('🎤 Starting voice interaction...');
      
      if (this.state.isActive) {
        throw new Error('Voice interaction already in progress');
      }

      this.state.isActive = true;
      this.updateStatus('Listening...', false);

      // Step 1: Listen to user (STT)
      const userText = await this.listenToUser();
      if (!userText) {
        throw new Error('No speech detected');
      }

      result.userText = userText;
      console.log('👤 User said:', userText);

      this.updateStatus('Processing...', false);

      // Step 2: Process with Gemini AI
      const geminiResponse = await this.processWithGemini(userText);
      result.aiResponse = geminiResponse.text;

      // Handle expense parsing
      if (geminiResponse.expenseParsed && geminiResponse.expenseParsed.length > 0) {
        result.expensesParsed = await this.saveExpenses(geminiResponse.expenseParsed);
      }

  this.updateStatus('Speaking...', false);
  // Log before TTS step
  console.log('DEBUG: About to call speakResponse. TTS service:', this.ttsService);
  // Step 3: Respond with voice (TTS)
  await this.speakResponse(geminiResponse.text);

      result.success = true;
      result.processingTime = Date.now() - startTime;
      
      this.state.lastInteraction = new Date();
      this.updateStatus('Ready', false);

      console.log('✅ Voice interaction completed successfully');

    } catch (error) {
      console.error('❌ Voice interaction failed:', error);
      result.error = error instanceof Error ? error.message : 'Unknown error';
      this.updateStatus('Error', true);
    } finally {
      this.state.isActive = false;
      result.processingTime = Date.now() - startTime;
    }

    return result;
  }

  /**
   * Listen to user speech using STT
   */
  private async listenToUser(): Promise<string> {
    try {
      if (!this.sttService) {
        throw new Error('STT service not available');
      }

      this.state.isListening = true;
      console.log('👂 Starting speech recognition...');

      await this.sttService.startRecording();
      
      // Wait for user to finish speaking or timeout
      await new Promise(resolve => setTimeout(resolve, this.config.maxListeningTime * 1000));
      
      const result: STTResult = await this.sttService.stopRecording();
      
      this.state.isListening = false;

      if (!result || !result.transcript) {
        throw new Error('No speech recognized');
      }

      if (result.confidence < 0.3) {
        console.warn('⚠️ Low confidence in speech recognition:', result.confidence);
      }

      return result.transcript;
    } catch (error) {
      this.state.isListening = false;
      console.error('❌ Speech recognition failed:', error);
      throw error;
    }
  }

  /**
   * Process user text with Gemini AI
   */
  private async processWithGemini(userText: string): Promise<GeminiResponse> {
    try {
      if (!this.geminiService) {
        throw new Error('Gemini AI service not available');
      }

      this.state.isProcessing = true;
      console.log('🤖 Processing with Gemini AI...');

      const response = await this.geminiService.processMessage(
        userText, 
        this.conversationContext
      );

      this.state.isProcessing = false;
      return response;
    } catch (error) {
      this.state.isProcessing = false;
      console.error('❌ Gemini AI processing failed:', error);
      
      // Return fallback response
      return {
        text: 'क्षमा करें, मुझे आपका संदेश समझने में दिक्कत हो रही है। कृपया दोबारा कोशिश करें।',
        confidence: 0.1,
      };
    }
  }

  /**
   * Speak AI response using TTS
   */
  private async speakResponse(responseText: string): Promise<void> {
    try {
      if (!this.ttsService) {
        console.warn('⚠️ TTS service not available, skipping speech');
        return;
      }
      this.state.isSpeaking = true;
      console.log('🗣️ Speaking AI response...');
      // Remove unwanted asterisks (*) from the response text
      const cleanedText = responseText.replace(/\*/g, '');
      const ttsRequest: TTSRequest = {
        text: cleanedText,
        useSSML: true,
        emotion: 'happy',
        priority: 'high',
      };
      console.log('🔊 Calling TTS service with:', ttsRequest);
      const ttsResult = await this.ttsService.speak(ttsRequest);
      if (ttsResult && ttsResult.success) {
        console.log('✅ TTS played successfully:', ttsResult);
      } else {
        console.warn('⚠️ TTS did not play successfully:', ttsResult);
      }
    } catch (error) {
      console.error('❌ TTS failed:', error);
      // Don't throw error, as the text response is still valid
    } finally {
      this.state.isSpeaking = false;
    }
  }

  /**
   * Save parsed expenses to Firebase
   */
  private async saveExpenses(expenses: any[]): Promise<number> {
    try {
      if (!this.config.enableExpenseTracking || !this.conversationContext.userId) {
        return 0;
      }

      let savedCount = 0;

      // Dynamically import firebase service to avoid compilation issues
      let addExpense: any = null;
      try {
        const firebaseModule = await import('./firebase');
        addExpense = firebaseModule.addExpense;
      } catch (error) {
        console.warn('⚠️ Firebase service not available:', error);
        return 0;
      }

      for (const expense of expenses) {
        try {
          const expenseData = {
            amount: expense.amount,
            category: expense.category,
            description: expense.description,
            date: expense.date,
            userId: this.conversationContext.userId,
            source: 'voice_assistant',
            confidence: expense.confidence,
          };

          if (addExpense && typeof addExpense === 'function') {
            await addExpense(expenseData);
            savedCount++;
            console.log('💰 Saved expense:', expenseData);
          }
        } catch (error) {
          console.error('❌ Failed to save expense:', error);
        }
      }

      return savedCount;
    } catch (error) {
      console.error('❌ Failed to save expenses:', error);
      return 0;
    }
  }

  /**
   * Stop current voice interaction
   */
  async stopVoiceInteraction(): Promise<void> {
    try {
      console.log('⏹️ Stopping voice interaction...');

      if (this.state.isListening && this.sttService) {
        await this.sttService.stopRecording();
      }

      if (this.state.isSpeaking && this.ttsService) {
        await this.ttsService.stopSpeaking();
      }

      this.state.isActive = false;
      this.state.isListening = false;
      this.state.isProcessing = false;
      this.state.isSpeaking = false;

      this.updateStatus('Stopped', false);
    } catch (error) {
      console.error('❌ Failed to stop voice interaction:', error);
    }
  }

  /**
   * Test all services connectivity
   */
  private async testServices(): Promise<{stt: boolean, tts: boolean, gemini: boolean}> {
    const results = {
      stt: false,
      tts: false,
      gemini: false,
    };

    try {
      if (this.sttService && typeof this.sttService.testConnection === 'function') {
        results.stt = await this.sttService.testConnection();
      }
    } catch (error) {
      console.warn('⚠️ STT service test failed:', error);
    }

    try {
      if (this.ttsService && typeof this.ttsService.testConnection === 'function') {
        results.tts = await this.ttsService.testConnection();
      }
    } catch (error) {
      console.warn('⚠️ TTS service test failed:', error);
    }

    try {
      if (this.geminiService && typeof this.geminiService.testConnection === 'function') {
        results.gemini = await this.geminiService.testConnection();
      }
    } catch (error) {
      console.warn('⚠️ Gemini service test failed:', error);
    }

    return results;
  }

  /**
   * Update status and notify listeners
   */
  private updateStatus(status: string, isError: boolean): void {
    this.state.currentStatus = status;
    if (isError) {
      this.state.lastError = status;
    } else {
      this.state.lastError = null;
    }

    // Notify all listeners
    this.statusListeners.forEach(listener => {
      try {
        listener(this.state);
      } catch (error) {
        console.error('❌ Status listener error:', error);
      }
    });
  }

  /**
   * Add status change listener
   */
  addStatusListener(listener: (state: VoiceAssistantState) => void): void {
    this.statusListeners.push(listener);
  }

  /**
   * Remove status change listener
   */
  removeStatusListener(listener: (state: VoiceAssistantState) => void): void {
    const index = this.statusListeners.indexOf(listener);
    if (index > -1) {
      this.statusListeners.splice(index, 1);
    }
  }

  /**
   * Get current state
   */
  getState(): VoiceAssistantState {
    return { ...this.state };
  }

  /**
   * Update configuration
   */
  updateConfig(newConfig: Partial<VoiceAssistantConfig>): void {
    this.config = { ...this.config, ...newConfig };
    console.log('⚙️ Voice Assistant config updated:', this.config);
  }

  /**
   * Get current configuration
   */
  getConfig(): VoiceAssistantConfig {
    return { ...this.config };
  }

  /**
   * Set conversation context
   */
  setConversationContext(context: Partial<ConversationContext>): void {
    this.conversationContext = { ...this.conversationContext, ...context };
    console.log('📝 Conversation context updated');
  }

  /**
   * Clear conversation history
   */
  clearConversationHistory(): void {
    if (this.geminiService && typeof this.geminiService.clearConversationHistory === 'function') {
      this.geminiService.clearConversationHistory();
    }
    console.log('🧹 Conversation history cleared');
  }

  /**
   * Cleanup resources
   */
  async cleanup(): Promise<void> {
    try {
      console.log('🧹 Cleaning up Voice Assistant...');

      await this.stopVoiceInteraction();

      if (this.sttService && typeof this.sttService.cleanup === 'function') {
        await this.sttService.cleanup();
      }

      if (this.ttsService && typeof this.ttsService.cleanup === 'function') {
        await this.ttsService.cleanup();
      }

      this.statusListeners = [];
      this.updateStatus('Inactive', false);

      console.log('✅ Voice Assistant cleanup completed');
    } catch (error) {
      console.error('❌ Voice Assistant cleanup failed:', error);
    }
  }

  /**
   * Get service availability status
   */
  getServiceStatus(): {stt: boolean, tts: boolean, gemini: boolean} {
    return {
      stt: !!this.sttService,
      tts: !!this.ttsService,
      gemini: !!this.geminiService,
    };
  }

  /**
   * Process text message (without voice)
   */
  async processTextMessage(message: string): Promise<GeminiResponse> {
    try {
      if (!this.geminiService) {
        throw new Error('Gemini AI service not available');
      }

      console.log('📝 Processing text message:', message);
      const response = await this.geminiService.processMessage(
        message,
        this.conversationContext
      );

      // Save expenses if any were parsed
      if (response.expenseParsed && response.expenseParsed.length > 0) {
        await this.saveExpenses(response.expenseParsed);
      }

      // Play response as voice
      await this.speakResponse(response.text);

      return response;
    } catch (error) {
      console.error('❌ Text message processing failed:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const voiceAssistantOrchestrator = new VoiceAssistantOrchestrator();
export default VoiceAssistantOrchestrator;