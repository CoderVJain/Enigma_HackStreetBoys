import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { TrendingUp, AlertTriangle, CheckCircle, Target } from "lucide-react";
import { financialJourneyService } from "../services/financialJourneyService";

interface FinancialHealthScoreProps {
  score?: number; // Make score optional since we'll calculate it dynamically
  language: "en" | "hi";
}

export function FinancialHealthScore({ score: propScore, language }: FinancialHealthScoreProps) {
  const [currentScore, setCurrentScore] = useState(propScore || 45); // Start lower for animation
  const [animatedScore, setAnimatedScore] = useState(0);
  const [savingsRate, setSavingsRate] = useState(65);
  const [budgetControl, setBudgetControl] = useState(45);
  const [goalProgress, setGoalProgress] = useState(75);
  const [lastUpdate, setLastUpdate] = useState(Date.now());

  // Dynamic score calculation based on user progress
  const calculateDynamicScore = () => {
    const userProgress = financialJourneyService.getUserProgress();
    const stages = financialJourneyService.getStages();
    
    let baseScore = 30; // Minimum score
    
    // Journey progress contribution (40 points max)
    const journeyScore = (userProgress.totalProgress / 100) * 40;
    
    // Points and badges contribution (20 points max)
    const achievementScore = Math.min((userProgress.totalPoints / 1000) * 20, 20);
    
    // Stage completion bonus (10 points max)
    const completedStages = stages.filter(s => s.completed).length;
    const stageScore = (completedStages / stages.length) * 10;
    
    const totalScore = Math.round(baseScore + journeyScore + achievementScore + stageScore);
    return Math.min(totalScore, 100);
  };

  // Simulate real-time data updates
  const updateMetrics = () => {
    const userProgress = financialJourneyService.getUserProgress();
    const now = Date.now();
    const timeDiff = now - lastUpdate;
    
    // Update metrics based on user activity
    if (userProgress.totalProgress > 0) {
      setSavingsRate(Math.min(85, 65 + (userProgress.totalProgress * 0.2)));
      setBudgetControl(Math.min(80, 45 + (userProgress.totalPoints * 0.01)));
      setGoalProgress(Math.min(95, 75 + (userProgress.badges.length * 5)));
    }
    
    // Add small random fluctuations to make it feel alive
    if (timeDiff > 5000) { // Update every 5 seconds
      setSavingsRate(prev => Math.max(60, Math.min(90, prev + (Math.random() - 0.5) * 3)));
      setBudgetControl(prev => Math.max(40, Math.min(85, prev + (Math.random() - 0.5) * 2)));
      setGoalProgress(prev => Math.max(70, Math.min(95, prev + (Math.random() - 0.5) * 2)));
      setLastUpdate(now);
    }
  };

  useEffect(() => {
    // Calculate initial score
    const dynamicScore = propScore || calculateDynamicScore();
    setCurrentScore(dynamicScore);
    
    // Animate score counting up
    let startTime = Date.now();
    const duration = 2000; // 2 seconds animation
    
    const animateScore = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Eased animation
      const easedProgress = 1 - Math.pow(1 - progress, 3);
      const displayScore = Math.round(easedProgress * dynamicScore);
      
      setAnimatedScore(displayScore);
      
      if (progress < 1) {
        requestAnimationFrame(animateScore);
      }
    };
    
    requestAnimationFrame(animateScore);
    
    // Set up real-time updates
    const interval = setInterval(updateMetrics, 3000);
    
    // Listen for journey updates
    const handleJourneyUpdate = () => {
      const newScore = calculateDynamicScore();
      if (newScore !== currentScore) {
        setCurrentScore(newScore);
        setAnimatedScore(newScore);
      }
    };
    
    financialJourneyService.on('stageCompleted', handleJourneyUpdate);
    financialJourneyService.on('lessonCompleted', handleJourneyUpdate);
    financialJourneyService.on('quizCompleted', handleJourneyUpdate);
    
    return () => {
      clearInterval(interval);
      financialJourneyService.off('stageCompleted', handleJourneyUpdate);
      financialJourneyService.off('lessonCompleted', handleJourneyUpdate);
      financialJourneyService.off('quizCompleted', handleJourneyUpdate);
    };
  }, [propScore]);

  const score = animatedScore;
  const content = {
    en: {
      title: "Your Financial Health Score",
      excellent: "Excellent",
      good: "Good", 
      fair: "Fair",
      poor: "Poor",
      scoreDescription: {
        excellent: "Outstanding! You're financially secure with great habits.",
        good: "Great job! You're on track with minor improvements needed.",
        fair: "You're doing okay but there's room for significant improvement.", 
        poor: "Let's work together to build better financial habits."
      }
    },
    hi: {
      title: "आपका वित्तीय स्वास्थ्य स्कोर",
      excellent: "उत्कृष्ट",
      good: "अच्छा",
      fair: "ठीक",
      poor: "कमज़ोर", 
      scoreDescription: {
        excellent: "शानदार! आप वित्तीय रूप से सुरक्षित हैं और आपकी आदतें बेहतरीन हैं।",
        good: "बहुत बढ़िया! आप सही रास्ते पर हैं, थोड़ा सुधार की जरूरत है।",
        fair: "आप ठीक कर रहे हैं लेकिन काफी सुधार की गुंजाइश है।",
        poor: "आइए मिलकर बेहतर वित्तीय आदतें बनाएं।"
      }
    }
  };

  const t = content[language];

  const getScoreLevel = (score: number) => {
    if (score >= 85) return "excellent";
    if (score >= 70) return "good"; 
    if (score >= 50) return "fair";
    return "poor";
  };

  const getScoreColor = (score: number) => {
    if (score >= 85) return "health-excellent";
    if (score >= 70) return "health-good";
    if (score >= 50) return "health-fair";
    return "health-poor";
  };

  const getScoreIcon = (score: number) => {
    if (score >= 85) return CheckCircle;
    if (score >= 70) return TrendingUp;
    if (score >= 50) return Target;
    return AlertTriangle;
  };

  const scoreLevel = getScoreLevel(score);
  const scoreColor = getScoreColor(score);
  const ScoreIcon = getScoreIcon(score);

  return (
    <Card className="p-8 bg-gradient-card shadow-card">
      <div className="text-center space-y-6">
        <h2 className="text-2xl font-bold">{t.title}</h2>
        
        {/* Circular Score Display */}
        <div className="relative w-48 h-48 mx-auto">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
            {/* Background Circle */}
            <circle
              cx="50"
              cy="50"
              r="45"
              stroke="hsl(var(--muted))"
              strokeWidth="8"
              fill="none"
            />
            {/* Progress Circle */}
            <circle
              cx="50"
              cy="50"
              r="45"
              stroke={`hsl(var(--${scoreColor}))`}
              strokeWidth="8"
              fill="none"
              strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 45}`}
              strokeDashoffset={`${2 * Math.PI * 45 * (1 - score / 100)}`}
              className="transition-all duration-1000 ease-out animate-fade-in"
            />
          </svg>
          
          {/* Score Text in Center */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className={`w-12 h-12 rounded-full bg-${scoreColor} flex items-center justify-center mb-2 transition-all duration-500 ${
              score > 0 ? 'animate-pulse' : ''
            }`}>
              <ScoreIcon className="w-6 h-6 text-white" />
            </div>
            <div className={`text-4xl font-bold transition-all duration-300 ${
              score >= 85 ? 'text-health-excellent' : 
              score >= 70 ? 'text-health-good' : 
              score >= 50 ? 'text-health-fair' : 'text-health-poor'
            }`}>
              {score}
            </div>
            <div className="text-sm text-muted-foreground">/ 100</div>
            {score > 0 && animatedScore < currentScore && (
              <div className="absolute -bottom-2 text-xs text-primary animate-bounce">
                ↑ {language === 'en' ? 'Updating...' : 'अपडेट हो रहा...'}
              </div>
            )}
          </div>
        </div>

        {/* Score Level Badge */}
        <Badge 
          variant="secondary" 
          className={`text-lg px-4 py-2 bg-${scoreColor}/10 text-${scoreColor} border-${scoreColor}/20`}
        >
          {t[scoreLevel as "excellent" | "good" | "fair" | "poor"]}
        </Badge>

        {/* Score Description */}
        <p className="text-muted-foreground max-w-md mx-auto">
          {t.scoreDescription[scoreLevel as "excellent" | "good" | "fair" | "poor"]}
        </p>

        {/* Progress Breakdown */}
        <div className="grid grid-cols-3 gap-4 text-center pt-4">
          <div className="space-y-2">
            <div className={`text-2xl font-bold transition-all duration-500 ${
              savingsRate >= 80 ? 'text-health-excellent' : 
              savingsRate >= 65 ? 'text-health-good' : 
              savingsRate >= 45 ? 'text-health-fair' : 'text-health-poor'
            }`}>
              {Math.round(savingsRate)}%
            </div>
            <div className="text-xs text-muted-foreground">
              {language === 'en' ? 'Savings Rate' : 'बचत दर'}
            </div>
          </div>
          <div className="space-y-2">
            <div className={`text-2xl font-bold transition-all duration-500 ${
              budgetControl >= 75 ? 'text-health-excellent' : 
              budgetControl >= 60 ? 'text-health-good' : 
              budgetControl >= 40 ? 'text-health-fair' : 'text-health-poor'
            }`}>
              {Math.round(budgetControl)}%
            </div>
            <div className="text-xs text-muted-foreground">
              {language === 'en' ? 'Budget Control' : 'बजट नियंत्रण'}
            </div>
          </div>
          <div className="space-y-2">
            <div className={`text-2xl font-bold transition-all duration-500 ${
              goalProgress >= 85 ? 'text-health-excellent' : 
              goalProgress >= 70 ? 'text-health-good' : 
              goalProgress >= 50 ? 'text-health-fair' : 'text-health-poor'
            }`}>
              {Math.round(goalProgress)}%
            </div>
            <div className="text-xs text-muted-foreground">
              {language === 'en' ? 'Goal Progress' : 'लक्ष्य प्रगति'}
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}