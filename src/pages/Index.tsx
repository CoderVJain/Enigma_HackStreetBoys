import { useState } from "react";
import heroImage from "@/assets/hero-trustwise.jpg";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { OnboardingFlow } from "@/components/OnboardingFlow";
import { Dashboard } from "@/components/Dashboard";
import { ChatBot } from "@/components/ChatBot";
import { LanguageToggle } from "@/components/LanguageToggle";
import { TipsCarousel } from "@/components/TipsCarousel";
import { JourneyRoadmap } from "@/components/JourneyRoadmap";
import { CommunityStories } from "@/components/CommunityStories";
import { ScenarioChallenges } from "@/components/ScenarioChallenges";
import { TrendingUp, Shield, Users, Award, Mic, Volume2 } from "lucide-react";

const Index = () => {
  const [currentView, setCurrentView] = useState<"hero" | "onboarding" | "dashboard">("hero");
  const [language, setLanguage] = useState<"en" | "hi">("en");

  const content = {
    en: {
      heroTitle: "Your Journey to Financial Freedom Starts Here",
      heroSubtitle: "TrustWise makes financial literacy simple, inclusive, and rewarding. Build healthy money habits with personalized guidance designed for everyone.",
      getStarted: "Start Your Financial Journey",
      learnMore: "Learn More",
      trustText: "We don't store your data. Your privacy is our priority.",
      features: [
        { icon: TrendingUp, title: "Smart Budgeting", desc: "AI-powered insights for your spending" },
        { icon: Shield, title: "Safe & Secure", desc: "Bank-level security for your peace of mind" },
        { icon: Users, title: "Community Support", desc: "Learn from peers in your income group" },
        { icon: Award, title: "Achieve Goals", desc: "Gamified rewards for financial milestones" },
      ]
    },
    hi: {
      heroTitle: "आपकी वित्तीय स्वतंत्रता की यात्रा यहाँ शुरू होती है",
      heroSubtitle: "TrustWise वित्तीय साक्षरता को सरल, समावेशी और फायदेमंद बनाता है। व्यक्तिगत मार्गदर्शन के साथ स्वस्थ पैसे की आदतें बनाएं।",
      getStarted: "अपनी वित्तीय यात्रा शुरू करें",
      learnMore: "और जानें",
      trustText: "हम आपका डेटा स्टोर नहीं करते। आपकी गोपनीयता हमारी प्राथमिकता है।",
      features: [
        { icon: TrendingUp, title: "स्मार्ट बजटिंग", desc: "आपके खर्च के लिए AI-संचालित अंतर्दृष्टि" },
        { icon: Shield, title: "सुरक्षित", desc: "आपकी मानसिक शांति के लिए बैंक-स्तरीय सुरक्षा" },
        { icon: Users, title: "समुदायिक सहायता", desc: "अपने आय समूह में साथियों से सीखें" },
        { icon: Award, title: "लक्ष्य हासिल करें", desc: "वित्तीय मील के पत्थर के लिए गेमिफाइड रिवार्ड्स" },
      ]
    }
  };

  const t = content[language];

  if (currentView === "onboarding") {
    return <OnboardingFlow language={language} onComplete={() => setCurrentView("dashboard")} />;
  }

  if (currentView === "dashboard") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-primary-light/10 to-secondary-light/10">
        <div className="container mx-auto px-4 py-8 space-y-8">
          <LanguageToggle language={language} onLanguageChange={setLanguage} />
          <Dashboard language={language} />
          
          <div className="grid lg:grid-cols-2 gap-8">
            <div className="space-y-8">
              <TipsCarousel language={language} />
              <ScenarioChallenges language={language} />
            </div>
            <div className="space-y-8">
              <JourneyRoadmap language={language} />
              <CommunityStories language={language} />
              <ChatBot language={language} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary-light/10 to-secondary-light/10">
      {/* Language Toggle */}
      <LanguageToggle language={language} onLanguageChange={setLanguage} />

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="container mx-auto px-4 py-20">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="space-y-8 animate-fade-in">
              <div className="space-y-6">
                <h1 className="text-4xl lg:text-6xl font-bold leading-tight">
                  <span className="bg-gradient-trust bg-clip-text text-transparent">
                    {t.heroTitle}
                  </span>
                </h1>
                <p className="text-xl text-muted-foreground leading-relaxed">
                  {t.heroSubtitle}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  variant="hero" 
                  size="xl"
                  onClick={() => setCurrentView("onboarding")}
                  className="animate-pulse-glow"
                >
                  {t.getStarted}
                </Button>
                <Button variant="minimal" size="xl">
                  {t.learnMore}
                </Button>
              </div>

              {/* Trust Badge */}
              <div className="flex items-center gap-3 p-4 bg-gradient-card rounded-lg border border-primary/10">
                <Shield className="text-primary w-5 h-5" />
                <span className="text-sm text-muted-foreground">{t.trustText}</span>
              </div>

              {/* Voice Features */}
              <div className="flex gap-4">
                <div className="flex items-center gap-2 px-4 py-2 bg-secondary/10 rounded-full">
                  <Mic className="w-4 h-4 text-secondary" />
                  <span className="text-sm font-medium">Voice Input</span>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 bg-accent/10 rounded-full">
                  <Volume2 className="w-4 h-4 text-accent" />
                  <span className="text-sm font-medium">Audio Support</span>
                </div>
              </div>
            </div>

            {/* Right Image */}
            <div className="relative animate-scale-in">
              <div className="absolute inset-0 bg-gradient-trust rounded-3xl blur-3xl opacity-20"></div>
              <img 
                src={heroImage} 
                alt="TrustWise Financial Platform" 
                className="relative rounded-3xl shadow-card w-full h-auto"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gradient-card">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">
              Everything You Need for Financial Success
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Comprehensive tools designed to make financial literacy accessible to everyone
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {t.features.map((feature, index) => (
              <Card 
                key={index}
                className="p-6 text-center card-hover bg-gradient-card border-primary/10"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="w-12 h-12 bg-gradient-trust rounded-full flex items-center justify-center mx-auto mb-4">
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Chat Bot */}
      <ChatBot language={language} />
    </div>
  );
};

export default Index;