import { v4 as uuidv4 } from 'uuid';

export interface Challenge {
  id: string;
  title: {
    en: string;
    hi: string;
  };
  description: {
    en: string;
    hi: string;
  };
  icon: string; // Lucide icon name
  difficulty: 'easy' | 'medium' | 'hard';
  category: 'savings' | 'budgeting' | 'investment' | 'emergency' | 'festival';
  timeLimit: number; // days
  reward: {
    points: number;
    badge?: string;
    cashback?: number;
  };
  tasks: ChallengeTask[];
  isActive: boolean;
  isCompleted: boolean;
  startedAt?: Date;
  completedAt?: Date;
  progress: number; // 0-100
  participants: number;
}

export interface ChallengeTask {
  id: string;
  title: {
    en: string;
    hi: string;
  };
  description: {
    en: string;
    hi: string;
  };
  type: 'track' | 'save' | 'learn' | 'calculate' | 'document';
  isCompleted: boolean;
  completedAt?: Date;
  value?: number; // for tracking savings, expenses etc.
}

export interface UserProgress {
  userId: string;
  totalPoints: number;
  badges: string[];
  completedChallenges: string[];
  activeChallenges: string[];
  achievements: Achievement[];
}

export interface Achievement {
  id: string;
  name: {
    en: string;
    hi: string;
  };
  description: {
    en: string;
    hi: string;
  };
  icon: string;
  earnedAt: Date;
  points: number;
}

class ChallengeService {
  private challenges: Challenge[] = [];
  private userProgress: UserProgress;
  private eventListeners: Map<string, Function[]> = new Map();

  constructor() {
    this.userProgress = this.loadUserProgress();
    this.initializeChallenges();
  }

  // Initialize challenges with easy tasks for less literate users
  private initializeChallenges(): void {
    this.challenges = [
      {
        id: '1',
        title: {
          en: 'Daily Savings Challenge',
          hi: 'दैनिक बचत चुनौती'
        },
        description: {
          en: 'Save ₹10 every day for 7 days. Small amounts, big results!',
          hi: '7 दिन तक रोज ₹10 बचाएं। छोटी रकम, बड़े नतीजे!'
        },
        icon: 'PiggyBank',
        difficulty: 'easy',
        category: 'savings',
        timeLimit: 7,
        reward: {
          points: 100,
          badge: 'Daily Saver',
          cashback: 20
        },
        tasks: [
          {
            id: '1-1',
            title: {
              en: 'Save ₹10 today',
              hi: 'आज ₹10 बचाएं'
            },
            description: {
              en: 'Put ₹10 in a separate container or account',
              hi: 'अलग डिब्बे या खाते में ₹10 रखें'
            },
            type: 'save',
            isCompleted: false
          },
          {
            id: '1-2',
            title: {
              en: 'Track your daily expenses',
              hi: 'अपना दैनिक खर्च लिखें'
            },
            description: {
              en: 'Write down what you spent money on today',
              hi: 'आज आपने किस पर पैसे खर्च किए, वो लिखें'
            },
            type: 'track',
            isCompleted: false
          }
        ],
        isActive: false,
        isCompleted: false,
        progress: 0,
        participants: 2847
      },
      {
        id: '2',
        title: {
          en: 'Festival Smart Spending',
          hi: 'त्यौहार में समझदारी से खर्च'
        },
        description: {
          en: 'Plan and stick to your Diwali budget without overspending',
          hi: 'दिवाली का बजट बनाएं और उसी में खर्च करें'
        },
        icon: 'Gift',
        difficulty: 'easy',
        category: 'festival',
        timeLimit: 30,
        reward: {
          points: 200,
          badge: 'Festival Planner',
          cashback: 100
        },
        tasks: [
          {
            id: '2-1',
            title: {
              en: 'Make a list of things to buy',
              hi: 'खरीदारी की सूची बनाएं'
            },
            description: {
              en: 'Write down all items you want to buy for Diwali',
              hi: 'दिवाली के लिए जो चीजें खरीदनी हैं उनकी सूची बनाएं'
            },
            type: 'document',
            isCompleted: false
          },
          {
            id: '2-2',
            title: {
              en: 'Set a total budget',
              hi: 'कुल बजट तय करें'
            },
            description: {
              en: 'Decide how much money you can spend in total',
              hi: 'तय करें कि कुल कितने पैसे खर्च कर सकते हैं'
            },
            type: 'calculate',
            isCompleted: false
          }
        ],
        isActive: false,
        isCompleted: false,
        progress: 0,
        participants: 1564
      },
      {
        id: '3',
        title: {
          en: 'Emergency Fund Starter',
          hi: 'आपातकाल के लिए बचत शुरुआत'
        },
        description: {
          en: 'Build your first ₹500 emergency fund step by step',
          hi: 'कदम दर कदम अपना पहला ₹500 का इमरजेंसी फंड बनाएं'
        },
        icon: 'Shield',
        difficulty: 'easy',
        category: 'emergency',
        timeLimit: 14,
        reward: {
          points: 300,
          badge: 'Emergency Planner',
          cashback: 50
        },
        tasks: [
          {
            id: '3-1',
            title: {
              en: 'Find a safe place to keep money',
              hi: 'पैसे रखने की सुरक्षित जगह ढूंढें'
            },
            description: {
              en: 'Choose a jar, box, or bank account for emergency money',
              hi: 'इमरजेंसी पैसों के लिए डिब्बा, बक्सा या बैंक खाता चुनें'
            },
            type: 'learn',
            isCompleted: false
          },
          {
            id: '3-2',
            title: {
              en: 'Save ₹50 this week',
              hi: 'इस हफ्ते ₹50 बचाएं'
            },
            description: {
              en: 'Put ₹50 in your emergency fund',
              hi: 'अपने इमरजेंसी फंड में ₹50 रखें'
            },
            type: 'save',
            isCompleted: false
          }
        ],
        isActive: false,
        isCompleted: false,
        progress: 0,
        participants: 892
      },
      {
        id: '4',
        title: {
          en: 'Smart Grocery Shopping',
          hi: 'समझदारी से राशन की खरीदारी'
        },
        description: {
          en: 'Learn to save money while buying groceries',
          hi: 'राशन खरीदते समय पैसे बचाना सीखें'
        },
        icon: 'ShoppingCart',
        difficulty: 'easy',
        category: 'budgeting',
        timeLimit: 7,
        reward: {
          points: 150,
          badge: 'Smart Shopper'
        },
        tasks: [
          {
            id: '4-1',
            title: {
              en: 'Make a shopping list before going',
              hi: 'जाने से पहले खरीदारी की सूची बनाएं'
            },
            description: {
              en: 'Write what you need to buy before going to market',
              hi: 'बाजार जाने से पहले लिखें कि क्या खरीदना है'
            },
            type: 'document',
            isCompleted: false
          },
          {
            id: '4-2',
            title: {
              en: 'Compare prices of 3 shops',
              hi: '3 दुकानों के दाम की तुलना करें'
            },
            description: {
              en: 'Check prices at different shops for the same item',
              hi: 'एक ही चीज के लिए अलग दुकानों के दाम देखें'
            },
            type: 'learn',
            isCompleted: false
          }
        ],
        isActive: false,
        isCompleted: false,
        progress: 0,
        participants: 1205
      }
    ];

    // Load saved challenge states
    this.loadChallengeStates();
  }

  // Get all available challenges
  getChallenges(): Challenge[] {
    return this.challenges;
  }

  // Get active challenges
  getActiveChallenges(): Challenge[] {
    return this.challenges.filter(c => c.isActive);
  }

  // Get completed challenges
  getCompletedChallenges(): Challenge[] {
    return this.challenges.filter(c => c.isCompleted);
  }

  // Start a challenge
  startChallenge(challengeId: string): void {
    const challenge = this.challenges.find(c => c.id === challengeId);
    if (!challenge || challenge.isActive || challenge.isCompleted) {
      return;
    }

    challenge.isActive = true;
    challenge.startedAt = new Date();
    challenge.progress = 0;

    // Add to user's active challenges
    if (!this.userProgress.activeChallenges.includes(challengeId)) {
      this.userProgress.activeChallenges.push(challengeId);
    }

    this.saveChallengeStates();
    this.saveUserProgress();
    this.emit('challengeStarted', { challenge });
  }

  // Complete a task
  completeTask(challengeId: string, taskId: string, value?: number): void {
    const challenge = this.challenges.find(c => c.id === challengeId);
    if (!challenge || !challenge.isActive) return;

    const task = challenge.tasks.find(t => t.id === taskId);
    if (!task || task.isCompleted) return;

    // Mark task as completed
    task.isCompleted = true;
    task.completedAt = new Date();
    if (value !== undefined) {
      task.value = value;
    }

    // Update challenge progress
    const completedTasks = challenge.tasks.filter(t => t.isCompleted).length;
    challenge.progress = (completedTasks / challenge.tasks.length) * 100;

    // Check if challenge is complete
    if (challenge.progress === 100) {
      this.completeChallenge(challengeId);
    }

    this.saveChallengeStates();
    this.emit('taskCompleted', { challenge, task });
  }

  // Complete entire challenge
  private completeChallenge(challengeId: string): void {
    const challenge = this.challenges.find(c => c.id === challengeId);
    if (!challenge) return;

    challenge.isActive = false;
    challenge.isCompleted = true;
    challenge.completedAt = new Date();
    challenge.progress = 100;

    // Update user progress
    this.userProgress.totalPoints += challenge.reward.points;
    
    if (challenge.reward.badge) {
      this.userProgress.badges.push(challenge.reward.badge);
    }

    // Move from active to completed
    const activeIndex = this.userProgress.activeChallenges.indexOf(challengeId);
    if (activeIndex > -1) {
      this.userProgress.activeChallenges.splice(activeIndex, 1);
    }
    
    if (!this.userProgress.completedChallenges.includes(challengeId)) {
      this.userProgress.completedChallenges.push(challengeId);
    }

    // Add achievement
    const achievement: Achievement = {
      id: uuidv4(),
      name: challenge.title,
      description: {
        en: `Completed: ${challenge.title.en}`,
        hi: `पूरा किया: ${challenge.title.hi}`
      },
      icon: challenge.icon,
      earnedAt: new Date(),
      points: challenge.reward.points
    };
    this.userProgress.achievements.push(achievement);

    this.saveChallengeStates();
    this.saveUserProgress();
    this.emit('challengeCompleted', { challenge, achievement });
  }

  // Get user progress
  getUserProgress(): UserProgress {
    return this.userProgress;
  }

  // Get challenge by ID
  getChallengeById(id: string): Challenge | undefined {
    return this.challenges.find(c => c.id === id);
  }

  // Reset a challenge (for testing)
  resetChallenge(challengeId: string): void {
    const challenge = this.challenges.find(c => c.id === challengeId);
    if (!challenge) return;

    challenge.isActive = false;
    challenge.isCompleted = false;
    challenge.startedAt = undefined;
    challenge.completedAt = undefined;
    challenge.progress = 0;

    // Reset all tasks
    challenge.tasks.forEach(task => {
      task.isCompleted = false;
      task.completedAt = undefined;
      task.value = undefined;
    });

    // Update user progress
    const activeIndex = this.userProgress.activeChallenges.indexOf(challengeId);
    if (activeIndex > -1) {
      this.userProgress.activeChallenges.splice(activeIndex, 1);
    }

    const completedIndex = this.userProgress.completedChallenges.indexOf(challengeId);
    if (completedIndex > -1) {
      this.userProgress.completedChallenges.splice(completedIndex, 1);
    }

    this.saveChallengeStates();
    this.saveUserProgress();
    this.emit('challengeReset', { challenge });
  }

  // Event management
  on(event: string, callback: Function): void {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, []);
    }
    this.eventListeners.get(event)!.push(callback);
  }

  off(event: string, callback: Function): void {
    const listeners = this.eventListeners.get(event);
    if (listeners) {
      const index = listeners.indexOf(callback);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    }
  }

  private emit(event: string, data: any): void {
    const listeners = this.eventListeners.get(event);
    if (listeners) {
      listeners.forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error('Error in challenge event listener:', error);
        }
      });
    }
  }

  // Persistence
  private saveChallengeStates(): void {
    try {
      localStorage.setItem('trustwise-challenges', JSON.stringify(this.challenges));
    } catch (error) {
      console.error('Failed to save challenge states:', error);
    }
  }

  private loadChallengeStates(): void {
    try {
      const saved = localStorage.getItem('trustwise-challenges');
      if (saved) {
        const savedChallenges = JSON.parse(saved);
        // Merge saved states with default challenges
        savedChallenges.forEach((saved: Challenge) => {
          const challenge = this.challenges.find(c => c.id === saved.id);
          if (challenge) {
            challenge.isActive = saved.isActive || false;
            challenge.isCompleted = saved.isCompleted || false;
            challenge.startedAt = saved.startedAt ? new Date(saved.startedAt) : undefined;
            challenge.completedAt = saved.completedAt ? new Date(saved.completedAt) : undefined;
            challenge.progress = saved.progress || 0;
            
            // Merge task states
            saved.tasks.forEach((savedTask: ChallengeTask) => {
              const task = challenge.tasks.find(t => t.id === savedTask.id);
              if (task) {
                task.isCompleted = savedTask.isCompleted || false;
                task.completedAt = savedTask.completedAt ? new Date(savedTask.completedAt) : undefined;
                task.value = savedTask.value;
              }
            });
          }
        });
      }
    } catch (error) {
      console.error('Failed to load challenge states:', error);
    }
  }

  private saveUserProgress(): void {
    try {
      localStorage.setItem('trustwise-user-progress', JSON.stringify(this.userProgress));
    } catch (error) {
      console.error('Failed to save user progress:', error);
    }
  }

  private loadUserProgress(): UserProgress {
    try {
      const saved = localStorage.getItem('trustwise-user-progress');
      if (saved) {
        const progress = JSON.parse(saved);
        // Convert date strings back to Date objects
        progress.achievements = progress.achievements?.map((a: any) => ({
          ...a,
          earnedAt: new Date(a.earnedAt)
        })) || [];
        return progress;
      }
    } catch (error) {
      console.error('Failed to load user progress:', error);
    }

    // Default user progress
    return {
      userId: 'default',
      totalPoints: 0,
      badges: [],
      completedChallenges: [],
      activeChallenges: [],
      achievements: []
    };
  }
}

export const challengeService = new ChallengeService();
export default ChallengeService;