import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Mic, User, Target, Utensils, Home, Car, Plane } from "lucide-react";

interface OnboardingFlowProps {
  language: "en" | "hi";
  onComplete: () => void;
}

export function OnboardingFlow({ language, onComplete }: OnboardingFlowProps) {
  const [step, setStep] = useState(1);
  const [income, setIncome] = useState([25000]);
  const [expenses, setExpenses] = useState<string[]>([]);
  const [savingsGoal, setSavingsGoal] = useState("");

  const content = {
    en: {
      step1Title: "Tell us about yourself",
      step1Subtitle: "Help us personalize your financial journey",
      incomeLabel: "Monthly Income (₹)",
      expenseLabel: "Select your main expenses",
      step2Title: "Choose your preferences",
      step2Subtitle: "We'll make TrustWise work better for you",
      savingsLabel: "Savings Goal (₹)",
      voiceNote: "Speak your details (optional)",
      nextStep: "Continue",
      getStarted: "Start My Journey",
      expenses: [
        { id: "food", label: "Food & Dining", icon: Utensils },
        { id: "rent", label: "Rent & Utilities", icon: Home },
        { id: "transport", label: "Transport", icon: Car },
        { id: "lifestyle", label: "Lifestyle", icon: User },
        { id: "travel", label: "Travel", icon: Plane },
      ]
    },
    hi: {
      step1Title: "हमें अपने बारे में बताएं",
      step1Subtitle: "अपनी वित्तीय यात्रा को व्यक्तिगत बनाने में हमारी मदद करें",
      incomeLabel: "मासिक आय (₹)",
      expenseLabel: "अपने मुख्य खर्चे चुनें",
      step2Title: "अपनी प्राथमिकताएं चुनें",
      step2Subtitle: "हम TrustWise को आपके लिए बेहतर बनाएंगे",
      savingsLabel: "बचत का लक्ष्य (₹)",
      voiceNote: "अपना विवरण बोलें (वैकल्पिक)",
      nextStep: "आगे बढ़ें",
      getStarted: "अपनी यात्रा शुरू करें",
      expenses: [
        { id: "food", label: "भोजन और डाइनिंग", icon: Utensils },
        { id: "rent", label: "किराया और उपयोगिताएं", icon: Home },
        { id: "transport", label: "परिवहन", icon: Car },
        { id: "lifestyle", label: "जीवनशैली", icon: User },
        { id: "travel", label: "यात्रा", icon: Plane },
      ]
    }
  };

  const t = content[language];

  const toggleExpense = (expenseId: string) => {
    setExpenses(prev => 
      prev.includes(expenseId) 
        ? prev.filter(id => id !== expenseId)
        : [...prev, expenseId]
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary-light/10 to-secondary-light/10 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl p-8 bg-gradient-card shadow-card">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium">Step {step} of 2</span>
            <span className="text-sm text-muted-foreground">{step === 1 ? "50%" : "100%"}</span>
          </div>
          <div className="w-full bg-muted rounded-full h-2">
            <div 
              className="bg-gradient-trust h-2 rounded-full transition-all duration-300"
              style={{ width: step === 1 ? "50%" : "100%" }}
            />
          </div>
        </div>

        {step === 1 ? (
          <div className="space-y-8 animate-fade-in">
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-bold">{t.step1Title}</h2>
              <p className="text-muted-foreground">{t.step1Subtitle}</p>
            </div>

            {/* Income Slider */}
            <div className="space-y-4">
              <Label className="text-lg font-semibold">{t.incomeLabel}</Label>
              <div className="px-4">
                <Slider
                  value={income}
                  onValueChange={setIncome}
                  max={100000}
                  min={5000}
                  step={1000}
                  className="w-full"
                />
                <div className="flex justify-between text-sm text-muted-foreground mt-2">
                  <span>₹5,000</span>
                  <span className="font-semibold text-primary">₹{income[0].toLocaleString()}</span>
                  <span>₹1,00,000+</span>
                </div>
              </div>
            </div>

            {/* Expense Categories */}
            <div className="space-y-4">
              <Label className="text-lg font-semibold">{t.expenseLabel}</Label>
              <div className="grid grid-cols-2 gap-3">
                {t.expenses.map((expense) => (
                  <Button
                    key={expense.id}
                    variant={expenses.includes(expense.id) ? "default" : "outline"}
                    className="h-auto p-4 justify-start gap-3"
                    onClick={() => toggleExpense(expense.id)}
                  >
                    <expense.icon className="w-5 h-5" />
                    <span className="text-sm">{expense.label}</span>
                  </Button>
                ))}
              </div>
            </div>

            <Button 
              variant="hero" 
              size="lg" 
              className="w-full"
              onClick={() => setStep(2)}
            >
              {t.nextStep}
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        ) : (
          <div className="space-y-8 animate-fade-in">
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-bold">{t.step2Title}</h2>
              <p className="text-muted-foreground">{t.step2Subtitle}</p>
            </div>

            {/* Savings Goal */}
            <div className="space-y-4">
              <Label className="text-lg font-semibold">{t.savingsLabel}</Label>
              <Input
                type="number"
                placeholder="50000"
                value={savingsGoal}
                onChange={(e) => setSavingsGoal(e.target.value)}
                className="text-lg h-12"
              />
            </div>

            {/* Voice Input Mock */}
            <div className="p-6 bg-gradient-to-r from-secondary/10 to-accent/10 rounded-lg border border-secondary/20">
              <div className="flex items-center gap-3 mb-3">
                <Mic className="w-5 h-5 text-secondary" />
                <span className="font-medium">{t.voiceNote}</span>
              </div>
              <p className="text-sm text-muted-foreground">
                {language === "en" 
                  ? "Try saying: \"My income is 25,000 rupees, I want to save 50,000 for my goal\""
                  : "कहें: \"मेरी आय 25,000 रुपए है, मैं अपने लक्ष्य के लिए 50,000 बचाना चाहता हूं\""
                }
              </p>
            </div>

            <Button 
              variant="success" 
              size="lg" 
              className="w-full"
              onClick={onComplete}
            >
              {t.getStarted}
              <Target className="w-4 h-4" />
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}