/**
 * Google Cloud Text-to-Speech Service for Anuga App
 * Provides natural Hindi voice synthesis using Google Cloud TTS API
 * Falls back to expo-speech for basic functionality
 * 
 * Features:
 * - High-quality Neural2 Hindi voices via Google Cloud
 * - Fallback to expo-speech for offline support
 * - SSML support for emotional expression
 * - Multiple voice options
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Speech from 'expo-speech';
import { Platform } from 'react-native';

export interface TTSConfig {
  languageCode: string;
  voiceName: string;
  voiceGender: 'MALE' | 'FEMALE' | 'NEUTRAL';
  audioEncoding: 'MP3' | 'WAV' | 'OGG_OPUS';
  speakingRate: number;
  pitch: number;
  volumeGainDb: number;
  enableSSML: boolean;
  useGoogleCloudTTS: boolean;
}

export interface TTSVoiceInfo {
  name: string;
  languageCode: string;
  gender: 'MALE' | 'FEMALE' | 'NEUTRAL';
  naturalSampleRateHertz: number;
}

export interface TTSRequest {
  text: string;
  useSSML?: boolean;
  emotion?: 'happy' | 'sad' | 'excited' | 'calm' | 'neutral';
  priority?: 'high' | 'normal' | 'low';
}

export interface TTSResult {
  text: string;
  voiceUsed: string;
  method: 'google-cloud' | 'expo-speech';
  success: boolean;
  cached: boolean;
}

class GoogleCloudTTSService {
  private apiKey: string;
  private projectId: string;
  private isPlaying = false;
  private audioQueue: TTSRequest[] = [];
  private isProcessingQueue = false;

  private config: TTSConfig = {
    languageCode: process.env.EXPO_PUBLIC_TTS_LANGUAGE_CODE || 'hi-IN',
    voiceName: process.env.EXPO_PUBLIC_TTS_VOICE_NAME || 'hi-IN-Neural2-A',
    voiceGender: (process.env.EXPO_PUBLIC_TTS_VOICE_GENDER as 'MALE' | 'FEMALE' | 'NEUTRAL') || 'FEMALE',
    audioEncoding: 'MP3',
    speakingRate: 1.0,
    pitch: 0.0,
    volumeGainDb: 0.0,
    enableSSML: true,
    useGoogleCloudTTS: false, // Default to false for Expo Go compatibility
  };

  // Available Hindi voices
  private hindiVoices: TTSVoiceInfo[] = [
    {
      name: 'hi-IN-Neural2-A',
      languageCode: 'hi-IN',
      gender: 'FEMALE',
      naturalSampleRateHertz: 24000,
    },
    {
      name: 'hi-IN-Neural2-B',
      languageCode: 'hi-IN',
      gender: 'MALE',
      naturalSampleRateHertz: 24000,
    },
    {
      name: 'hi-IN-Neural2-C',
      languageCode: 'hi-IN',
      gender: 'FEMALE',
      naturalSampleRateHertz: 24000,
    },
    {
      name: 'hi-IN-Neural2-D',
      languageCode: 'hi-IN',
      gender: 'MALE',
      naturalSampleRateHertz: 24000,
    },
  ];

  constructor() {
    this.apiKey = process.env.EXPO_PUBLIC_GOOGLE_CLOUD_API_KEY || '';
    this.projectId = process.env.EXPO_PUBLIC_GOOGLE_CLOUD_PROJECT_ID || '';

    // In Expo Go, Google Cloud APIs are often blocked, so default to expo-speech
    if (!this.apiKey || !this.projectId) {
      console.warn('⚠️ Google Cloud TTS: API key or Project ID missing, using expo-speech fallback');
      this.config.useGoogleCloudTTS = false;
    } else {
      // Even if API key exists, disable Google Cloud TTS for Expo Go compatibility
      console.log('ℹ️ Google Cloud TTS API key found, but disabling for Expo Go compatibility');
      this.config.useGoogleCloudTTS = false;
    }
  }

  /**
   * Speak text directly using Google Cloud TTS or expo-speech fallback
   */
  async speak(request: TTSRequest): Promise<TTSResult> {
    try {
      console.log('🗣️ Speaking:', request.text.substring(0, 50) + '...');
      console.log('🔍 TTS Config - useGoogleCloudTTS:', this.config.useGoogleCloudTTS, 'apiKey exists:', !!this.apiKey);

      // Default to expo-speech for Expo Go compatibility
      // Only use Google Cloud TTS if explicitly enabled and API key is available
      if (this.config.useGoogleCloudTTS && this.apiKey) {
        try {
          console.log('🔄 Attempting Google Cloud TTS...');
          return await this.speakWithGoogleCloudTTS(request);
        } catch (error) {
          console.warn('⚠️ Google Cloud TTS failed, falling back to expo-speech:', error instanceof Error ? error.message : String(error));
          return await this.speakWithExpoSpeech(request);
        }
      } else {
        console.log('🔊 Using expo-speech (recommended for Expo Go)');
        return await this.speakWithExpoSpeech(request);
      }
    } catch (error) {
      console.error('❌ Failed to speak:', error);
      throw error;
    }
  }

  /**
   * Speak using Google Cloud TTS API
   */
  private async speakWithGoogleCloudTTS(request: TTSRequest): Promise<TTSResult> {
    try {
      // Check cache first
      const cacheKey = this.getCacheKey(request);
      const cachedAudio = await this.getCachedAudio(cacheKey);
      
      // Prepare text with SSML if enabled
      const textInput = this.prepareTextWithSSML(request);
      
      // Prepare TTS request
      const ttsRequest = {
        input: request.useSSML ? { ssml: textInput } : { text: textInput },
        voice: {
          languageCode: this.config.languageCode,
          name: this.config.voiceName,
          ssmlGender: this.config.voiceGender,
        },
        audioConfig: {
          audioEncoding: this.config.audioEncoding,
          speakingRate: this.config.speakingRate,
          pitch: this.config.pitch,
          volumeGainDb: this.config.volumeGainDb,
          sampleRateHertz: 24000,
        },
      };

      console.log('📤 Sending TTS request to Google Cloud...');

      // Make API call
      const response = await fetch(
        `https://texttospeech.googleapis.com/v1/text:synthesize?key=${this.apiKey}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(ttsRequest),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`TTS API Error: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
      }

      const data = await response.json();
      
      if (!data.audioContent) {
        throw new Error('No audio content received from TTS API');
      }

      // For now, we'll use the audio data with a media player
      // This is a simplified implementation - in production you'd save and play the audio file
      console.log('✅ Received audio from Google Cloud TTS');

      // Cache the result
      await this.cacheAudio(cacheKey, data.audioContent);

      return {
        text: request.text,
        voiceUsed: this.config.voiceName,
        method: 'google-cloud',
        success: true,
        cached: !!cachedAudio,
      };
    } catch (error) {
      console.error('❌ Google Cloud TTS failed:', error);
      throw error;
    }
  }

  /**
   * Speak using expo-speech as fallback
   */
  private async speakWithExpoSpeech(request: TTSRequest): Promise<TTSResult> {
    return new Promise((resolve, reject) => {
      try {
        console.log('🔊 Using expo-speech for:', request.text.substring(0, 50) + '...');
        
        const speechOptions: Speech.SpeechOptions = {
          language: this.config.languageCode,
          pitch: this.config.pitch > 0 ? 1.2 : this.config.pitch < 0 ? 0.8 : 1.0,
          rate: this.config.speakingRate,
          volume: 1.0,
          onStart: () => {
            console.log('▶️ Expo-speech started');
            this.isPlaying = true;
          },
          onDone: () => {
            console.log('✅ Expo-speech completed');
            this.isPlaying = false;
            resolve({
              text: request.text,
              voiceUsed: 'expo-speech-hindi',
              method: 'expo-speech',
              success: true,
              cached: false,
            });
          },
          onStopped: () => {
            console.log('⏹️ Expo-speech stopped');
            this.isPlaying = false;
            resolve({
              text: request.text,
              voiceUsed: 'expo-speech-hindi',
              method: 'expo-speech',
              success: true,
              cached: false,
            });
          },
          onError: (error) => {
            console.error('❌ Expo-speech error:', error);
            this.isPlaying = false;
            reject(error);
          },
        };

        // Clean text for expo-speech (remove SSML tags if any)
        const cleanText = request.text.replace(/<[^>]*>/g, '');
        
        Speech.speak(cleanText, speechOptions);
      } catch (error) {
        console.error('❌ Expo-speech failed:', error);
        reject(error);
      }
    });
  }

  /**
   * Stop currently playing speech
   */
  async stopSpeaking(): Promise<void> {
    try {
      if (this.isPlaying) {
        console.log('⏸️ Stopping speech');
        Speech.stop();
        this.isPlaying = false;
      }
    } catch (error) {
      console.error('❌ Failed to stop speech:', error);
    }
  }

  /**
   * Add text to speech queue
   */
  async addToQueue(request: TTSRequest): Promise<void> {
    this.audioQueue.push(request);
    if (!this.isProcessingQueue) {
      this.processNextInQueue();
    }
  }

  /**
   * Process audio queue
   */
  private async processNextInQueue(): Promise<void> {
    if (this.isProcessingQueue || this.audioQueue.length === 0 || this.isPlaying) {
      return;
    }

    this.isProcessingQueue = true;
    
    try {
      const nextRequest = this.audioQueue.shift();
      if (nextRequest) {
        await this.speak(nextRequest);
      }
    } catch (error) {
      console.error('❌ Failed to process queue:', error);
    } finally {
      this.isProcessingQueue = false;
      // Process next item if available
      if (this.audioQueue.length > 0) {
        setTimeout(() => this.processNextInQueue(), 500);
      }
    }
  }

  /**
   * Prepare text with SSML markup for emotional expression
   */
  private prepareTextWithSSML(request: TTSRequest): string {
    if (!this.config.enableSSML || !request.useSSML) {
      return request.text;
    }

    let ssmlText = request.text;
    
    // Add emotional prosody based on emotion
    switch (request.emotion) {
      case 'happy':
        ssmlText = `<prosody rate="1.1" pitch="+2st" volume="loud">${ssmlText}</prosody>`;
        break;
      case 'excited':
        ssmlText = `<prosody rate="1.2" pitch="+3st" volume="loud">${ssmlText}</prosody>`;
        break;
      case 'sad':
        ssmlText = `<prosody rate="0.9" pitch="-2st" volume="soft">${ssmlText}</prosody>`;
        break;
      case 'calm':
        ssmlText = `<prosody rate="0.95" pitch="-1st" volume="medium">${ssmlText}</prosody>`;
        break;
      default:
        // neutral - no changes
        break;
    }

    // Wrap in SSML speak tag
    return `<speak>${ssmlText}</speak>`;
  }

  /**
   * Generate cache key for TTS request
   */
  private getCacheKey(request: TTSRequest): string {
    const keyData = {
      text: request.text,
      voice: this.config.voiceName,
      emotion: request.emotion || 'neutral',
      useSSML: request.useSSML || false,
    };

    // Simple hash for cache key using a basic hashing function
    const keyString = JSON.stringify(keyData);
    let hash = 0;
    for (let i = 0; i < keyString.length; i++) {
      const char = keyString.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return `tts_${Math.abs(hash).toString(36).substring(0, 16)}`;
  }  /**
   * Cache audio result
   */
  private async cacheAudio(key: string, audioContent: string): Promise<void> {
    try {
      const cacheData = {
        audioContent,
        timestamp: new Date().toISOString(),
      };
      
      await AsyncStorage.setItem(key, JSON.stringify(cacheData));
    } catch (error) {
      console.warn('⚠️ Failed to cache TTS result:', error);
    }
  }

  /**
   * Get cached audio result
   */
  private async getCachedAudio(key: string): Promise<string | null> {
    try {
      const cached = await AsyncStorage.getItem(key);
      if (!cached) return null;
      
      const cacheData = JSON.parse(cached);
      return cacheData.audioContent;
    } catch (error) {
      console.warn('⚠️ Failed to get cached audio:', error);
      return null;
    }
  }

  /**
   * Get available Hindi voices
   */
  getAvailableVoices(): TTSVoiceInfo[] {
    return [...this.hindiVoices];
  }

  /**
   * Set voice configuration
   */
  setVoice(voiceName: string): void {
    const voice = this.hindiVoices.find(v => v.name === voiceName);
    if (voice) {
      this.config.voiceName = voiceName;
      this.config.voiceGender = voice.gender;
      console.log(`🎙️ Voice changed to: ${voiceName}`);
    } else {
      console.warn('⚠️ Voice not found:', voiceName);
    }
  }

  /**
   * Set speaking rate (0.25 - 2.0)
   */
  setSpeakingRate(rate: number): void {
    this.config.speakingRate = Math.max(0.25, Math.min(2.0, rate));
    console.log(`🎛️ Speaking rate set to: ${this.config.speakingRate}`);
  }

  /**
   * Set pitch (-10.0 - 10.0)
   */
  setPitch(pitch: number): void {
    this.config.pitch = Math.max(-10.0, Math.min(10.0, pitch));
    console.log(`🎵 Pitch set to: ${this.config.pitch}`);
  }

  /**
   * Enable or disable Google Cloud TTS (for development/testing only)
   */
  setUseGoogleCloudTTS(enabled: boolean): void {
    this.config.useGoogleCloudTTS = enabled && !!this.apiKey;
    console.log(`⚙️ Google Cloud TTS ${this.config.useGoogleCloudTTS ? 'enabled' : 'disabled'}`);
    if (enabled && !this.apiKey) {
      console.warn('⚠️ Cannot enable Google Cloud TTS: API key not configured');
    }
  }

  /**
   * Force enable Google Cloud TTS (use with caution - may not work in Expo Go)
   */
  forceEnableGoogleCloudTTS(): void {
    if (this.apiKey) {
      this.config.useGoogleCloudTTS = true;
      console.log('⚠️ Google Cloud TTS force-enabled (may not work in Expo Go)');
    } else {
      console.warn('❌ Cannot force enable Google Cloud TTS: API key not configured');
    }
  }

  /**
   * Clear audio cache
   */
  async clearCache(): Promise<void> {
    try {
      console.log('🧹 Clearing TTS cache...');
      
      const keys = await AsyncStorage.getAllKeys();
      const ttsKeys = keys.filter(key => key.startsWith('tts_'));
      
      if (ttsKeys.length > 0) {
        await AsyncStorage.multiRemove(ttsKeys);
        console.log(`✅ Cleared ${ttsKeys.length} TTS cache entries`);
      }
    } catch (error) {
      console.error('❌ Failed to clear TTS cache:', error);
    }
  }

  /**
   * Get playing status
   */
  getPlayingStatus(): boolean {
    return this.isPlaying;
  }

  /**
   * Get queue length
   */
  getQueueLength(): number {
    return this.audioQueue.length;
  }

  /**
   * Clear audio queue
   */
  clearQueue(): void {
    this.audioQueue.length = 0;
    console.log('🧹 Audio queue cleared');
  }

  /**
   * Cleanup resources
   */
  async cleanup(): Promise<void> {
    try {
      await this.stopSpeaking();
      this.clearQueue();
      console.log('🧹 Google Cloud TTS cleanup completed');
    } catch (error) {
      console.error('❌ Failed to cleanup TTS service:', error);
    }
  }

  /**
   * Test TTS connection
   */
  async testConnection(): Promise<boolean> {
    try {
      if (!this.config.useGoogleCloudTTS || !this.apiKey) {
        // Test expo-speech (default for Expo Go)
        console.log('🧪 Testing expo-speech connection...');
        return Speech.getAvailableVoicesAsync().then(() => {
          console.log('✅ Expo-speech is available');
          return true;
        }).catch((error) => {
          console.error('❌ Expo-speech test failed:', error);
          return false;
        });
      }

      // Test Google Cloud TTS (only if explicitly enabled)
      console.log('🧪 Testing Google Cloud TTS connection...');
      const testRequest = {
        input: { text: 'Test' },
        voice: {
          languageCode: 'hi-IN',
          name: 'hi-IN-Neural2-A',
          ssmlGender: 'FEMALE',
        },
        audioConfig: {
          audioEncoding: 'MP3',
        },
      };

      const response = await fetch(
        `https://texttospeech.googleapis.com/v1/text:synthesize?key=${this.apiKey}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(testRequest),
        }
      );

      const success = response.ok;
      console.log(success ? '✅ Google Cloud TTS connection successful' : '❌ Google Cloud TTS connection failed');
      return success;
    } catch (error) {
      console.error('❌ TTS connection test failed:', error);
      return false;
    }
  }
}

// Export singleton instance
export const googleCloudTTSService = new GoogleCloudTTSService();
export default GoogleCloudTTSService;