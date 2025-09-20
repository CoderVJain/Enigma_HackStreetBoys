// VAPI Web SDK Integration
// This uses the actual VAPI Web SDK pattern for real-time voice conversations

export interface VapiWebConfig {
  apiKey: string;
  assistantId?: string;
  voiceId?: string;
}

export interface VapiCallState {
  status: 'idle' | 'connecting' | 'connected' | 'speaking' | 'listening' | 'ended' | 'error';
  transcript: string;
  response: string;
  error?: string;
}

export class VapiWebService {
  private config: VapiWebConfig;
  private ws: WebSocket | null = null;
  private eventListeners: Map<string, Function[]> = new Map();
  private callState: VapiCallState = {
    status: 'idle',
    transcript: '',
    response: ''
  };

  constructor(config: VapiWebConfig) {
    this.config = config;
  }

  // Start a call using VAPI Web SDK approach
  async startCall(): Promise<void> {
    try {
      this.updateState({ status: 'connecting' });
      
      // VAPI uses WebSocket for real-time voice calls
      const wsUrl = `wss://api.vapi.ai/ws?apiKey=${this.config.apiKey}`;
      
      this.ws = new WebSocket(wsUrl);
      
      this.ws.onopen = () => {
        console.log('VAPI WebSocket connected');
        this.updateState({ status: 'connected' });
        
        // Send call configuration
        this.sendMessage({
          type: 'start',
          assistant: {
            id: this.config.assistantId,
            voice: {
              id: this.config.voiceId || 'default'
            },
            model: {
              provider: 'openai',
              model: 'gpt-3.5-turbo',
              messages: [
                {
                  role: 'system',
                  content: 'You are TrustWise, a helpful financial advisor for Indian users. Provide practical financial advice in simple terms. Keep responses under 50 words for voice conversations.'
                }
              ]
            }
          }
        });
      };

      this.ws.onmessage = (event) => {
        this.handleMessage(JSON.parse(event.data));
      };

      this.ws.onclose = () => {
        console.log('VAPI WebSocket disconnected');
        this.updateState({ status: 'ended' });
      };

      this.ws.onerror = (error) => {
        console.error('VAPI WebSocket error:', error);
        this.updateState({ 
          status: 'error', 
          error: 'Connection failed' 
        });
      };

    } catch (error) {
      console.error('Failed to start VAPI call:', error);
      this.updateState({ 
        status: 'error', 
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
      throw error;
    }
  }

  // End the call
  async endCall(): Promise<void> {
    if (this.ws) {
      this.sendMessage({ type: 'end' });
      this.ws.close();
      this.ws = null;
    }
    this.updateState({ status: 'ended' });
  }

  // Send audio data
  async sendAudio(audioBlob: Blob): Promise<void> {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      throw new Error('WebSocket not connected');
    }

    // Convert blob to base64 for WebSocket transmission
    const base64Audio = await this.blobToBase64(audioBlob);
    
    this.sendMessage({
      type: 'audio',
      audio: base64Audio
    });
  }

  // Handle incoming messages
  private handleMessage(message: any): void {
    switch (message.type) {
      case 'call-status':
        this.updateState({ status: message.status });
        break;
        
      case 'transcript':
        this.updateState({ 
          transcript: message.text,
          status: 'listening' 
        });
        break;
        
      case 'response':
        this.updateState({ 
          response: message.text,
          status: 'speaking' 
        });
        break;
        
      case 'audio-response':
        // Handle audio response from AI
        this.emit('audio', message.audio);
        break;
        
      case 'error':
        this.updateState({ 
          status: 'error', 
          error: message.message 
        });
        break;
        
      default:
        console.log('Unknown message type:', message.type);
    }
  }

  // Send message to VAPI
  private sendMessage(message: any): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
    }
  }

  // Update call state and emit events
  private updateState(updates: Partial<VapiCallState>): void {
    this.callState = { ...this.callState, ...updates };
    this.emit('stateChange', this.callState);
  }

  // Get current state
  getState(): VapiCallState {
    return { ...this.callState };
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

  // Utility: Convert blob to base64
  private blobToBase64(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        const base64Data = base64.split(',')[1];
        resolve(base64Data);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  // Cleanup
  destroy(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.eventListeners.clear();
    this.callState = {
      status: 'idle',
      transcript: '',
      response: ''
    };
  }
}

// Create singleton instance
export const vapiWebService = new VapiWebService({
  apiKey: import.meta.env.VITE_VAPI_API_KEY || '',
  assistantId: import.meta.env.VITE_VAPI_ASSISTANT_ID,
  voiceId: import.meta.env.VITE_VAPI_VOICE_ID
});