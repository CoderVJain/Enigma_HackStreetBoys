import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { FinancialHealthScore } from "@/components/FinancialHealthScore";
import { TipsCarousel } from "@/components/TipsCarousel";
import { SmartInsights } from "@/components/SmartInsights";
import DemoControls from "@/components/DemoControls";
import { 
  TrendingUp, 
  Users, 
  Target, 
  PieChart, 
  BarChart3,
  ArrowUp,
  ArrowDown,
  Settings,
  Home
} from "lucide-react";

interface DashboardProps {
  language: "en" | "hi";
}

export function Dashboard({ language }: DashboardProps) {
  // Remove static health score - let the component calculate it dynamically

  const content = {
    en: {
      dashboard: "Financial Dashboard",
      healthScore: "Your Financial Health Score",
      budget: "Budget Visualization",
      community: "Community Comparison",
      progress: "Progress Tracker",
      insights: "Personalized Insights",
      expenses: "Expenses",
      savings: "Savings", 
      investments: "Investments",
      vspeers: "You vs Peers",
      savingsGoal: "Savings Goal Progress",
      backToHome: "Back to Home",
      budgetDesc: "This month's spending breakdown",
      communityDesc: "Compare with similar income group",
      progressDesc: "40% complete towards your goal",
      tip1: "Save 10% more to hit Silver level in 2 months",
      tip2: "Switch to recurring deposit for faster goal achievement",
      tip3: "90% of peers in your group invest in SIPs"
    },
    hi: {
      dashboard: "वित्तीय डैशबोर्ड",
      healthScore: "आपका वित्तीय स्वास्थ्य स्कोर",
      budget: "बजट विज़ुअलाइज़ेशन",
      community: "समुदायिक तुलना",
      progress: "प्रगति ट्रैकर",
      insights: "व्यक्तिगत अंतर्दृष्टि",
      expenses: "खर्चे",
      savings: "बचत",
      investments: "निवेश",
      vspeers: "आप बनाम साथी",
      savingsGoal: "बचत लक्ष्य प्रगति",
      backToHome: "होम पर वापस",
      budgetDesc: "इस महीने का खर्च विवरण",
      communityDesc: "समान आय समूह के साथ तुलना करें",
      progressDesc: "आपके लक्ष्य की ओर 40% पूर्ण",
      tip1: "2 महीने में सिल्वर स्तर पाने के लिए 10% अधिक बचत करें",
      tip2: "तेज़ लक्ष्य उपलब्धि के लिए आवर्ती जमा पर स्विच करें",
      tip3: "आपके समूह में 90% साथी SIP में निवेश करते हैं"
    }
  };

  const t = content[language];

  // Mock data
  const budgetData = [
    { category: t.expenses, value: 60, color: "health-poor" },
    { category: t.savings, value: 25, color: "health-good" },
    { category: t.investments, value: 15, color: "health-excellent" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary-light/5 to-secondary-light/5">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm shadow-soft sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-primary">{t.dashboard}</h1>
              <p className="text-sm text-muted-foreground">Welcome back! Here's your financial overview</p>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon">
                <Settings className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="sm">
                <Home className="w-4 h-4 mr-2" />
                {t.backToHome}
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 space-y-8">
        {/* Financial Health Score */}
        <FinancialHealthScore language={language} />
        
        {/* Smart Insights */}
        <SmartInsights language={language} />

        {/* Core Cards */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Budget Visualization */}
          <Card className="p-6 bg-gradient-card shadow-soft card-hover">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-primary/10 rounded-lg">
                <PieChart className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">{t.budget}</h3>
                <p className="text-sm text-muted-foreground">{t.budgetDesc}</p>
              </div>
            </div>

            <div className="space-y-4">
              {budgetData.map((item, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">{item.category}</span>
                    <span className="text-sm font-semibold">{item.value}%</span>
                  </div>
                  <Progress value={item.value} className="h-2" />
                </div>
              ))}
            </div>
          </Card>

          {/* Community Comparison */}
          <Card className="p-6 bg-gradient-card shadow-soft card-hover">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-secondary/10 rounded-lg">
                <BarChart3 className="w-5 h-5 text-secondary" />
              </div>
              <div>
                <h3 className="font-semibold">{t.community}</h3>
                <p className="text-sm text-muted-foreground">{t.communityDesc}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">₹25,000</div>
                <div className="text-sm text-muted-foreground">{t.vspeers}</div>
              </div>
              
              <div className="flex justify-between items-center p-3 bg-secondary/5 rounded-lg">
                <span className="text-sm">Savings Rate</span>
                <div className="flex items-center gap-1">
                  <ArrowUp className="w-4 h-4 text-health-good" />
                  <span className="text-sm font-semibold text-health-good">+5%</span>
                </div>
              </div>
            </div>
          </Card>

          {/* Progress Tracker */}
          <Card className="p-6 bg-gradient-card shadow-soft card-hover">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-accent/10 rounded-lg">
                <Target className="w-5 h-5 text-accent" />
              </div>
              <div>
                <h3 className="font-semibold">{t.progress}</h3>
                <p className="text-sm text-muted-foreground">{t.progressDesc}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="text-center">
                <div className="text-2xl font-bold">₹20,000</div>
                <div className="text-sm text-muted-foreground">of ₹50,000 goal</div>
              </div>
              
              <Progress value={40} className="h-3" />
              
              <div className="text-center">
                <Badge variant="secondary" className="bg-accent/10 text-accent">
                  40% Complete
                </Badge>
              </div>
            </div>
          </Card>
        </div>

        {/* Personalized Insights */}
        <Card className="p-6 bg-gradient-success/5 border-secondary/20">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-secondary" />
            {t.insights}
          </h3>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="p-4 bg-white/60 rounded-lg">
              <p className="text-sm font-medium text-secondary">{t.tip1}</p>
            </div>
            <div className="p-4 bg-white/60 rounded-lg">
              <p className="text-sm font-medium text-secondary">{t.tip2}</p>
            </div>
            <div className="p-4 bg-white/60 rounded-lg">
              <p className="text-sm font-medium text-secondary">{t.tip3}</p>
            </div>
          </div>
        </Card>

        {/* Tips Carousel */}
        <TipsCarousel language={language} />
      </main>
      
      {/* Demo Controls for Presentation */}
      <DemoControls />
    </div>
  );
}