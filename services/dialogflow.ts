import axios from 'axios';

// Dialogflow ES REST API Configuration from environment variables
const DIALOGFLOW_PROJECT_ID = process.env.EXPO_PUBLIC_DIALOGFLOW_PROJECT_ID || 'demo-project';
const DIALOGFLOW_SESSION_ID = process.env.EXPO_PUBLIC_DIALOGFLOW_SESSION_ID || 'default-session';
const DIALOGFLOW_LANGUAGE_CODE = process.env.EXPO_PUBLIC_DIALOGFLOW_LANGUAGE_CODE || 'hi'; // Hindi language code
const DIALOGFLOW_ACCESS_TOKEN = process.env.DIALOGFLOW_ACCESS_TOKEN; // Server-side only

interface DialogflowIntent {
  name: string;
  displayName: string;
}

interface DialogflowResponse {
  queryResult: {
    queryText: string;
    fulfillmentText: string;
    intent?: DialogflowIntent;
    intentDetectionConfidence: number;
  };
  responseId: string;
}

interface DialogflowRequest {
  queryInput: {
    text: {
      text: string;
      languageCode: string;
    };
  };
  queryParams?: {
    sessionEntityTypes?: any[];
  };
}

export class DialogflowService {
  private projectId: string;
  private sessionId: string;
  private languageCode: string;
  private sessionPath: string;

  constructor(projectId: string = DIALOGFLOW_PROJECT_ID) {
    this.projectId = projectId;
    this.sessionId = DIALOGFLOW_SESSION_ID;
    this.languageCode = DIALOGFLOW_LANGUAGE_CODE;
    this.sessionPath = `projects/${projectId}/agent/sessions/${this.sessionId}`;
  }

  /**
   * Send text query to Dialogflow ES via REST API
   * @param text - The user's text input in Hindi
   * @returns Promise with Dialogflow response
   */
  async detectIntent(text: string): Promise<DialogflowResponse> {
    try {
      // Check if we're in demo/mock mode
      const demoMode = process.env.EXPO_PUBLIC_DEMO_MODE === 'true';
      const mockApis = process.env.EXPO_PUBLIC_MOCK_APIS === 'true';
      
      if (demoMode || mockApis || !DIALOGFLOW_ACCESS_TOKEN) {
        return this.mockDetectIntent(text);
      }

      const request: DialogflowRequest = {
        queryInput: {
          text: {
            text: text,
            languageCode: this.languageCode,
          },
        },
      };

      const response = await axios.post(
        `https://dialogflow.googleapis.com/v2/${this.sessionPath}:detectIntent`,
        request,
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${DIALOGFLOW_ACCESS_TOKEN}`
          },
        }
      );

      return response.data as DialogflowResponse;
    } catch (error) {
      console.error('Dialogflow API Error:', error);
      // Fallback to mock response if API fails
      return this.mockDetectIntent(text);
    }
  }

  /**
   * Mock Dialogflow response for testing without API setup
   * Remove this once you have proper Dialogflow configuration
   */
  async mockDetectIntent(text: string): Promise<DialogflowResponse> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Mock responses for different intents in Hindi
    const mockResponses: { [key: string]: string } = {
      'नमस्ते': 'नमस्ते! मैं आपका वित्तीय सहायक हूँ। आप मेरी कैसे सहायता कर सकूं?',
      'hello': 'नमस्ते! मैं आपका वित्तीय सहायक हूँ। आप मेरी कैसे सहायता कर सकूं?',
      'हैलो': 'नमस्ते! मैं आपका वित्तीय सहायक हूँ। आप मेरी कैसे सहायता कर सकूं?',
      'हेल्प': 'मैं आपकी निम्नलिखित में सहायता कर सकता हूँ: खर्च जोड़ना, उत्पाद अपलोड करना, और वित्तीय सलाह देना।',
      'help': 'मैं आपकी निम्नलिखित में सहायता कर सकता हूँ: खर्च जोड़ना, उत्पाद अपलोड करना, और वित्तीय सलाह देना।',
      'खर्च': 'खर्च जोड़ने के लिए कहें "खर्च जोड़ें" और फिर राशि और विवरण बताएं।',
      'expense': 'खर्च जोड़ने के लिए कहें "खर्च जोड़ें" और फिर राशि और विवरण बताएं।',
      'उत्पाद': 'उत्पाद अपलोड करने के लिए होम स्क्रीन पर जाएं और "उत्पाद जोड़ें" बटन दबाएं।',
      'product': 'उत्पाद अपलोड करने के लिए होम स्क्रीन पर जाएं और "उत्पाद जोड़ें" बटन दबाएं।',
    };

    // Simple keyword matching for mock responses
    const lowerText = text.toLowerCase();
    let response = 'मुझे खुशी होगी आपकी सहायता करने में। कृपया अपना प्रश्न फिर से पूछें।';

    for (const [keyword, reply] of Object.entries(mockResponses)) {
      if (lowerText.includes(keyword.toLowerCase())) {
        response = reply;
        break;
      }
    }

    return {
      queryResult: {
        queryText: text,
        fulfillmentText: response,
        intent: {
          name: 'projects/mock-project/agent/intents/default-intent',
          displayName: 'Default Welcome Intent'
        },
        intentDetectionConfidence: 0.85
      },
      responseId: `mock-response-${Date.now()}`
    };
  }

  /**
   * Get basic intents for the voice assistant
   */
  getBasicIntents(): string[] {
    return [
      'Default Welcome Intent - नमस्ते, हैलो',
      'Help Intent - हेल्प, सहायता',
      'Financial Entry - खर्च जोड़ें, expense',
      'Product Upload Guide - उत्पाद अपलोड, product upload'
    ];
  }
}

export default new DialogflowService();