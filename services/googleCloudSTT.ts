/**
 * Google Cloud Speech-to-Text Service for Anuga App
 * Provides Hindi voice recognition using Google Cloud STT API
 * 
 * Features:
 * - Real-time speech recognition in Hindi
 * - High accuracy with artisan-specific vocabulary
 * - Streaming recognition support
 * - Error handling and fallback mechanisms
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system';
import {
  AudioModule,
  RecordingPresets,
  setAudioModeAsync,
} from 'expo-audio';
import { Platform, PermissionsAndroid } from 'react-native';

export interface STTConfig {
  languageCode: string;
  sampleRateHertz: number;
  audioChannelCount: number;
  enableAutomaticPunctuation: boolean;
  enableWordTimeOffsets: boolean;
  model: string;
}

export interface STTResult {
  transcript: string;
  confidence: number;
  isFinal: boolean;
  alternatives?: Array<{
    transcript: string;
    confidence: number;
  }>;
}

export interface STTError {
  code: string;
  message: string;
  details?: any;
}

class GoogleCloudSTTService {
  private apiKey: string;
  private projectId: string;
  // Use imperative AudioModule APIs instead of React hooks (hooks caused invalid-hook errors)
  private recordingSession: any = null; // holds recording object or session returned by AudioModule
  private isRecording = false;
  private recordingPath = '';

  private config: STTConfig = {
    languageCode: process.env.EXPO_PUBLIC_STT_LANGUAGE_CODE || 'hi-IN',
    sampleRateHertz: parseInt(process.env.EXPO_PUBLIC_STT_SAMPLE_RATE || '16000'),
    audioChannelCount: 1,
    enableAutomaticPunctuation: true,
    enableWordTimeOffsets: true,
    model: 'latest_long', // Best for conversational speech
  };

  constructor() {
    this.apiKey = process.env.EXPO_PUBLIC_GOOGLE_CLOUD_API_KEY || '';
    this.projectId = process.env.EXPO_PUBLIC_GOOGLE_CLOUD_PROJECT_ID || '';
    if (!this.apiKey || !this.projectId) {
      console.warn('⚠️ Google Cloud STT: API key or Project ID missing');
    }
  }

  /**
   * Initialize audio recording permissions
   */
  async initialize(): Promise<boolean> {
    try {
      console.log('🎤 Initializing Google Cloud STT...');
      const status = await AudioModule.requestRecordingPermissionsAsync();
      if (!status.granted) {
        console.error('❌ Permission to access microphone was denied');
        return false;
      }
      await setAudioModeAsync({
        playsInSilentMode: true,
        allowsRecording: true,
      });
      console.log('✅ Google Cloud STT initialized successfully');
      return true;
    } catch (error) {
      console.error('❌ Failed to initialize Google Cloud STT:', error);
      return false;
    }
  }

  /**
   * Start recording audio for speech recognition
   */
  async startRecording(): Promise<void> {
    try {
      if (this.isRecording) {
        console.warn('⚠️ Already recording, stopping previous recording');
        await this.stopRecording();
      }

      console.log('🎤 Starting audio recording (imperative)...');

      // Preferred: AudioModule.startRecordingAsync (if available)
      if (typeof (AudioModule as any).startRecordingAsync === 'function') {
        try {
          this.recordingSession = await (AudioModule as any).startRecordingAsync(RecordingPresets.HIGH_QUALITY);
          this.isRecording = true;
          console.log('✅ Recording started via AudioModule.startRecordingAsync');
          return;
        } catch (err) {
          console.warn('⚠️ AudioModule.startRecordingAsync failed, falling back to other APIs:', err);
        }
      }

      // Fallback: attempt to create/prepare a recording object if AudioModule exposes prepare/record pairs
      if (typeof (AudioModule as any).createRecording === 'function') {
        try {
          this.recordingSession = await (AudioModule as any).createRecording(RecordingPresets.HIGH_QUALITY);
          if (this.recordingSession && typeof this.recordingSession.start === 'function') {
            await this.recordingSession.start();
            this.isRecording = true;
            console.log('✅ Recording started via AudioModule.createRecording/start');
            return;
          }
        } catch (err) {
          console.warn('⚠️ createRecording fallback failed:', err);
        }
      }

      // If none of the imperative APIs are available, throw an informative error
      throw new Error('Recording API not available on this runtime. Make sure to run on a device or provide a component-level recorder.');
    } catch (error) {
      console.error('❌ Failed to start recording:', error);
      throw error;
    }
  }

  /**
   * Stop recording and process audio for speech recognition
   */
  async stopRecording(): Promise<STTResult | null> {
    try {
      if (!this.isRecording) {
        console.warn('⚠️ No active recording to stop');
        return null;
      }
      console.log('⏹️ Stopping audio recording (imperative)...');

      let uri: string | undefined;

      // Preferred stop API
      if (this.recordingSession) {
        try {
          if (typeof this.recordingSession.stop === 'function') {
            await this.recordingSession.stop();
            // some implementations attach uri after stop
            uri = this.recordingSession.uri || this.recordingSession.getURI?.();
          } else if (typeof (AudioModule as any).stopRecordingAsync === 'function') {
            const res = await (AudioModule as any).stopRecordingAsync();
            uri = res?.uri;
          }
        } catch (err) {
          console.warn('⚠️ recordingSession.stop / AudioModule.stopRecordingAsync failed:', err);
        }
      } else if (typeof (AudioModule as any).stopRecordingAsync === 'function') {
        const res = await (AudioModule as any).stopRecordingAsync();
        uri = res?.uri;
      }

      this.recordingPath = uri || '';
      console.log('📄 Recording stopped:', uri);
      this.isRecording = false;
      this.recordingSession = null;
      console.log('🔄 Processing audio file for speech recognition...');
      const sttResult = await this.recognizeAudio(this.recordingPath);
      // Clean up temporary file
      try {
        if (this.recordingPath) {
          await FileSystem.deleteAsync(this.recordingPath);
        }
      } catch (cleanupError) {
        console.warn('⚠️ Failed to cleanup temp file:', cleanupError);
      }
      return sttResult;
    } catch (error) {
      console.error('❌ Failed to stop recording and process audio:', error);
      throw error;
    }
  }

  /**
   * Recognize speech from audio file using Google Cloud STT API
   */
  private async recognizeAudio(audioUri: string): Promise<STTResult> {
    try {
      console.log('🔄 Converting audio to base64...');
      
      // Read audio file as base64
      const audioBase64 = await FileSystem.readAsStringAsync(audioUri, {
        encoding: 'base64',
      });

      console.log(`📤 Sending ${audioBase64.length} chars to Google Cloud STT...`);

      // Prepare request payload
      const requestBody = {
        config: {
          encoding: 'WEBM_OPUS', // Will be adjusted based on actual format
          sampleRateHertz: this.config.sampleRateHertz,
          languageCode: this.config.languageCode,
          enableAutomaticPunctuation: this.config.enableAutomaticPunctuation,
          enableWordTimeOffsets: this.config.enableWordTimeOffsets,
          model: this.config.model,
          maxAlternatives: 3,
          // Add profanity filter
          profanityFilter: false,
          // Enhance recognition for Hindi
          speechContexts: [
            {
              phrases: [
                "रुपए", "पैसे", "खर्च", "कमाई", "बिजनेस", "दुकान",
                "ग्राहक", "सामान", "बेचना", "खरीदना", "लाभ", "नुकसान",
                "हिसाब", "लेखा", "महीना", "दिन", "आज", "कल"
              ],
              boost: 10.0
            }
          ]
        },
        audio: {
          content: audioBase64,
        },
      };

      // Make API call to Google Cloud STT
      const response = await fetch(
        `https://speech.googleapis.com/v1/speech:recognize?key=${this.apiKey}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestBody),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`STT API Error: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
      }

      const data = await response.json();
      console.log('📥 Received STT response:', data);

      // Parse response
      if (!data.results || data.results.length === 0) {
        console.log('🔇 No speech recognized');
        return {
          transcript: '',
          confidence: 0,
          isFinal: true,
        };
      }

      const result = data.results[0];
      const alternative = result.alternatives[0];

      const sttResult: STTResult = {
        transcript: alternative.transcript || '',
        confidence: alternative.confidence || 0,
        isFinal: true,
        alternatives: result.alternatives?.slice(1)?.map((alt: any) => ({
          transcript: alt.transcript,
          confidence: alt.confidence,
        })),
      };

      console.log('✅ Speech recognition successful:', sttResult.transcript);
      
      // Cache successful recognition for analytics
      await this.cacheResult(sttResult);
      
      return sttResult;
    } catch (error) {
      console.error('❌ Speech recognition failed:', error);
      throw error;
    }
  }

  /**
   * Cache recognition results for analytics and offline access
   */
  private async cacheResult(result: STTResult): Promise<void> {
    try {
      const timestamp = new Date().toISOString();
      const cacheKey = `stt_result_${Date.now()}`;
      
      await AsyncStorage.setItem(cacheKey, JSON.stringify({
        ...result,
        timestamp,
      }));
    } catch (error) {
      console.warn('⚠️ Failed to cache STT result:', error);
    }
  }

  /**
   * Get recording status
   */
  getRecordingStatus(): boolean {
    return this.isRecording;
  }

  /**
   * Clean up resources
   */
  async cleanup(): Promise<void> {
    try {
      if (this.isRecording) {
        try {
          if (this.recordingSession && typeof this.recordingSession.stop === 'function') {
            await this.recordingSession.stop();
          } else if (typeof (AudioModule as any).stopRecordingAsync === 'function') {
            await (AudioModule as any).stopRecordingAsync();
          }
        } catch (err) {
          console.warn('⚠️ Cleanup stop recording failed:', err);
        }
        this.isRecording = false;
        this.recordingSession = null;
      }
      console.log('🧹 Google Cloud STT cleanup completed');
    } catch (error) {
      console.error('❌ Failed to cleanup STT service:', error);
    }
  }

  /**
   * Test STT connection
   */
  async testConnection(): Promise<boolean> {
    try {
      const testResponse = await fetch(
        `https://speech.googleapis.com/v1/operations?key=${this.apiKey}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      return testResponse.ok;
    } catch (error) {
      console.error('❌ STT connection test failed:', error);
      return false;
    }
  }
}

// Export singleton instance
export const googleCloudSTTService = new GoogleCloudSTTService();
export default GoogleCloudSTTService;