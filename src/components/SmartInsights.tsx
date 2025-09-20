import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  Lightbulb, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle, 
  Target,
  Calendar,
  DollarSign,
  Zap,
  Bell
} from "lucide-react";
import { financialJourneyService } from "../services/financialJourneyService";

interface SmartInsightsProps {
  language: "en" | "hi";
}

export function SmartInsights({ language }: SmartInsightsProps) {
  const [insights, setInsights] = useState<any[]>([]);
  const [activeInsight, setActiveInsight] = useState(0);

  const generateSmartInsights = () => {
    const userProgress = financialJourneyService.getUserProgress();
    const stages = financialJourneyService.getStages();
    
    const insightsList = [];

    // Generate insights based on user progress
    if (userProgress.totalProgress < 25) {
      insightsList.push({
        type: "opportunity",
        icon: Lightbulb,
        color: "text-blue-500",
        bgColor: "bg-blue-50",
        title: language === 'en' ? "Start Your Journey" : "अपनी यात्रा शुरू करें",
        description: language === 'en' 
          ? "Complete your first lesson to boost your financial health score by 15 points!"
          : "अपना पहला पाठ पूरा करके अपना वित्तीय स्वास्थ्य स्कोर 15 अंक बढ़ाएं!",
        action: language === 'en' ? "Start Learning" : "सीखना शुरू करें",
        progress: 0
      });
    }

    if (userProgress.badges.length === 0) {
      insightsList.push({
        type: "achievement",
        icon: Target,
        color: "text-purple-500",
        bgColor: "bg-purple-50",
        title: language === 'en' ? "Earn Your First Badge" : "अपना पहला बैज अर्जित करें",
        description: language === 'en'
          ? "Complete any quiz with 70%+ score to earn your first achievement badge!"
          : "70%+ स्कोर के साथ कोई भी क्विज़ पूरी करके अपना पहला उपलब्धि बैज अर्जित करें!",
        action: language === 'en' ? "Take Quiz" : "क्विज़ लें",
        progress: 0
      });
    }

    if (userProgress.totalPoints < 100) {
      insightsList.push({
        type: "progress",
        icon: TrendingUp,
        color: "text-green-500",
        bgColor: "bg-green-50",
        title: language === 'en' ? "Points Milestone" : "अंक मील का पत्थर",
        description: language === 'en'
          ? `You need ${100 - userProgress.totalPoints} more points to reach Bronze level!`
          : `ब्रॉन्ज़ स्तर तक पहुंचने के लिए आपको ${100 - userProgress.totalPoints} और अंक चाहिए!`,
        action: language === 'en' ? "Continue" : "जारी रखें",
        progress: userProgress.totalPoints
      });
    }

    // Smart recommendations based on incomplete stages
    const incompleteLessons = stages
      .filter(stage => stage.unlocked && !stage.completed)
      .flatMap(stage => stage.lessons.filter(lesson => !lesson.completed));

    if (incompleteLessons.length > 0) {
      const nextLesson = incompleteLessons[0];
      insightsList.push({
        type: "recommendation",
        icon: Bell,
        color: "text-orange-500",
        bgColor: "bg-orange-50",
        title: language === 'en' ? "Continue Learning" : "सीखना जारी रखें",
        description: language === 'en'
          ? `Your next lesson "${nextLesson.title.en}" takes only ${nextLesson.duration} minutes!`
          : `आपका अगला पाठ "${nextLesson.title.hi}" सिर्फ ${nextLesson.duration} मिनट का है!`,
        action: language === 'en' ? "Start Lesson" : "पाठ शुरू करें",
        progress: 0
      });
    }

    // Financial tips based on time of day
    const hour = new Date().getHours();
    if (hour >= 9 && hour <= 11) {
      insightsList.push({
        type: "tip",
        icon: DollarSign,
        color: "text-indigo-500",
        bgColor: "bg-indigo-50",
        title: language === 'en' ? "Morning Financial Tip" : "सुबह की वित्तीय टिप",
        description: language === 'en'
          ? "Track your daily expenses from morning to build a consistent saving habit!"
          : "निरंतर बचत की आदत बनाने के लिए सुबह से ही अपने दैनिक खर्च को ट्रैक करें!",
        action: language === 'en' ? "Learn More" : "और जानें",
        progress: 0
      });
    }

    // Add weekly progress insight
    insightsList.push({
      type: "weekly",
      icon: Calendar,
      color: "text-teal-500",
      bgColor: "bg-teal-50",
      title: language === 'en' ? "Weekly Progress" : "साप्ताहिक प्रगति",
      description: language === 'en'
        ? `You're ${userProgress.totalProgress}% through your financial journey. Keep going!`
        : `आप अपनी वित्तीय यात्रा के ${userProgress.totalProgress}% तक पहुंच गए हैं। चलते रहिए!`,
      action: language === 'en' ? "View Journey" : "यात्रा देखें",
      progress: userProgress.totalProgress
    });

    return insightsList;
  };

  useEffect(() => {
    setInsights(generateSmartInsights());
    
    // Auto-rotate insights every 5 seconds
    const interval = setInterval(() => {
      setActiveInsight(prev => (prev + 1) % insights.length);
    }, 5000);

    // Regenerate insights when journey data changes
    const handleUpdate = () => {
      setInsights(generateSmartInsights());
    };

    financialJourneyService.on('lessonCompleted', handleUpdate);
    financialJourneyService.on('quizCompleted', handleUpdate);
    financialJourneyService.on('stageCompleted', handleUpdate);

    return () => {
      clearInterval(interval);
      financialJourneyService.off('lessonCompleted', handleUpdate);
      financialJourneyService.off('quizCompleted', handleUpdate);
      financialJourneyService.off('stageCompleted', handleUpdate);
    };
  }, [language]);

  useEffect(() => {
    if (insights.length > 0) {
      const interval = setInterval(() => {
        setActiveInsight(prev => (prev + 1) % insights.length);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [insights]);

  if (insights.length === 0) return null;

  const currentInsight = insights[activeInsight];

  return (
    <Card className={`p-6 ${currentInsight?.bgColor} border-l-4 border-l-current transition-all duration-500 shadow-soft`}>
      <div className="flex items-start gap-4">
        <div className={`p-3 rounded-full bg-white shadow-sm ${currentInsight?.color}`}>
          {currentInsight && <currentInsight.icon className="w-6 h-6" />}
        </div>
        
        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <h3 className={`font-semibold text-lg ${currentInsight?.color}`}>
              {currentInsight?.title}
            </h3>
            <div className="flex gap-1">
              {insights.map((_, index) => (
                <div
                  key={index}
                  className={`w-2 h-2 rounded-full transition-all duration-300 ${
                    index === activeInsight ? currentInsight?.color.replace('text-', 'bg-') : 'bg-gray-300'
                  }`}
                />
              ))}
            </div>
          </div>
          
          <p className="text-gray-700 mb-4">
            {currentInsight?.description}
          </p>

          {currentInsight?.progress > 0 && (
            <div className="mb-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-gray-600">
                  {language === 'en' ? 'Progress' : 'प्रगति'}
                </span>
                <span className="text-sm font-semibold">
                  {currentInsight.progress}%
                </span>
              </div>
              <Progress value={currentInsight.progress} className="h-2" />
            </div>
          )}

          <div className="flex items-center justify-between">
            <Button 
              size="sm" 
              className={`${currentInsight?.color.replace('text-', 'bg-')} text-white hover:opacity-90`}
            >
              <Zap className="w-4 h-4 mr-2" />
              {currentInsight?.action}
            </Button>
            
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500">
                {activeInsight + 1} / {insights.length}
              </span>
              <Badge variant="secondary" className="text-xs">
                {language === 'en' ? 'Smart Insight' : 'स्मार्ट अंतर्दृष्टि'}
              </Badge>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}