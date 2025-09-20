import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { MessageCircle, X, Send, Bot, User, Mic, MicOff } from "lucide-react";
import { VoiceChat } from "@/components/VoiceChat";

interface ChatBotProps {
  language: "en" | "hi";
}

export function ChatBot({ language }: ChatBotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isVoiceMode, setIsVoiceMode] = useState(false);
  const [messages, setMessages] = useState<Array<{ type: "bot" | "user", content: string }>>([]);
  const [input, setInput] = useState("");

  const content = {
    en: {
      title: "TrustWise Assistant",
      placeholder: "Ask about saving, investing, budgeting...",
      send: "Send",
      quickQuestions: [
        "How can I save ₹1,000 more this month?",
        "What's the safest way to invest ₹500?", 
        "What does my Financial Health Score mean?",
        "How do I improve my savings rate?",
        "Show me investment options for beginners"
      ],
      welcome: "Hello! I'm your financial assistant. How can I help you achieve your financial goals today?"
    },
    hi: {
      title: "TrustWise सहायक",
      placeholder: "बचत, निवेश, बजटिंग के बारे में पूछें...",
      send: "भेजें",
      quickQuestions: [
        "मैं इस महीने ₹1,000 और कैसे बचा सकता हूं?",
        "₹500 निवेश करने का सबसे सुरक्षित तरीका क्या है?",
        "मेरे वित्तीय स्वास्थ्य स्कोर का क्या मतलब है?",
        "मैं अपनी बचत दर कैसे सुधारूं?",
        "शुरुआती लोगों के लिए निवेश विकल्प दिखाएं"
      ],
      welcome: "नमस्ते! मैं आपका वित्तीय सहायक हूं। आज मैं आपके वित्तीय लक्ष्यों को प्राप्त करने में कैसे मदद कर सकता हूं?"
    }
  };

  const t = content[language];

  const sendMessage = () => {
    if (!input.trim()) return;
    
    setMessages(prev => [...prev, { type: "user", content: input }]);
    
    // Mock bot response
    setTimeout(() => {
      const responses = [
        "Based on your spending pattern, I suggest setting aside ₹500 every Friday. This could help you reach Silver Saver status in 2 months!",
        "For safe investments, consider starting with SIP in index funds. They offer good returns with lower risk.",
        "Your Financial Health Score of 72 is Good! It means you're managing money well but have room for improvement.",
        "Try the 50-30-20 rule: 50% needs, 30% wants, 20% savings and investments."
      ];
      const randomResponse = responses[Math.floor(Math.random() * responses.length)];
      setMessages(prev => [...prev, { type: "bot", content: randomResponse }]);
    }, 1000);

    setInput("");
  };

  const handleQuickQuestion = (question: string) => {
    setInput(question);
    sendMessage();
  };

  if (!isOpen) {
    return (
      <Button
        variant="hero"
        size="icon"
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full shadow-glow animate-pulse-glow z-50"
        onClick={() => setIsOpen(true)}
      >
        <MessageCircle className="w-6 h-6" />
      </Button>
    );
  }

  // Show voice chat if in voice mode
  if (isVoiceMode) {
    return (
      <VoiceChat 
        language={language} 
        onClose={() => {
          setIsVoiceMode(false);
          setIsOpen(false);
        }}
        isOpen={true}
      />
    );
  }

  return (
    <Card className="fixed bottom-6 right-6 w-96 h-[500px] shadow-card z-50 bg-white/95 backdrop-blur-sm animate-slide-up">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b bg-gradient-trust text-white rounded-t-lg">
        <div className="flex items-center gap-2">
          <Bot className="w-5 h-5" />
          <span className="font-semibold">{t.title}</span>
        </div>
        
        <div className="flex items-center gap-2">
          {/* Voice Mode Toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsVoiceMode(true)}
            className="text-white hover:bg-white/20 h-8 w-8"
            title="Switch to Voice Mode"
          >
            <Mic className="w-4 h-4" />
          </Button>
          
          {/* Close Button */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsOpen(false)}
            className="text-white hover:bg-white/20 h-8 w-8"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex flex-col h-[400px]">
        <div className="flex-1 p-4 overflow-y-auto space-y-4">
          {messages.length === 0 ? (
            <div className="space-y-4">
              {/* Welcome Message */}
              <div className="flex gap-2">
                <div className="w-8 h-8 rounded-full bg-gradient-trust flex items-center justify-center">
                  <Bot className="w-4 h-4 text-white" />
                </div>
                <div className="bg-muted p-3 rounded-lg rounded-tl-none max-w-[80%]">
                  <p className="text-sm">{t.welcome}</p>
                </div>
              </div>

              {/* Quick Questions */}
              <div className="space-y-2">
                {t.quickQuestions.map((question, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    size="sm"
                    className="w-full justify-start text-left h-auto p-2 text-xs"
                    onClick={() => handleQuickQuestion(question)}
                  >
                    {question}
                  </Button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((message, index) => (
              <div 
                key={index} 
                className={`flex gap-2 ${message.type === "user" ? "flex-row-reverse" : ""}`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  message.type === "user" 
                    ? "bg-primary" 
                    : "bg-gradient-trust"
                }`}>
                  {message.type === "user" ? (
                    <User className="w-4 h-4 text-white" />
                  ) : (
                    <Bot className="w-4 h-4 text-white" />
                  )}
                </div>
                <div className={`p-3 rounded-lg max-w-[80%] ${
                  message.type === "user" 
                    ? "bg-primary text-white rounded-tr-none" 
                    : "bg-muted rounded-tl-none"
                }`}>
                  <p className="text-sm">{message.content}</p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Input Area */}
        <div className="p-4 border-t bg-gradient-card">
          <div className="flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.placeholder}
              onKeyPress={(e) => e.key === "Enter" && sendMessage()}
              className="flex-1"
            />
            <Button variant="default" size="icon" onClick={sendMessage}>
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}