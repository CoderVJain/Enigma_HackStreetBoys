import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { 
  CheckCircle, 
  Circle, 
  Lock, 
  Coins, 
  CreditCard, 
  TrendingUp, 
  PiggyBank, 
  BookOpen,
  Brain,
  Target,
  Play,
  Clock,
  Star,
  Trophy,
  Award,
  ChevronDown,
  ChevronUp,
  User,
  X,
  Lightbulb,
  ArrowLeft,
  CheckCircle2
} from "lucide-react";
import { motion } from "framer-motion";
import { financialJourneyService, JourneyStage, Lesson, Quiz, QuizQuestion, PracticalExercise } from '../services/financialJourneyService';

interface JourneyRoadmapProps {
  language: "en" | "hi";
}

export function JourneyRoadmap({ language }: JourneyRoadmapProps) {
  const [stages, setStages] = useState<JourneyStage[]>([]);
  const [userProgress, setUserProgress] = useState(financialJourneyService.getUserProgress());
  const [expandedStage, setExpandedStage] = useState<string | null>(null);
  const [activeLesson, setActiveLesson] = useState<{ stageId: string; lesson: Lesson } | null>(null);
  const [activeQuiz, setActiveQuiz] = useState<{ stageId: string; quiz: Quiz } | null>(null);
  const [currentQuizAnswers, setCurrentQuizAnswers] = useState<number[]>([]);
  const [quizResults, setQuizResults] = useState<{ score: number; passed: boolean; results: boolean[] } | null>(null);
  const [showQuizReview, setShowQuizReview] = useState(false);

  useEffect(() => {
    // Initialize stages
    setStages(financialJourneyService.getStages());

    // Set up event listeners
    const handleStageCompleted = () => {
      setStages([...financialJourneyService.getStages()]);
      setUserProgress(financialJourneyService.getUserProgress());
    };

    const handleLessonCompleted = () => {
      setStages([...financialJourneyService.getStages()]);
      setUserProgress(financialJourneyService.getUserProgress());
    };

    const handleQuizCompleted = () => {
      setStages([...financialJourneyService.getStages()]);
      setUserProgress(financialJourneyService.getUserProgress());
    };

    const handleExerciseCompleted = () => {
      setStages([...financialJourneyService.getStages()]);
      setUserProgress(financialJourneyService.getUserProgress());
    };

    financialJourneyService.on('stageCompleted', handleStageCompleted);
    financialJourneyService.on('lessonCompleted', handleLessonCompleted);
    financialJourneyService.on('quizCompleted', handleQuizCompleted);
    financialJourneyService.on('exerciseCompleted', handleExerciseCompleted);

    return () => {
      financialJourneyService.off('stageCompleted', handleStageCompleted);
      financialJourneyService.off('lessonCompleted', handleLessonCompleted);
      financialJourneyService.off('quizCompleted', handleQuizCompleted);
      financialJourneyService.off('exerciseCompleted', handleExerciseCompleted);
    };
  }, []);

  const getIconComponent = (iconName: string) => {
    const icons: { [key: string]: any } = {
      PiggyBank,
      Coins,
      CreditCard,
      TrendingUp
    };
    return icons[iconName] || PiggyBank;
  };

  const handleStageToggle = (stageId: string) => {
    const stage = stages.find(s => s.id === stageId);
    if (stage?.unlocked) {
      setExpandedStage(expandedStage === stageId ? null : stageId);
    }
  };

  const handleLessonStart = (stageId: string, lesson: Lesson) => {
    financialJourneyService.startLesson(stageId, lesson.id);
    setActiveLesson({ stageId, lesson });
  };

  const handleLessonComplete = () => {
    if (activeLesson) {
      financialJourneyService.completeLesson(activeLesson.stageId, activeLesson.lesson.id);
      setActiveLesson(null);
    }
  };

  const handleQuizStart = (stageId: string, quiz: Quiz) => {
    setActiveQuiz({ stageId, quiz });
    setCurrentQuizAnswers(new Array(quiz.questions.length).fill(-1));
    setQuizResults(null);
    setShowQuizReview(false);
  };

  const handleQuizAnswerChange = (questionIndex: number, answerIndex: number) => {
    const newAnswers = [...currentQuizAnswers];
    newAnswers[questionIndex] = answerIndex;
    setCurrentQuizAnswers(newAnswers);
  };

  const handleQuizSubmit = () => {
    if (activeQuiz) {
      const results = financialJourneyService.takeQuiz(activeQuiz.stageId, currentQuizAnswers);
      setQuizResults(results);
      setShowQuizReview(true);
    }
  };

  const handleQuizClose = () => {
    setActiveQuiz(null);
    setCurrentQuizAnswers([]);
    setQuizResults(null);
    setShowQuizReview(false);
  };

  const handleExerciseComplete = (stageId: string, exerciseId: string) => {
    financialJourneyService.completeExercise(stageId, exerciseId);
  };

  const content = {
    en: {
      title: "Your Financial Journey",
      subtitle: "Progress through stages to unlock new opportunities",
      overallProgress: "Overall Progress",
      points: "Points",
      badges: "Badges",
      completed: "Completed",
      locked: "Locked",
      progress: "Progress",
      lessons: "Lessons",
      quiz: "Quiz",
      exercises: "Exercises",
      rewards: "Rewards",
      startLearning: "Start Learning",
      continueLearning: "Continue Learning",
      takeQuiz: "Take Quiz",
      complete: "Complete",
      min: "min",
      attempts: "attempts"
    },
    hi: {
      title: "आपकी वित्तीय यात्रा",
      subtitle: "नए अवसरों को अनलॉक करने के लिए चरणों में प्रगति करें",
      overallProgress: "कुल प्रगति",
      points: "अंक",
      badges: "बैज",
      completed: "पूरा हुआ",
      locked: "लॉक किया गया",
      progress: "प्रगति",
      lessons: "पाठ",
      quiz: "क्विज़",
      exercises: "अभ्यास",
      rewards: "पुरस्कार",
      startLearning: "सीखना शुरू करें",
      continueLearning: "सीखना जारी रखें",
      takeQuiz: "क्विज़ लें",
      complete: "पूरा करें",
      min: "मिनट",
      attempts: "प्रयास"
    }
  };

  const t = content[language];

  // Lesson Component
  const LessonView = ({ stageId, lesson }: { stageId: string; lesson: Lesson }) => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-lg max-w-4xl max-h-[90vh] overflow-y-auto"
      >
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold">{lesson.title[language]}</h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setActiveLesson(null)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className="prose max-w-none mb-6">
            <div className="whitespace-pre-line text-gray-700">
              {lesson.content[language]}
            </div>
          </div>

          {lesson.keyPoints[language].length > 0 && (
            <div className="mb-6">
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <Lightbulb className="h-4 w-4 text-yellow-500" />
                {language === 'en' ? 'Key Points' : 'मुख्य बिंदु'}
              </h3>
              <ul className="list-disc list-inside space-y-1 text-sm">
                {lesson.keyPoints[language].map((point, index) => (
                  <li key={index} className="text-gray-600">{point}</li>
                ))}
              </ul>
            </div>
          )}

          {lesson.examples[language].length > 0 && (
            <div className="mb-6">
              <h3 className="font-semibold mb-3">
                {language === 'en' ? 'Examples' : 'उदाहरण'}
              </h3>
              <div className="bg-gray-50 p-4 rounded-lg">
                {lesson.examples[language].map((example, index) => (
                  <div key={index} className="text-sm text-gray-600 mb-2 last:mb-0">
                    • {example}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-3">
            <Button
              onClick={() => setActiveLesson(null)}
              variant="outline"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              {language === 'en' ? 'Back' : 'वापस'}
            </Button>
            {!lesson.completed && (
              <Button onClick={handleLessonComplete}>
                <CheckCircle2 className="h-4 w-4 mr-2" />
                {language === 'en' ? 'Mark Complete' : 'पूरा करें'}
              </Button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );

  // Quiz Component
  const QuizView = ({ stageId, quiz }: { stageId: string; quiz: Quiz }) => {
    const canSubmit = currentQuizAnswers.every(answer => answer !== -1);

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-lg max-w-4xl max-h-[90vh] overflow-y-auto"
        >
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold">{quiz.title[language]}</h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleQuizClose}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            {!showQuizReview ? (
              <div className="space-y-6">
                <div className="text-sm text-gray-600 mb-4">
                  {language === 'en' 
                    ? `Passing Score: ${quiz.passingScore}% | Attempts: ${quiz.attempts}/${quiz.maxAttempts}`
                    : `उत्तीर्ण स्कोर: ${quiz.passingScore}% | प्रयास: ${quiz.attempts}/${quiz.maxAttempts}`
                  }
                </div>
                
                {quiz.questions.map((question, qIndex) => (
                  <div key={question.id} className="border rounded-lg p-4">
                    <h3 className="font-semibold mb-3">
                      {qIndex + 1}. {question.question[language]}
                    </h3>
                    <div className="space-y-2">
                      {question.options[language].map((option, oIndex) => (
                        <label
                          key={oIndex}
                          className="flex items-center space-x-2 cursor-pointer p-2 rounded hover:bg-gray-50"
                        >
                          <input
                            type="radio"
                            name={`question-${qIndex}`}
                            checked={currentQuizAnswers[qIndex] === oIndex}
                            onChange={() => handleQuizAnswerChange(qIndex, oIndex)}
                            className="text-blue-600"
                          />
                          <span>{option}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}

                <div className="flex gap-3">
                  <Button
                    onClick={handleQuizClose}
                    variant="outline"
                  >
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    {language === 'en' ? 'Back' : 'वापस'}
                  </Button>
                  <Button 
                    onClick={handleQuizSubmit}
                    disabled={!canSubmit || quiz.attempts >= quiz.maxAttempts}
                  >
                    <Brain className="h-4 w-4 mr-2" />
                    {language === 'en' ? 'Submit Quiz' : 'क्विज़ जमा करें'}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className={`p-4 rounded-lg text-center ${
                  quizResults?.passed ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
                }`}>
                  <div className="text-2xl font-bold mb-2">
                    {language === 'en' ? 'Score:' : 'स्कोर:'} {quizResults?.score}%
                  </div>
                  <div>
                    {quizResults?.passed 
                      ? (language === 'en' ? 'Congratulations! You passed!' : 'बधाई हो! आप उत्तीर्ण हुए!')
                      : (language === 'en' ? 'Keep trying! You can do it!' : 'कोशिश करते रहें! आप कर सकते हैं!')
                    }
                  </div>
                </div>

                {quiz.questions.map((question, qIndex) => (
                  <div key={question.id} className="border rounded-lg p-4">
                    <h3 className="font-semibold mb-3">
                      {qIndex + 1}. {question.question[language]}
                    </h3>
                    <div className="space-y-2">
                      {question.options[language].map((option, oIndex) => {
                        const isCorrect = oIndex === question.correctAnswer;
                        const wasSelected = currentQuizAnswers[qIndex] === oIndex;
                        
                        return (
                          <div
                            key={oIndex}
                            className={`p-2 rounded flex items-center space-x-2 ${
                              isCorrect 
                                ? 'bg-green-100 text-green-800 border border-green-300'
                                : wasSelected && !isCorrect 
                                  ? 'bg-red-100 text-red-800 border border-red-300'
                                  : 'bg-gray-50'
                            }`}
                          >
                            {isCorrect && <CheckCircle className="h-4 w-4 text-green-600" />}
                            {wasSelected && !isCorrect && <X className="h-4 w-4 text-red-600" />}
                            <span>{option}</span>
                          </div>
                        );
                      })}
                    </div>
                    <div className="mt-2 text-sm text-gray-600">
                      <strong>{language === 'en' ? 'Explanation:' : 'स्पष्टीकरण:'}</strong> {question.explanation[language]}
                    </div>
                  </div>
                ))}

                <div className="flex gap-3">
                  <Button onClick={handleQuizClose}>
                    {language === 'en' ? 'Continue Learning' : 'सीखना जारी रखें'}
                  </Button>
                  {!quizResults?.passed && quiz.attempts < quiz.maxAttempts && (
                    <Button 
                      variant="outline"
                      onClick={() => {
                        setShowQuizReview(false);
                        setCurrentQuizAnswers(new Array(quiz.questions.length).fill(-1));
                        setQuizResults(null);
                      }}
                    >
                      {language === 'en' ? 'Try Again' : 'फिर कोशिश करें'}
                    </Button>
                  )}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    );
  };

  return (
    <>
      <Card className="p-6 bg-gradient-card shadow-soft">
        <div className="mb-6">
          <h3 className="text-xl font-bold mb-2">{t.title}</h3>
          <p className="text-sm text-muted-foreground">{t.subtitle}</p>
          
          {/* Progress Summary */}
          <div className="mt-4 grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-blue-600">{userProgress.totalProgress}%</div>
              <div className="text-xs text-muted-foreground">{t.overallProgress}</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600">{userProgress.totalPoints}</div>
              <div className="text-xs text-muted-foreground">{t.points}</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-purple-600">{userProgress.badges.length}</div>
              <div className="text-xs text-muted-foreground">{t.badges}</div>
            </div>
          </div>
          <Progress value={userProgress.totalProgress} className="mt-3 h-2" />
        </div>

        <div className="space-y-4">
          {stages.map((stage, index) => {
            const Icon = getIconComponent(stage.icon);
            const isExpanded = expandedStage === stage.id;
            
            return (
              <div key={stage.id} className="relative">
                {/* Connection line */}
                {index < stages.length - 1 && (
                  <div className="absolute left-6 top-12 w-0.5 h-8 bg-border" />
                )}
                
                <div className={`border-2 rounded-lg transition-all ${
                  stage.completed ? "border-secondary/30 bg-secondary/5" : 
                  stage.unlocked ? "border-primary/30 bg-primary/5" : "border-muted opacity-60"
                }`}>
                  <div 
                    className={`flex items-start gap-4 p-4 cursor-pointer ${
                      stage.unlocked ? 'hover:bg-opacity-80' : ''
                    }`}
                    onClick={() => handleStageToggle(stage.id)}
                  >
                    <div className={`p-2 rounded-full flex-shrink-0 ${
                      stage.completed ? "bg-secondary text-white" :
                      stage.unlocked ? "bg-primary text-white" : "bg-muted"
                    }`}>
                      {stage.completed ? (
                        <CheckCircle className="w-6 h-6" />
                      ) : stage.unlocked ? (
                        <Icon className="w-6 h-6" />
                      ) : (
                        <Lock className="w-6 h-6" />
                      )}
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold">{stage.title[language]}</h4>
                          {stage.completed && (
                            <Badge variant="secondary" className="text-xs">{t.completed}</Badge>
                          )}
                          {!stage.unlocked && (
                            <Badge variant="outline" className="text-xs">{t.locked}</Badge>
                          )}
                        </div>
                        {stage.unlocked && (
                          isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">{stage.description[language]}</p>
                      
                      {stage.unlocked && (
                        <div className="mt-3">
                          <div className="flex justify-between text-xs text-muted-foreground mb-1">
                            <span>{t.progress}</span>
                            <span>{stage.progress}%</span>
                          </div>
                          <Progress value={stage.progress} className="h-2" />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Expanded Content */}
                  {isExpanded && stage.unlocked && (
                    <div className="border-t p-4 space-y-4">
                      <div>
                        {/* Lessons */}
                        {stage.lessons.length > 0 && (
                          <div>
                            <h5 className="font-semibold text-sm mb-2 flex items-center gap-2">
                              <BookOpen className="h-4 w-4" />
                              {t.lessons}
                            </h5>
                            <div className="space-y-2">
                              {stage.lessons.map((lesson) => (
                                <div 
                                  key={lesson.id} 
                                  className="flex items-center justify-between p-2 bg-background rounded text-sm hover:bg-muted cursor-pointer"
                                  onClick={() => handleLessonStart(stage.id, lesson)}
                                >
                                  <div className="flex items-center gap-2">
                                    {lesson.completed ? (
                                      <CheckCircle className="h-4 w-4 text-green-500" />
                                    ) : (
                                      <Play className="h-4 w-4 text-blue-500" />
                                    )}
                                    <span>{lesson.title[language]}</span>
                                  </div>
                                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                    <Clock className="h-3 w-3" />
                                    {lesson.duration} {t.min}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Quiz */}
                        {stage.quiz && (
                          <div>
                            <h5 className="font-semibold text-sm mb-2 flex items-center gap-2">
                              <Brain className="h-4 w-4" />
                              {t.quiz}
                            </h5>
                            <div 
                              className="flex items-center justify-between p-2 bg-background rounded text-sm hover:bg-muted cursor-pointer"
                              onClick={() => handleQuizStart(stage.id, stage.quiz)}
                            >
                              <div className="flex items-center gap-2">
                                {stage.quiz.completed ? (
                                  <CheckCircle className="h-4 w-4 text-green-500" />
                                ) : (
                                  <Target className="h-4 w-4 text-purple-500" />
                                )}
                                <span>{stage.quiz.title[language]}</span>
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {stage.quiz.completed && stage.quiz.score !== undefined 
                                  ? `${stage.quiz.score}%` 
                                  : `${stage.quiz.attempts}/${stage.quiz.maxAttempts} ${t.attempts}`
                                }
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Exercises */}
                        {stage.practicalExercises.length > 0 && (
                          <div>
                            <h5 className="font-semibold text-sm mb-2 flex items-center gap-2">
                              <Target className="h-4 w-4" />
                              {t.exercises}
                            </h5>
                            <div className="space-y-2">
                              {stage.practicalExercises.map((exercise) => (
                                <div 
                                  key={exercise.id} 
                                  className="flex items-center justify-between p-2 bg-background rounded text-sm"
                                >
                                  <span>{exercise.title[language]}</span>
                                  <Button 
                                    size="sm" 
                                    variant={exercise.completed ? "secondary" : "default"}
                                    onClick={() => {
                                      if (!exercise.completed) {
                                        handleExerciseComplete(stage.id, exercise.id);
                                      }
                                    }}
                                    disabled={exercise.completed}
                                    className="h-6 text-xs"
                                  >
                                    {exercise.completed 
                                      ? t.completed
                                      : t.complete
                                    }
                                  </Button>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Rewards Preview */}
                        {!stage.completed && (
                          <div>
                            <h5 className="font-semibold text-sm mb-2 flex items-center gap-2">
                              <Star className="h-4 w-4 text-yellow-500" />
                              {t.rewards}
                            </h5>
                            <div className="flex flex-wrap gap-1">
                              <Badge variant="secondary" className="text-xs">
                                +{stage.rewards.points} {t.points}
                              </Badge>
                              <Badge variant="secondary" className="text-xs">
                                {stage.rewards.badge}
                              </Badge>
                              {stage.rewards.certificate && (
                                <Badge variant="secondary" className="text-xs">
                                  {language === 'en' ? 'Certificate' : 'प्रमाणपत्र'}
                                </Badge>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Achievements */}
        {userProgress.badges.length > 0 && (
          <div className="mt-6 pt-4 border-t">
            <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
              <Trophy className="h-4 w-4" />
              {language === 'en' ? 'Your Achievements' : 'आपकी उपलब्धियां'}
            </h4>
            <div className="flex flex-wrap gap-1">
              {userProgress.badges.map((badge, index) => (
                <Badge key={index} variant="outline" className="text-xs flex items-center gap-1">
                  <Award className="h-3 w-3" />
                  {badge}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </Card>

      {/* Lesson Modal */}
      {activeLesson && (
        <LessonView stageId={activeLesson.stageId} lesson={activeLesson.lesson} />
      )}

      {/* Quiz Modal */}
      {activeQuiz && (
        <QuizView stageId={activeQuiz.stageId} quiz={activeQuiz.quiz} />
      )}
    </>
  );
}
