import React from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { RefreshCw, Play, RotateCcw, Settings } from 'lucide-react';
import { financialJourneyService } from '../services/financialJourneyService';

const DemoControls: React.FC = () => {
  const handleSetupDemo = () => {
    financialJourneyService.setupDemoData();
    window.location.reload(); // Refresh to show changes
  };

  const handleResetAll = () => {
    financialJourneyService.resetAllData();
    window.location.reload(); // Refresh to show changes
  };

  const handleBoostScore = () => {
    // Add demo progress to boost the financial health score
    financialJourneyService.setupDemoData();
    
    // Complete first stage for major score boost
    const basicSavings = financialJourneyService.getStageById('basic-savings');
    if (basicSavings) {
      basicSavings.lessons.forEach(lesson => {
        financialJourneyService.completeLesson('basic-savings', lesson.id);
      });
      
      if (basicSavings.quiz) {
        const perfectAnswers = basicSavings.quiz.questions.map(q => q.correctAnswer);
        financialJourneyService.takeQuiz('basic-savings', perfectAnswers);
      }
      
      basicSavings.practicalExercises.forEach(exercise => {
        financialJourneyService.completeExercise('basic-savings', exercise.id);
      });
    }
    
    window.location.reload();
  };

  const handleCompleteStage = (stageId: string) => {
    const stage = financialJourneyService.getStageById(stageId);
    if (stage) {
      // Complete all lessons
      stage.lessons.forEach(lesson => {
        financialJourneyService.completeLesson(stageId, lesson.id);
      });
      
      // Complete quiz with perfect score
      if (stage.quiz) {
        const perfectAnswers = stage.quiz.questions.map(q => q.correctAnswer);
        financialJourneyService.takeQuiz(stageId, perfectAnswers);
      }
      
      // Complete exercises
      stage.practicalExercises.forEach(exercise => {
        financialJourneyService.completeExercise(stageId, exercise.id);
      });
      
      window.location.reload(); // Refresh to show changes
    }
  };

  // Only show in development or when demo mode is enabled
  const isDevelopment = import.meta.env.DEV;
  const isDemoMode = localStorage.getItem('demo-mode') === 'true';
  
  if (!isDevelopment && !isDemoMode) {
    return null;
  }

  return (
    <Card className="fixed bottom-4 right-4 z-50 w-80 shadow-lg border-2 border-blue-500">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm flex items-center gap-2">
          <Settings className="h-4 w-4" />
          Demo Controls
          <Badge variant="secondary" className="text-xs">Presentation Mode</Badge>
        </CardTitle>
        <CardDescription className="text-xs">
          Quick controls for demonstration purposes
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <Button 
            size="sm" 
            onClick={handleSetupDemo}
            className="text-xs"
          >
            <Play className="h-3 w-3 mr-1" />
            Setup Demo
          </Button>
          <Button 
            size="sm" 
            variant="outline"
            onClick={handleResetAll}
            className="text-xs"
          >
            <RotateCcw className="h-3 w-3 mr-1" />
            Reset All
          </Button>
        </div>
        
        <Button 
          size="sm"
          onClick={handleBoostScore}
          className="text-xs w-full bg-green-600 hover:bg-green-700"
        >
          <RefreshCw className="h-3 w-3 mr-1" />
          Boost Health Score
        </Button>
        
        <div className="space-y-1">
          <p className="text-xs font-medium">Complete Stages:</p>
          <div className="grid grid-cols-2 gap-1">
            <Button 
              size="sm" 
              variant="secondary"
              onClick={() => handleCompleteStage('basic-savings')}
              className="text-xs"
            >
              Savings
            </Button>
            <Button 
              size="sm" 
              variant="secondary"
              onClick={() => handleCompleteStage('smart-spending')}
              className="text-xs"
            >
              Spending
            </Button>
            <Button 
              size="sm" 
              variant="secondary"
              onClick={() => handleCompleteStage('credit-readiness')}
              className="text-xs"
            >
              Credit
            </Button>
            <Button 
              size="sm" 
              variant="secondary"
              onClick={() => handleCompleteStage('investment-awareness')}
              className="text-xs"
            >
              Investment
            </Button>
          </div>
        </div>
        
        <div className="pt-2 border-t">
          <Button 
            size="sm"
            variant="ghost" 
            onClick={() => {
              localStorage.removeItem('demo-mode');
              window.location.reload();
            }}
            className="text-xs w-full"
          >
            Hide Demo Controls
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default DemoControls;