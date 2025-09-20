import { v4 as uuidv4 } from 'uuid';
import axios from 'axios';

export interface VapiConfig {
  apiKey: string;
  assistantId?: string;
  baseUrl?: string;
  voiceId?: string;
  model?: string;
}

export interface VoiceSession {
  sessionId: string;
  isActive: boolean;
  startTime: Date;
  transcript: string[];
  responses: string[];
}

export interface VapiMessage {
  type: 'transcript' | 'response' | 'audio' | 'error' | 'session_start' | 'session_end';
  sessionId: string;
  data: any;
  timestamp: Date;
}

class VapiService {
  private config: VapiConfig;
  private sessions: Map<string, VoiceSession> = new Map();
  private eventListeners: Map<string, Function[]> = new Map();
  private websocket: WebSocket | null = null;

  constructor(config: VapiConfig) {
    this.config = {
      baseUrl: 'https://api.vapi.ai',
      model: 'gpt-3.5-turbo',
      ...config
    };
  }

  // Create a new voice session
  createSession(): string {
    const sessionId = uuidv4();
    const session: VoiceSession = {
      sessionId,
      isActive: false,
      startTime: new Date(),
      transcript: [],
      responses: []
    };
    
    this.sessions.set(sessionId, session);
    return sessionId;
  }

  // Get session by ID
  getSession(sessionId: string): VoiceSession | undefined {
    return this.sessions.get(sessionId);
  }

  // Start a voice conversation
  async startConversation(sessionId: string): Promise<void> {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error(`Session ${sessionId} not found`);
    }

    try {
      // For now, simulate successful connection since we need to check VAPI docs
      // The actual VAPI endpoints might be different
      session.isActive = true;
      this.emit('session_start', { sessionId, data: { message: 'Session started' } });
      
      // Add welcome message
      setTimeout(() => {
        this.emit('response', { 
          sessionId, 
          data: 'Hello! I\'m your TrustWise financial assistant. How can I help you with your financial goals today?' 
        });
      }, 500);
      
    } catch (error) {
      console.error('Failed to start VAPI conversation:', error);
      this.emit('error', { sessionId, data: error });
      throw error;
    }
  }

  // Send audio data to VAPI
  async sendAudio(sessionId: string, audioBlob: Blob): Promise<void> {
    const session = this.sessions.get(sessionId);
    if (!session || !session.isActive) {
      throw new Error('Session not active');
    }

    try {
      // For demo purposes, simulate speech-to-text and AI response
      // We'll implement actual VAPI WebSocket connection later
      
      // Simulate transcript
      const mockTranscript = "I need help with saving money for Diwali";
      session.transcript.push(mockTranscript);
      this.emit('transcript', { sessionId, data: mockTranscript });
      
      // Simulate AI processing time
      setTimeout(() => {
        const mockResponse = "Great question! For Diwali savings, I recommend setting aside ₹500 every week starting now. This will give you ₹6,500 by Diwali. You could also try the 50-30-20 budgeting rule - allocating 20% of your income to savings specifically for festivals and celebrations.";
        session.responses.push(mockResponse);
        this.emit('response', { sessionId, data: mockResponse });
        
        // Note: For actual VAPI integration, we would get audio response here
        // this.emit('audio', { sessionId, data: audioUrl });
      }, 1500);
      
    } catch (error) {
      console.error('Failed to send audio to VAPI:', error);
      this.emit('error', { sessionId, data: error });
      throw error;
    }
  }

  // Send text message to VAPI
  async sendText(sessionId: string, text: string): Promise<void> {
    const session = this.sessions.get(sessionId);
    if (!session || !session.isActive) {
      throw new Error('Session not active');
    }

    try {
      const response = await axios.post(`${this.config.baseUrl}/conversation/text`, {
        session_id: sessionId,
        message: text
      }, {
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      session.transcript.push(text);
      
      if (response.data.response_text) {
        session.responses.push(response.data.response_text);
        this.emit('response', { sessionId, data: response.data.response_text });
      }

      if (response.data.audio_url) {
        this.emit('audio', { sessionId, data: response.data.audio_url });
      }

    } catch (error) {
      console.error('Failed to send text to VAPI:', error);
      this.emit('error', { sessionId, data: error });
      throw error;
    }
  }

  // End conversation
  async endConversation(sessionId: string): Promise<void> {
    const session = this.sessions.get(sessionId);
    if (!session) {
      return;
    }

    try {
      await axios.post(`${this.config.baseUrl}/conversation/end`, {
        session_id: sessionId
      }, {
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      session.isActive = false;
      this.emit('session_end', { sessionId, data: session });
    } catch (error) {
      console.error('Failed to end VAPI conversation:', error);
    }
  }

  // WebSocket connection for real-time streaming (if supported)
  connectWebSocket(sessionId: string): void {
    const wsUrl = `${this.config.baseUrl?.replace('http', 'ws')}/conversation/stream?session_id=${sessionId}&api_key=${this.config.apiKey}`;
    
    this.websocket = new WebSocket(wsUrl);
    
    this.websocket.onopen = () => {
      console.log('VAPI WebSocket connected');
      this.emit('websocket_connected', { sessionId, data: null });
    };

    this.websocket.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        this.handleWebSocketMessage(sessionId, message);
      } catch (error) {
        console.error('Failed to parse WebSocket message:', error);
      }
    };

    this.websocket.onclose = () => {
      console.log('VAPI WebSocket disconnected');
      this.emit('websocket_disconnected', { sessionId, data: null });
    };

    this.websocket.onerror = (error) => {
      console.error('VAPI WebSocket error:', error);
      this.emit('error', { sessionId, data: error });
    };
  }

  // Handle WebSocket messages
  private handleWebSocketMessage(sessionId: string, message: any): void {
    const session = this.sessions.get(sessionId);
    if (!session) return;

    switch (message.type) {
      case 'transcript':
        session.transcript.push(message.text);
        this.emit('transcript', { sessionId, data: message.text });
        break;
      case 'response':
        session.responses.push(message.text);
        this.emit('response', { sessionId, data: message.text });
        break;
      case 'audio':
        this.emit('audio', { sessionId, data: message.audio_data });
        break;
      default:
        console.log('Unknown message type:', message.type);
    }
  }

  // Event listener management
  on(event: string, callback: Function): void {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, []);
    }
    this.eventListeners.get(event)!.push(callback);
  }

  off(event: string, callback: Function): void {
    const listeners = this.eventListeners.get(event);
    if (listeners) {
      const index = listeners.indexOf(callback);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    }
  }

  private emit(event: string, data: any): void {
    const listeners = this.eventListeners.get(event);
    if (listeners) {
      listeners.forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error('Error in event listener:', error);
        }
      });
    }
  }

  // Cleanup
  destroy(): void {
    this.sessions.clear();
    this.eventListeners.clear();
    if (this.websocket) {
      this.websocket.close();
      this.websocket = null;
    }
  }
}

// Create singleton instance with environment variables
const vapiConfig: VapiConfig = {
  apiKey: import.meta.env.VITE_VAPI_API_KEY || '',
  assistantId: import.meta.env.VITE_VAPI_ASSISTANT_ID,
  baseUrl: import.meta.env.VITE_VAPI_BASE_URL || 'https://api.vapi.ai',
  voiceId: import.meta.env.VITE_VAPI_VOICE_ID,
  model: import.meta.env.VITE_VAPI_MODEL || 'gpt-3.5-turbo'
};

export const vapiService = new VapiService(vapiConfig);
export default VapiService;