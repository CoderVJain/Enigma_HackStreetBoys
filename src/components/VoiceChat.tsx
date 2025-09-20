import { useState, useEffect, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX, 
  Phone, 
  PhoneOff,
  Pause,
  Play,
  Settings,
  AlertCircle
} from 'lucide-react';
import { AudioRecorder, AudioPlayer, formatDuration } from '@/utils/audioUtils';
import { vapiRealService, VapiCallStatus } from '@/services/vapiRealService';

interface VoiceChatProps {
  language: 'en' | 'hi';
  onClose?: () => void;
  isOpen?: boolean;
}

type VoiceChatState = 'idle' | 'connecting' | 'listening' | 'processing' | 'speaking' | 'error';

interface ConversationMessage {
  id: string;
  type: 'user' | 'assistant';
  text: string;
  timestamp: Date;
  audioUrl?: string;
  isPlaying?: boolean;
}

export function VoiceChat({ language, onClose, isOpen = true }: VoiceChatProps) {
  // State management
  const [state, setState] = useState<VoiceChatState>('idle');
  const [callStatus, setCallStatus] = useState<VapiCallStatus | null>(null);
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [volume, setVolume] = useState(1.0);
  const [isMuted, setIsMuted] = useState(false);

  // Refs for audio handling - not needed with VAPI Web SDK
  // const audioRecorder = useRef<AudioRecorder | null>(null);
  // const audioPlayer = useRef<AudioPlayer | null>(null);

  // Content for internationalization
  const content = {
    en: {
      title: 'Voice Assistant',
      subtitle: 'Speak with your financial advisor',
      startCall: 'Start Voice Chat',
      endCall: 'End Call',
      listening: 'Listening...',
      processing: 'Processing...',
      speaking: 'Speaking...',
      connecting: 'Connecting...',
      tapToSpeak: 'Tap to speak',
      releaseToSend: 'Release to send',
      errorTitle: 'Connection Error',
      micPermission: 'Microphone permission required',
      reconnect: 'Reconnect',
      mute: 'Mute',
      unmute: 'Unmute'
    },
    hi: {
      title: 'वॉइस असिस्टेंट',
      subtitle: 'अपने वित्तीय सलाहकार से बात करें',
      startCall: 'वॉइस चैट शुरू करें',
      endCall: 'कॉल समाप्त करें',
      listening: 'सुन रहे हैं...',
      processing: 'प्रोसेसिंग...',
      speaking: 'बोल रहे हैं...',
      connecting: 'कनेक्ट कर रहे हैं...',
      tapToSpeak: 'बोलने के लिए टैप करें',
      releaseToSend: 'भेजने के लिए छोड़ें',
      errorTitle: 'कनेक्शन एरर',
      micPermission: 'माइक्रोफोन की अनुमति आवश्यक है',
      reconnect: 'फिर से कनेक्ट करें',
      mute: 'म्यूट',
      unmute: 'अनम्यूट'
    }
  };

  const t = content[language];

  // Initialize VAPI Web SDK
  useEffect(() => {
    if (isOpen) {
      // Set up VAPI event listeners
      setupVapiEventListeners();

      return () => {
        cleanup();
      };
    }
  }, [isOpen]);

  // These audio handlers are not needed with VAPI Web SDK

  // Start voice conversation
  const startConversation = async () => {
    try {
      setState('connecting');
      setError(null);

      // Check if VAPI is configured
      if (!import.meta.env.VITE_VAPI_API_KEY) {
        throw new Error('VAPI API key not configured');
      }

      // Start VAPI call using Web SDK
      await vapiRealService.startCall();
      
      setIsConnected(true);
      setState('idle');

      // Add welcome message
      addMessage('assistant', 'Hello! I\'m your TrustWise financial assistant. How can I help you today?', new Date());

    } catch (error) {
      console.error('Failed to start conversation:', error);
      setError(error instanceof Error ? error.message : 'Failed to start conversation');
      setState('error');
    }
  };

  // End voice conversation
  const endConversation = async () => {
    try {
      await vapiRealService.endCall();
      cleanup();
      setIsConnected(false);
      setState('idle');
      setCallStatus(null);
    } catch (error) {
      console.error('Failed to end conversation:', error);
    }
  };

  // Toggle mute (VAPI handles recording automatically)
  const toggleMute = () => {
    if (!isConnected) return;

    try {
      const newMuted = !isMuted;
      setIsMuted(newMuted);
      vapiRealService.setMuted(newMuted);
    } catch (error) {
      console.error('Mute toggle error:', error);
      setError('Mute toggle failed');
    }
  };

  // Setup VAPI event listeners
  const setupVapiEventListeners = () => {
    vapiRealService.on('statusChange', (status: VapiCallStatus) => {
      setCallStatus(status);
      
      // Update UI state based on VAPI status
      switch (status.status) {
        case 'connecting':
          setState('connecting');
          break;
        case 'connected':
          setState('idle');
          setIsConnected(true);
          break;
        case 'listening':
          setState('listening');
          if (status.transcript) {
            addMessage('user', status.transcript, new Date());
          }
          break;
        case 'speaking':
          setState('speaking');
          if (status.response) {
            addMessage('assistant', status.response, new Date());
          }
          break;
        case 'ended':
          setState('idle');
          setIsConnected(false);
          break;
        case 'error':
          setState('error');
          setError(status.error || 'Unknown error');
          break;
      }
    });

    vapiRealService.on('volumeLevel', (volume: number) => {
      // Use volume level for visual feedback
      setVolume(volume);
    });
  };

  // Play audio response from VAPI
  const playAudioResponse = async (audioData: string) => {
    if (!audioPlayer.current) return;

    try {
      setState('speaking');
      
      if (audioData.startsWith('http')) {
        // Audio URL
        await audioPlayer.current.playFromUrl(audioData);
      } else {
        // Base64 audio data
        await audioPlayer.current.playFromBase64(audioData);
      }
    } catch (error) {
      console.error('Failed to play audio response:', error);
      setState('idle');
    }
  };

  // Add message to conversation
  const addMessage = (type: 'user' | 'assistant', text: string, timestamp: Date) => {
    const newMessage: ConversationMessage = {
      id: Date.now().toString(),
      type,
      text,
      timestamp
    };

    setMessages(prev => [...prev, newMessage]);
  };


  // Cleanup resources
  const cleanup = () => {
    try {
      vapiRealService.destroy();
    } catch (error) {
      console.error('Cleanup error:', error);
    }
  };

  // Get state display info
  const getStateDisplay = () => {
    switch (state) {
      case 'connecting': return { text: t.connecting, color: 'text-blue-500' };
      case 'listening': return { text: t.listening, color: 'text-green-500' };
      case 'processing': return { text: t.processing, color: 'text-yellow-500' };
      case 'speaking': return { text: t.speaking, color: 'text-purple-500' };
      case 'error': return { text: t.errorTitle, color: 'text-red-500' };
      default: return { text: t.tapToSpeak, color: 'text-muted-foreground' };
    }
  };

  const stateDisplay = getStateDisplay();

  if (!isOpen) return null;

  return (
    <Card className="fixed inset-4 md:right-6 md:left-auto md:w-96 md:h-[600px] shadow-card z-50 bg-white/95 backdrop-blur-sm animate-slide-up">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b bg-gradient-trust text-white rounded-t-lg">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-gray-500'}`}>
            <Mic className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold">{t.title}</h3>
            <p className="text-xs opacity-90">{stateDisplay.text}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleMute}
            className="text-white hover:bg-white/20 h-8 w-8"
            disabled={!isConnected}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </Button>
          
          {onClose && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="text-white hover:bg-white/20 h-8 w-8"
            >
              <PhoneOff className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-col h-[500px]">
        {/* Error Display */}
        {error && (
          <div className="p-4 bg-red-50 border-b border-red-200">
            <div className="flex items-center gap-2 text-red-700">
              <AlertCircle className="w-4 h-4" />
              <span className="text-sm font-medium">{error}</span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setError(null)}
              className="mt-2 text-red-700 border-red-300"
            >
              {t.reconnect}
            </Button>
          </div>
        )}

        {/* Conversation Display */}
        <div className="flex-1 p-4 overflow-y-auto space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] p-3 rounded-lg ${
                  message.type === 'user'
                    ? 'bg-primary text-white rounded-br-none'
                    : 'bg-muted rounded-bl-none'
                }`}
              >
                <p className="text-sm">{message.text}</p>
                <p className="text-xs opacity-70 mt-1">
                  {message.timestamp.toLocaleTimeString()}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Controls */}
        <div className="p-4 border-t bg-gradient-card">
          {!isConnected ? (
            <Button
              variant="hero"
              size="lg"
              onClick={startConversation}
              disabled={state === 'connecting'}
              className="w-full"
            >
              <Phone className="w-4 h-4 mr-2" />
              {state === 'connecting' ? t.connecting : t.startCall}
            </Button>
          ) : (
            <div className="space-y-3">
              {/* Mute Button */}
              <div className="flex justify-center">
                <Button
                  variant={isMuted ? 'destructive' : 'default'}
                  size="lg"
                  onClick={toggleMute}
                  disabled={state === 'connecting' || state === 'error'}
                  className={`w-20 h-20 rounded-full ${
                    state === 'listening' ? 'animate-pulse' : ''
                  }`}
                >
                  {isMuted ? (
                    <MicOff className="w-8 h-8" />
                  ) : (
                    <Mic className="w-8 h-8" />
                  )}
                </Button>
              </div>

              {/* Status and Controls */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge 
                    variant="secondary" 
                    className={stateDisplay.color}
                  >
                    {stateDisplay.text}
                  </Badge>
                </div>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={endConversation}
                >
                  <PhoneOff className="w-4 h-4 mr-2" />
                  {t.endCall}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}