import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Award, Trophy, Medal, Star, Zap } from "lucide-react";

interface GamificationLayerProps {
  language: "en" | "hi";
}

export function GamificationLayer({ language }: GamificationLayerProps) {
  const [currentLevel, setCurrentLevel] = useState("Silver");
  const [progress, setProgress] = useState(65);
  const [showCelebration, setShowCelebration] = useState(false);

  const content = {
    en: {
      currentLevel: "Current Level",
      nextLevel: "Next Level",
      progressToNext: "Progress to",
      badges: "Achievements",
      levelUp: "Level Up!",
      congratulations: "Congratulations! You are now a Silver Saver 🎉",
      levels: {
        Bronze: { name: "Bronze Saver", color: "bg-amber-500", icon: Medal },
        Silver: { name: "Silver Saver", color: "bg-gray-400", icon: Award },
        Gold: { name: "Gold Saver", color: "bg-yellow-500", icon: Trophy },
        Platinum: { name: "Platinum Saver", color: "bg-purple-500", icon: Star }
      },
      achievements: [
        { name: "First Steps", description: "Completed onboarding", earned: true },
        { name: "Consistent Saver", description: "Saved for 7 days straight", earned: true },
        { name: "Budget Master", description: "Stay within budget for a month", earned: false },
        { name: "Goal Crusher", description: "Reach 50% of savings goal", earned: false }
      ]
    },
    hi: {
      currentLevel: "वर्तमान स्तर",
      nextLevel: "अगला स्तर",
      progressToNext: "प्रगति",
      badges: "उपलब्धियां",
      levelUp: "स्तर बढ़ाएं!",
      congratulations: "बधाई हो! आप अब सिल्वर सेवर हैं 🎉",
      levels: {
        Bronze: { name: "ब्रॉन्ज़ सेवर", color: "bg-amber-500", icon: Medal },
        Silver: { name: "सिल्वर सेवर", color: "bg-gray-400", icon: Award },
        Gold: { name: "गोल्ड सेवर", color: "bg-yellow-500", icon: Trophy },
        Platinum: { name: "प्लैटिनम सेवर", color: "bg-purple-500", icon: Star }
      },
      achievements: [
        { name: "पहले कदम", description: "ऑनबोर्डिंग पूरी की", earned: true },
        { name: "नियमित बचतकर्ता", description: "7 दिन लगातार बचत की", earned: true },
        { name: "बजट मास्टर", description: "एक महीने बजट में रहे", earned: false },
        { name: "लक्ष्य क्रशर", description: "बचत लक्ष्य के 50% तक पहुंचे", earned: false }
      ]
    }
  };

  const t = content[language];

  const levels = ["Bronze", "Silver", "Gold", "Platinum"];
  const currentLevelIndex = levels.indexOf(currentLevel);
  const nextLevel = levels[currentLevelIndex + 1];

  const CurrentLevelIcon = t.levels[currentLevel as keyof typeof t.levels].icon;
  const NextLevelIcon = nextLevel ? t.levels[nextLevel as keyof typeof t.levels].icon : Star;

  useEffect(() => {
    if (progress >= 100) {
      setShowCelebration(true);
      setTimeout(() => setShowCelebration(false), 3000);
    }
  }, [progress]);

  return (
    <div className="space-y-4">
      {/* Celebration Animation */}
      {showCelebration && (
        <Card className="p-6 bg-gradient-success text-white text-center animate-bounce-in shadow-glow">
          <Trophy className="w-12 h-12 mx-auto mb-2" />
          <h3 className="text-xl font-bold">{t.levelUp}</h3>
          <p>{t.congratulations}</p>
        </Card>
      )}

      {/* Level Progress */}
      <Card className="p-6 bg-gradient-card shadow-soft">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-full ${t.levels[currentLevel as keyof typeof t.levels].color} shadow-soft`}>
              <CurrentLevelIcon className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="text-sm text-muted-foreground">{t.currentLevel}</div>
              <div className="font-bold text-lg">{t.levels[currentLevel as keyof typeof t.levels].name}</div>
            </div>
          </div>

          {nextLevel && (
            <div className="text-right">
              <div className="text-sm text-muted-foreground">{t.nextLevel}</div>
              <div className="font-semibold text-primary">{t.levels[nextLevel as keyof typeof t.levels].name}</div>
            </div>
          )}
        </div>

        {nextLevel && (
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">{t.progressToNext} {nextLevel}</span>
              <span className="text-sm font-bold">{progress}%</span>
            </div>
            <Progress value={progress} className="h-3" />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Keep saving consistently</span>
              <span>{100 - progress}% to go</span>
            </div>
          </div>
        )}
      </Card>

      {/* Achievements */}
      <Card className="p-6 bg-gradient-card shadow-soft">
        <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
          <Zap className="w-5 h-5 text-accent" />
          {t.badges}
        </h3>
        
        <div className="grid grid-cols-2 gap-3">
          {t.achievements.map((achievement, index) => (
            <div
              key={index}
              className={`p-4 rounded-lg border-2 transition-all ${
                achievement.earned
                  ? "bg-secondary/10 border-secondary/30"
                  : "bg-muted/30 border-muted opacity-60"
              }`}
            >
              <div className="flex items-center gap-2 mb-2">
                <div className={`p-1 rounded-full ${
                  achievement.earned ? "bg-secondary text-white" : "bg-muted"
                }`}>
                  <Medal className="w-4 h-4" />
                </div>
                <span className="font-medium text-sm">{achievement.name}</span>
              </div>
              <p className="text-xs text-muted-foreground">{achievement.description}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}