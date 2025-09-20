import Vapi from '@vapi-ai/web';

export interface VapiRealConfig {
  apiKey: string;
  assistant?: {
    id?: string;
    name?: string;
    model?: {
      provider: 'openai' | 'anthropic';
      model: string;
      messages: Array<{
        role: 'system' | 'user' | 'assistant';
        content: string;
      }>;
    };
    voice?: {
      provider: 'playht' | 'elevenlabs' | 'openai';
      voiceId: string;
    };
  };
}

export interface VapiCallStatus {
  status: 'idle' | 'connecting' | 'connected' | 'speaking' | 'listening' | 'ended' | 'error';
  transcript: string;
  response: string;
  error?: string;
}

export class VapiRealService {
  private vapi: Vapi;
  private config: VapiRealConfig;
  private eventListeners: Map<string, Function[]> = new Map();
  private callStatus: VapiCallStatus = {
    status: 'idle',
    transcript: '',
    response: ''
  };

  constructor(config: VapiRealConfig) {
    this.config = config;
    this.vapi = new Vapi(config.apiKey);
    this.setupEventListeners();
  }

  // Setup VAPI event listeners
  private setupEventListeners(): void {
    // Call lifecycle events
    this.vapi.on('call-start', () => {
      console.log('🟢 VAPI call started');
      this.updateStatus({ status: 'connected' });
    });

    this.vapi.on('call-end', (endData: any) => {
      console.log('🔴 VAPI call ended:', endData);
      this.updateStatus({ status: 'ended' });
    });

    // Speech detection events
    this.vapi.on('speech-start', () => {
      console.log('🎤 User started speaking');
      this.updateStatus({ status: 'listening' });
    });

    this.vapi.on('speech-end', () => {
      console.log('🤐 User stopped speaking');
    });

    // Transcript events
    this.vapi.on('transcript', (transcript: any) => {
      console.log('📝 Transcript received:', transcript);
      const text = transcript.text || transcript.transcript || transcript.message || '';
      if (text) {
        this.updateStatus({ 
          transcript: text,
          status: 'listening'
        });
      }
    });

    // Message events (AI responses)
    this.vapi.on('message', (message: any) => {
      console.log('💬 AI Message received:', message);
      
      // Handle different message types
      if (message.role === 'assistant' || message.type === 'assistant-message') {
        const content = message.content || message.text || message.message || '';
        if (content) {
          this.updateStatus({ 
            response: content,
            status: 'speaking'
          });
        }
      }
    });

    // Function call events (if using function calling)
    this.vapi.on('function-call', (functionCall: any) => {
      console.log('🔧 Function call:', functionCall);
    });

    // Error handling
    this.vapi.on('error', (error: any) => {
      console.error('❌ VAPI error:', error);
      this.updateStatus({ 
        status: 'error', 
        error: error.message || JSON.stringify(error) || 'Unknown error' 
      });
    });

    // Volume level for UI feedback
    this.vapi.on('volume-level', (volume: number) => {
      this.emit('volumeLevel', volume);
    });

    // Connection events
    this.vapi.on('connected', () => {
      console.log('🔗 VAPI connected');
    });

    this.vapi.on('disconnected', () => {
      console.log('🔌 VAPI disconnected');
    });

    // Debug: Log all events
    const originalOn = this.vapi.on.bind(this.vapi);
    const events = ['call-start', 'call-end', 'speech-start', 'speech-end', 'transcript', 'message', 'error', 'volume-level', 'connected', 'disconnected'];
    
    // Listen to any other events we might have missed
    this.vapi.on = (event: string, handler: Function) => {
      if (!events.includes(event)) {
        console.log(`🔍 New VAPI event discovered: ${event}`);
      }
      return originalOn(event, handler);
    };
  }

  // Start a voice call
  async startCall(): Promise<void> {
    try {
      this.updateStatus({ status: 'connecting' });

      // Use the correct VAPI Web SDK assistant configuration
      const assistantConfig = {
        // Basic assistant info
        name: 'TrustWise Financial Assistant',
        
        // Model configuration
        model: {
          provider: 'openai',
          model: 'gpt-3.5-turbo',
          temperature: 0.7,
          messages: [
            {
              role: 'system',
              content: 'You are TrustWise, a helpful financial advisor for Indian users. Provide practical financial advice in simple terms. Focus on savings, budgeting, and investments suitable for Indian markets. Mention amounts in Indian Rupees (₹). Keep responses under 50 words for voice conversations. Be encouraging and supportive.'
            }
          ]
        },
        
        // Voice configuration
        voice: {
          provider: 'openai',
          voiceId: 'alloy' // OpenAI's voice
        },
        
        // First message
        firstMessage: 'Hello! I\'m your TrustWise financial assistant. How can I help you with your financial goals today?',
        
        // End call settings
        endCallMessage: 'Thank you for using TrustWise. Have a great day!',
        
        // Recording and transcription
        recordingEnabled: false, // For privacy
        
        // Response settings
        responseDelaySeconds: 0.4,
        llmRequestDelaySeconds: 0.1,
        
        // Silence detection
        silenceTimeoutSeconds: 30,
        maxDurationSeconds: 600 // 10 minutes max
      };

      console.log('Starting VAPI call with config:', assistantConfig);
      
      // Start the call with the assistant configuration
      await this.vapi.start(assistantConfig);
      
      console.log('VAPI call started successfully');
      
    } catch (error) {
      console.error('Failed to start VAPI call:', error);
      this.updateStatus({ 
        status: 'error', 
        error: error instanceof Error ? error.message : 'Failed to start call' 
      });
      throw error;
    }
  }

  // End the voice call
  async endCall(): Promise<void> {
    try {
      await this.vapi.stop();
      this.updateStatus({ status: 'ended' });
    } catch (error) {
      console.error('Failed to end VAPI call:', error);
    }
  }

  // Check if call is active
  isCallActive(): boolean {
    return this.vapi.isMuted !== undefined; // VAPI property exists when call is active
  }

  // Mute/unmute
  setMuted(muted: boolean): void {
    if (muted) {
      this.vapi.setMuted(true);
    } else {
      this.vapi.setMuted(false);
    }
  }

  // Send a text message (fallback)
  async sendMessage(message: string): Promise<void> {
    try {
      await this.vapi.send({
        type: 'add-message',
        message: {
          role: 'user',
          content: message
        }
      });
    } catch (error) {
      console.error('Failed to send message:', error);
      throw error;
    }
  }

  // Get current status
  getStatus(): VapiCallStatus {
    return { ...this.callStatus };
  }

  // Update status and emit events
  private updateStatus(updates: Partial<VapiCallStatus>): void {
    this.callStatus = { ...this.callStatus, ...updates };
    this.emit('statusChange', this.callStatus);
  }

  // Event management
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
    try {
      this.vapi.stop();
    } catch (error) {
      console.error('Error during cleanup:', error);
    }
    
    this.eventListeners.clear();
    this.callStatus = {
      status: 'idle',
      transcript: '',
      response: ''
    };
  }
}

// Create singleton instance with environment configuration
const vapiRealConfig: VapiRealConfig = {
  apiKey: import.meta.env.VITE_VAPI_API_KEY || '',
  assistant: {
    name: 'TrustWise Financial Assistant',
    model: {
      provider: 'openai',
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: `You are TrustWise, a helpful financial advisor for Indian users. 
          
          Guidelines:
          - Provide practical financial advice in simple terms
          - Focus on savings, budgeting, investments suitable for Indian markets
          - Mention specific amounts in Indian Rupees (₹)
          - Keep responses conversational and under 100 words for voice
          - Be encouraging and supportive
          - Reference Indian financial instruments like SIP, FD, PPF when relevant
          
          You help users with:
          - Festival savings (Diwali, Eid, etc.)
          - Emergency fund planning
          - Investment advice for beginners
          - Budgeting for Indian households
          - Goal-based savings`
        }
      ]
    }
  }
};

export const vapiRealService = new VapiRealService(vapiRealConfig);
export default VapiRealService;