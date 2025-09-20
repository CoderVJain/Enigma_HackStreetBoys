import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Calendar, Wheat, Gift, Home, Trophy, Clock, PiggyBank, Shield, ShoppingCart, CheckCircle } from "lucide-react";
import { challengeService, Challenge } from "@/services/challengeService";
import { useToast } from "@/hooks/use-toast";

interface ScenarioChallengesProps {
  language: "en" | "hi";
}

export function ScenarioChallenges({ language }: ScenarioChallengesProps) {
  const [activeChallenge, setActiveChallenge] = useState(0);
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [userProgress, setUserProgress] = useState(challengeService.getUserProgress());
  const { toast } = useToast();

  // Load challenges and set up event listeners
  useEffect(() => {
    setChallenges(challengeService.getChallenges());
    
    const handleChallengeStarted = ({ challenge }: { challenge: Challenge }) => {
      setChallenges(challengeService.getChallenges());
      setUserProgress(challengeService.getUserProgress());
      toast({
        title: language === 'en' ? 'Challenge Started!' : 'चुनौती शुरू!',
        description: challenge.title[language],
      });
    };

    const handleTaskCompleted = ({ challenge, task }: { challenge: Challenge; task: any }) => {
      setChallenges(challengeService.getChallenges());
      setUserProgress(challengeService.getUserProgress());
      toast({
        title: language === 'en' ? 'Task Completed!' : 'कार्य पूरा!',
        description: `${task.title[language]} ✓`,
      });
    };

    const handleChallengeCompleted = ({ challenge, achievement }: { challenge: Challenge; achievement: any }) => {
      setChallenges(challengeService.getChallenges());
      setUserProgress(challengeService.getUserProgress());
      toast({
        title: language === 'en' ? '🎉 Challenge Completed!' : '🎉 चुनौती पूरी!',
        description: `${language === 'en' ? 'Earned' : 'मिले'} ${challenge.reward.points} ${language === 'en' ? 'points' : 'अंक'}!`,
      });
    };

    challengeService.on('challengeStarted', handleChallengeStarted);
    challengeService.on('taskCompleted', handleTaskCompleted);
    challengeService.on('challengeCompleted', handleChallengeCompleted);

    return () => {
      challengeService.off('challengeStarted', handleChallengeStarted);
      challengeService.off('taskCompleted', handleTaskCompleted);
      challengeService.off('challengeCompleted', handleChallengeCompleted);
    };
  }, [language, toast]);

  const content = {
    en: {
      title: "Real-Life Financial Challenges",
      subtitle: "Practice with scenarios from your life",
      joinChallenge: "Join Challenge",
      continueChallenge: "Continue Challenge",
      completed: "Completed",
      tasks: "Tasks",
      reward: "Reward",
      timeLeft: "Time Left",
      participants: "participants",
      points: "points",
      startChallenge: "Start Challenge",
      viewTasks: "View Tasks",
      markComplete: "Mark as Complete"
    },
    hi: {
      title: "वास्तविक जीवन की वित्तीय चुनौतियां",
      subtitle: "अपने जीवन के परिदृश्यों के साथ अभ्यास करें",
      joinChallenge: "चुनौती में शामिल हों",
      continueChallenge: "चुनौती जारी रखें",
      completed: "पूर्ण",
      tasks: "कार्य",
      reward: "पुरस्कार",
      timeLeft: "समय बचा",
      participants: "प्रतिभागी",
      points: "अंक",
      startChallenge: "चुनौती शुरू करें",
      viewTasks: "कार्य देखें",
      markComplete: "पूरा के रूप में चिह्नित करें"
    }
  };

  const t = content[language];

  // Get icon component by name
  const getIconComponent = (iconName: string) => {
    const iconMap: { [key: string]: any } = {
      'PiggyBank': PiggyBank,
      'Gift': Gift,
      'Shield': Shield,
      'ShoppingCart': ShoppingCart,
      'Wheat': Wheat,
      'Home': Home
    };
    return iconMap[iconName] || Gift;
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "easy":
      case "Easy":
      case "आसान":
        return "bg-green-500";
      case "medium":
      case "Medium":
      case "मध्यम":
        return "bg-yellow-500";
      case "hard":
      case "Advanced":
      case "उन्नत":
        return "bg-red-500";
      default:
        return "bg-gray-500";
    }
  };

  const handleChallengeAction = (challenge: Challenge) => {
    if (challenge.isCompleted) {
      // Show completed state
      return;
    }
    
    if (challenge.isActive) {
      // Continue with active challenge - show tasks
      setActiveChallenge(challenges.findIndex(c => c.id === challenge.id));
    } else {
      // Start new challenge
      challengeService.startChallenge(challenge.id);
      setActiveChallenge(challenges.findIndex(c => c.id === challenge.id));
    }
  };

  const handleTaskComplete = (challengeId: string, taskId: string) => {
    challengeService.completeTask(challengeId, taskId);
  };

  const getRemainingTime = (challenge: Challenge): string => {
    if (!challenge.startedAt || challenge.isCompleted) {
      return `${challenge.timeLimit} ${language === 'en' ? 'days' : 'दिन'}`;
    }
    
    const now = new Date();
    const started = new Date(challenge.startedAt);
    const elapsed = Math.floor((now.getTime() - started.getTime()) / (1000 * 60 * 60 * 24));
    const remaining = Math.max(0, challenge.timeLimit - elapsed);
    
    return `${remaining} ${language === 'en' ? 'days left' : 'दिन बचे'}`;
  };

  return (
    <Card className="p-6 bg-gradient-card shadow-soft">
      <div className="mb-6">
        <h3 className="text-xl font-bold mb-2 flex items-center gap-2">
          <Trophy className="w-5 h-5 text-accent" />
          {t.title}
        </h3>
        <p className="text-sm text-muted-foreground">{t.subtitle}</p>
      </div>

      <div className="space-y-4">
        {challenges.map((challenge, index) => {
          const Icon = getIconComponent(challenge.icon);
          const isActive = activeChallenge === index;
          
          return (
            <div
              key={challenge.id}
              className={`p-4 rounded-lg border-2 transition-all cursor-pointer ${
                isActive ? "border-primary/50 bg-primary/5" : 
                challenge.isCompleted ? "border-green-300 bg-green-50" :
                challenge.isActive ? "border-blue-300 bg-blue-50" :
                "border-border hover:border-primary/30"
              }`}
              onClick={() => setActiveChallenge(index)}
            >
              <div className="flex items-start gap-4">
                <div className={`p-3 rounded-full ${
                  challenge.isCompleted ? "bg-green-500 text-white" :
                  challenge.isActive ? "bg-blue-500 text-white" :
                  "bg-primary text-primary-foreground"
                }`}>
                  {challenge.isCompleted ? (
                    <CheckCircle className="w-5 h-5" />
                  ) : (
                    <Icon className="w-5 h-5" />
                  )}
                </div>
                
                <div className="flex-1 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold">{challenge.title[language]}</h4>
                        {challenge.isCompleted && (
                          <Badge variant="secondary" className="bg-green-100 text-green-700">
                            {t.completed}
                          </Badge>
                        )}
                        {challenge.isActive && (
                          <Badge variant="secondary" className="bg-blue-100 text-blue-700">
                            Active
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {challenge.description[language]}
                      </p>
                    </div>
                    
                    <div className="flex flex-col gap-2 items-end">
                      <Badge 
                        variant="secondary" 
                        className={`text-xs text-white ${getDifficultyColor(challenge.difficulty)}`}
                      >
                        {challenge.difficulty === 'easy' ? (language === 'en' ? 'Easy' : 'आसान') :
                         challenge.difficulty === 'medium' ? (language === 'en' ? 'Medium' : 'मध्यम') :
                         (language === 'en' ? 'Advanced' : 'उन्नत')}
                      </Badge>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        {getRemainingTime(challenge)}
                      </div>
                    </div>
                  </div>

                  {isActive && (
                    <div className="space-y-4 pt-3 border-t border-border/50">
                      {/* Challenge Tasks */}
                      {challenge.tasks.length > 0 && (
                        <div className="space-y-2">
                          <p className="text-sm font-medium">{t.tasks}:</p>
                          {challenge.tasks.map((task, taskIndex) => (
                            <div key={task.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                              <div className="flex-1">
                                <p className="text-sm font-medium">{task.title[language]}</p>
                                <p className="text-xs text-muted-foreground">{task.description[language]}</p>
                              </div>
                              <div className="flex items-center gap-2">
                                {task.isCompleted ? (
                                  <Badge variant="secondary" className="bg-green-100 text-green-700">
                                    ✓ {t.completed}
                                  </Badge>
                                ) : (
                                  <Button 
                                    size="sm" 
                                    variant="outline"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleTaskComplete(challenge.id, task.id);
                                    }}
                                  >
                                    {t.markComplete}
                                  </Button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                      
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Progress</span>
                          <span>{Math.round(challenge.progress)}%</span>
                        </div>
                        <Progress value={challenge.progress} className="h-2" />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="text-sm">
                          <span className="text-muted-foreground">{t.reward}: </span>
                          <span className="font-medium text-accent">
                            {challenge.reward.points} {t.points}
                            {challenge.reward.badge && ` + ${challenge.reward.badge}`}
                            {challenge.reward.cashback && ` + ₹${challenge.reward.cashback}`}
                          </span>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {challenge.participants} {t.participants}
                        </div>
                      </div>
                      
                      {!challenge.isCompleted && (
                        <Button 
                          className="w-full"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleChallengeAction(challenge);
                          }}
                          disabled={challenge.isActive}
                        >
                          {challenge.isActive ? t.continueChallenge : t.joinChallenge}
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}