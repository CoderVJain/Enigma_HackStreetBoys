import { v4 as uuidv4 } from 'uuid';

export interface JourneyStage {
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
  completed: boolean;
  unlocked: boolean;
  progress: number; // 0-100
  lessons: Lesson[];
  quiz: Quiz;
  practicalExercises: PracticalExercise[];
  completionCriteria: {
    lessonsCompleted: number;
    quizPassed: boolean;
    exercisesCompleted: number;
    minimumScore: number;
  };
  rewards: {
    points: number;
    badge: string;
    certificate?: string;
  };
  estimatedTimeMinutes: number;
}

export interface Lesson {
  id: string;
  title: {
    en: string;
    hi: string;
  };
  content: {
    en: string;
    hi: string;
  };
  type: 'text' | 'video' | 'interactive';
  duration: number; // minutes
  completed: boolean;
  keyPoints: {
    en: string[];
    hi: string[];
  };
  examples: {
    en: string[];
    hi: string[];
  };
}

export interface Quiz {
  id: string;
  title: {
    en: string;
    hi: string;
  };
  questions: QuizQuestion[];
  passingScore: number; // percentage
  completed: boolean;
  score?: number;
  attempts: number;
  maxAttempts: number;
}

export interface QuizQuestion {
  id: string;
  question: {
    en: string;
    hi: string;
  };
  options: {
    en: string[];
    hi: string[];
  };
  correctAnswer: number; // index of correct option
  explanation: {
    en: string;
    hi: string;
  };
  points: number;
}

export interface PracticalExercise {
  id: string;
  title: {
    en: string;
    hi: string;
  };
  description: {
    en: string;
    hi: string;
  };
  type: 'calculation' | 'planning' | 'tracking' | 'goal-setting';
  completed: boolean;
  steps: {
    en: string[];
    hi: string[];
  };
  template?: any; // For budgeting templates, calculators, etc.
}

export interface JourneyProgress {
  userId: string;
  currentStage: string;
  totalProgress: number; // Overall journey progress 0-100
  stagesCompleted: string[];
  totalPoints: number;
  badges: string[];
  certificates: string[];
  startedAt: Date;
  lastUpdated: Date;
  streak: number; // Days of consecutive learning
}

class FinancialJourneyService {
  private stages: JourneyStage[] = [];
  private userProgress: JourneyProgress;
  private eventListeners: Map<string, Function[]> = new Map();

  constructor() {
    this.userProgress = this.loadUserProgress();
    this.initializeJourney();
  }

  private initializeJourney(): void {
    this.stages = [
      {
        id: 'basic-savings',
        title: {
          en: 'Basic Savings',
          hi: 'बुनियादी बचत'
        },
        description: {
          en: 'Learn to save and track expenses',
          hi: 'बचत करना और खर्च ट्रैक करना सीखें'
        },
        icon: 'PiggyBank',
        completed: false,
        unlocked: true,
        progress: 0,
        estimatedTimeMinutes: 30,
        lessons: [
          {
            id: 'saving-basics',
            title: {
              en: 'Why Saving is Important',
              hi: 'बचत क्यों जरूरी है'
            },
            content: {
              en: `Saving money is the foundation of financial security. Even small amounts saved regularly can grow into substantial funds over time. 

**Why Save?**
- Emergency situations (medical, job loss)
- Future goals (marriage, education, house)
- Peace of mind and financial independence

**How Much to Save?**
Start with just ₹10-20 per day. Even ₹10 saved daily becomes ₹3,650 in a year!

**Where to Keep Savings?**
- Piggy bank or jar at home
- Bank savings account
- Fixed deposits for longer goals`,
              hi: `पैसे बचाना वित्तीय सुरक्षा की नींव है। नियमित रूप से बचाई गई छोटी रकम भी समय के साथ बड़ी राशि बन सकती है।

**बचत क्यों करें?**
- आपातकालीन स्थितियां (चिकित्सा, नौकरी का जाना)
- भविष्य के लक्ष्य (शादी, शिक्षा, घर)
- मानसिक शांति और वित्तीय स्वतंत्रता

**कितनी बचत करें?**
दिन में सिर्फ ₹10-20 से शुरुआत करें। रोज ₹10 बचाना भी साल में ₹3,650 हो जाता है!

**बचत कहाँ रखें?**
- घर में गुल्लक या डिब्बा
- बैंक बचत खाता
- लंबे लक्ष्यों के लिए फिक्स्ड डिपॉजिट`
            },
            type: 'text',
            duration: 10,
            completed: false,
            keyPoints: {
              en: [
                'Start small - even ₹10/day matters',
                'Consistency is more important than amount',
                'Have a specific goal for your savings',
                'Keep emergency fund separate'
              ],
              hi: [
                'छोटी शुरुआत करें - ₹10/दिन भी मायने रखता है',
                'राशि से ज्यादा नियमितता जरूरी है',
                'बचत का कोई खास मकसद रखें',
                'इमरजेंसी फंड अलग रखें'
              ]
            },
            examples: {
              en: [
                'Save ₹20 daily = ₹600/month = ₹7,200/year',
                'Skip one chai daily (₹5) = ₹1,825/year',
                'Walk instead of auto once a week = Save ₹2,000/year'
              ],
              hi: [
                'रोज ₹20 बचत = ₹600/महीना = ₹7,200/साल',
                'रोज एक चाय छोड़ें (₹5) = ₹1,825/साल',
                'हफ्ते में एक बार ऑटो की बजाय पैदल = ₹2,000/साल बचत'
              ]
            }
          },
          {
            id: 'expense-tracking',
            title: {
              en: 'Track Your Daily Expenses',
              hi: 'अपने दैनिक खर्चे ट्रैक करें'
            },
            content: {
              en: `Knowing where your money goes is crucial for saving more. Many people are surprised to discover their spending patterns.

**Simple Tracking Method:**
1. Write down every expense, no matter how small
2. Categorize expenses: Food, Transport, Entertainment, etc.
3. Review weekly to identify patterns
4. Find areas where you can reduce spending

**Easy Categories:**
- Essential: Rent, groceries, utilities
- Important: Transportation, education
- Nice-to-have: Entertainment, dining out
- Unnecessary: Impulse purchases

**Digital vs Paper:**
- Use a notebook or phone app
- Take photos of receipts
- Review at the end of each day`,
              hi: `आपका पैसा कहाँ जाता है, यह जानना ज्यादा बचत के लिए जरूरी है। कई लोगों को अपने खर्च के पैटर्न देखकर हैरानी होती है।

**आसान ट्रैकिंग तरीका:**
1. हर खर्च लिखें, चाहे कितना भी छोटा हो
2. खर्चों को बांटें: खाना, यातायात, मनोरंजन, आदि
3. हफ्ते में रिव्यू करें और पैटर्न पहचानें
4. कम खर्च करने की जगह खोजें

**आसान श्रेणियां:**
- जरूरी: किराया, राशन, बिजली-पानी
- महत्वपूर्ण: यातायात, शिक्षा
- अच्छा होगा: मनोरंजन, बाहर खाना
- गैर-जरूरी: अचानक की खरीदारी

**डिजिटल बनाम कागज:**
- नोटबुक या फोन ऐप का इस्तेमाल करें
- रसीदों की फोटो लें
- दिन के अंत में रिव्यू करें`
            },
            type: 'interactive',
            duration: 15,
            completed: false,
            keyPoints: {
              en: [
                'Track every expense, even ₹5 chai',
                'Use categories to organize spending',
                'Review weekly to find savings opportunities',
                'Small leaks sink big ships'
              ],
              hi: [
                'हर खर्च ट्रैक करें, ₹5 की चाय भी',
                'खर्चों को व्यवस्थित करने के लिए श्रेणियों का उपयोग करें',
                'बचत के अवसर खोजने के लिए साप्ताहिक समीक्षा करें',
                'छोटे छेद बड़े जहाज डुबोते हैं'
              ]
            },
            examples: {
              en: [
                'Daily chai: ₹10 × 30 = ₹300/month',
                'Auto rides: ₹50 × 20 = ₹1,000/month',
                'Snacks: ₹20 × 15 = ₹300/month'
              ],
              hi: [
                'रोज की चाय: ₹10 × 30 = ₹300/महीना',
                'ऑटो की सवारी: ₹50 × 20 = ₹1,000/महीना',
                'नाश्ता: ₹20 × 15 = ₹300/महीना'
              ]
            }
          }
        ],
        quiz: {
          id: 'basic-savings-quiz',
          title: {
            en: 'Basic Savings Quiz',
            hi: 'बुनियादी बचत क्विज़'
          },
          questions: [
            {
              id: 'q1',
              question: {
                en: 'What is the minimum amount you should start saving daily?',
                hi: 'रोजाना आपको कम से कम कितनी रकम बचाना शुरू करना चाहिए?'
              },
              options: {
                en: ['₹100', '₹50', '₹10', '₹500'],
                hi: ['₹100', '₹50', '₹10', '₹500']
              },
              correctAnswer: 2,
              explanation: {
                en: 'Starting with just ₹10 daily makes saving a habit without financial strain.',
                hi: 'रोज सिर्फ ₹10 से शुरुआत करने से बिना वित्तीय तनाव के बचत की आदत बन जाती है।'
              },
              points: 10
            },
            {
              id: 'q2',
              question: {
                en: 'Why is expense tracking important?',
                hi: 'खर्च ट्रैकिंग क्यों जरूरी है?'
              },
              options: {
                en: [
                  'To show off to friends',
                  'To identify spending patterns and save more',
                  'It\'s not important',
                  'Banks require it'
                ],
                hi: [
                  'दोस्तों को दिखाने के लिए',
                  'खर्च के पैटर्न पहचानने और ज्यादा बचत के लिए',
                  'यह जरूरी नहीं है',
                  'बैंकों को इसकी जरूरत है'
                ]
              },
              correctAnswer: 1,
              explanation: {
                en: 'Tracking helps identify where money goes and find opportunities to save more.',
                hi: 'ट्रैकिंग से पता चलता है कि पैसा कहाँ जाता है और कहाँ ज्यादा बचत कर सकते हैं।'
              },
              points: 10
            }
          ],
          passingScore: 70,
          completed: false,
          attempts: 0,
          maxAttempts: 3
        },
        practicalExercises: [
          {
            id: 'create-piggy-bank',
            title: {
              en: 'Create Your First Piggy Bank',
              hi: 'अपना पहला गुल्लक बनाएं'
            },
            description: {
              en: 'Set up a simple savings system at home',
              hi: 'घर पर एक सरल बचत प्रणाली स्थापित करें'
            },
            type: 'planning',
            completed: false,
            steps: {
              en: [
                'Find a jar, box, or container',
                'Label it with your savings goal',
                'Decide daily savings amount (₹10-50)',
                'Put it in a safe, visible place',
                'Add money daily for 7 days'
              ],
              hi: [
                'एक डिब्बा, बक्सा या कंटेनर ढूंढें',
                'अपने बचत लक्ष्य के साथ लेबल लगाएं',
                'दैनिक बचत राशि तय करें (₹10-50)',
                'इसे सुरक्षित, दिखाई देने वाली जगह रखें',
                '7 दिन तक रोज पैसे डालें'
              ]
            }
          }
        ],
        completionCriteria: {
          lessonsCompleted: 2,
          quizPassed: true,
          exercisesCompleted: 1,
          minimumScore: 70
        },
        rewards: {
          points: 100,
          badge: 'Savings Starter',
          certificate: 'Basic Savings Certificate'
        }
      },
      {
        id: 'smart-spending',
        title: {
          en: 'Smart Spending',
          hi: 'स्मार्ट खर्च'
        },
        description: {
          en: 'Budget wisely and avoid overspending',
          hi: 'बुद्धिमानी से बजट बनाएं और अधिक खर्च से बचें'
        },
        icon: 'Coins',
        completed: false,
        unlocked: true,
        progress: 0,
        estimatedTimeMinutes: 45,
        lessons: [
          {
            id: 'budgeting-basics',
            title: {
              en: 'The 50-30-20 Rule',
              hi: '50-30-20 नियम'
            },
            content: {
              en: `The 50-30-20 rule is a simple way to manage your money effectively.

**How it Works:**
- 50% for NEEDS (rent, food, utilities, transport)
- 30% for WANTS (entertainment, dining out, hobbies)
- 20% for SAVINGS & INVESTMENTS

**Example with ₹20,000 monthly income:**
- ₹10,000 for needs (rent, groceries, bills)
- ₹6,000 for wants (movies, shopping, eating out)
- ₹4,000 for savings and investments

**Adjusting for Indian Families:**
If 50% isn't enough for needs, try 60-30-10 or 70-20-10.
The key is consistency, not perfection.`,
              hi: `50-30-20 नियम आपके पैसे को प्रभावी रूप से प्रबंधित करने का एक सरल तरीका है।

**यह कैसे काम करता है:**
- 50% जरूरतों के लिए (किराया, खाना, बिल, यातायात)
- 30% चाहतों के लिए (मनोरंजन, बाहर खाना, शौक)
- 20% बचत और निवेश के लिए

**₹20,000 मासिक आय के साथ उदाहरण:**
- ₹10,000 जरूरतों के लिए (किराया, राशन, बिल)
- ₹6,000 चाहतों के लिए (फिल्में, शॉपिंग, बाहर खाना)
- ₹4,000 बचत और निवेश के लिए

**भारतीय परिवारों के लिए समायोजन:**
अगर जरूरतों के लिए 50% काफी नहीं है, तो 60-30-10 या 70-20-10 करें।
मुख्य बात निरंतरता है, पूर्णता नहीं।`
            },
            type: 'interactive',
            duration: 20,
            completed: false,
            keyPoints: {
              en: [
                'Needs vs Wants - know the difference',
                'Save at least 10-20% of income',
                'Track spending in each category',
                'Adjust percentages based on life situation'
              ],
              hi: [
                'जरूरत बनाम चाहत - अंतर जानें',
                'आय का कम से कम 10-20% बचाएं',
                'हर श्रेणी में खर्च ट्रैक करें',
                'जीवन स्थिति के अनुसार प्रतिशत समायोजित करें'
              ]
            },
            examples: {
              en: [
                'Need: Rice, dal, vegetables',
                'Want: Pizza, ice cream',
                'Need: Bus fare to work',
                'Want: Auto when bus is available'
              ],
              hi: [
                'जरूरत: चावल, दाल, सब्जियां',
                'चाहत: पिज्जा, आइसक्रीम',
                'जरूरत: काम के लिए बस का किराया',
                'चाहत: बस उपलब्ध होने पर भी ऑटो'
              ]
            }
          }
        ],
        quiz: {
          id: 'smart-spending-quiz',
          title: {
            en: 'Smart Spending Quiz',
            hi: 'स्मार्ट खर्च क्विज़'
          },
          questions: [
            {
              id: 'q1',
              question: {
                en: 'According to 50-30-20 rule, how much should you save from ₹10,000 income?',
                hi: '50-30-20 नियम के अनुसार, ₹10,000 आय से कितनी बचत करनी चाहिए?'
              },
              options: {
                en: ['₹1,000', '₹2,000', '₹3,000', '₹5,000'],
                hi: ['₹1,000', '₹2,000', '₹3,000', '₹5,000']
              },
              correctAnswer: 1,
              explanation: {
                en: '20% of ₹10,000 is ₹2,000 for savings and investments.',
                hi: '₹10,000 का 20% यानी ₹2,000 बचत और निवेश के लिए।'
              },
              points: 15
            }
          ],
          passingScore: 70,
          completed: false,
          attempts: 0,
          maxAttempts: 3
        },
        practicalExercises: [
          {
            id: 'create-budget',
            title: {
              en: 'Create Your First Budget',
              hi: 'अपना पहला बजट बनाएं'
            },
            description: {
              en: 'Plan your monthly expenses using 50-30-20 rule',
              hi: '50-30-20 नियम का उपयोग करके मासिक खर्चों की योजना बनाएं'
            },
            type: 'planning',
            completed: false,
            steps: {
              en: [
                'Calculate your monthly income',
                'List all your needs (50%)',
                'List your wants (30%)',
                'Set savings target (20%)',
                'Track for one week'
              ],
              hi: [
                'अपनी मासिक आय का हिसाब लगाएं',
                'अपनी सभी जरूरतों की सूची बनाएं (50%)',
                'अपनी चाहतों की सूची बनाएं (30%)',
                'बचत का लक्ष्य रखें (20%)',
                'एक सप्ताह तक ट्रैक करें'
              ]
            }
          }
        ],
        completionCriteria: {
          lessonsCompleted: 1,
          quizPassed: true,
          exercisesCompleted: 1,
          minimumScore: 70
        },
        rewards: {
          points: 150,
          badge: 'Budget Master'
        }
      },
      {
        id: 'credit-readiness',
        title: {
          en: 'Credit Readiness',
          hi: 'क्रेडिट तैयारी'
        },
        description: {
          en: 'Build credit score and understand loans',
          hi: 'क्रेडिट स्कोर बनाएं और लोन समझें'
        },
        icon: 'CreditCard',
        completed: false,
        unlocked: true,
        progress: 0,
        estimatedTimeMinutes: 60,
        lessons: [
          {
            id: 'credit-score-basics',
            title: {
              en: 'Understanding Credit Score',
              hi: 'क्रेडिट स्कोर समझना'
            },
            content: {
              en: `Your credit score is like a report card for how you handle borrowed money.

**What is Credit Score?**
A 3-digit number (300-900) that shows how reliable you are with loans and credit cards.

**Why it Matters:**
- Higher score = easier loan approval
- Better interest rates
- Higher credit limits
- Faster processing

**How to Build Credit Score:**
1. Start with a secured credit card
2. Pay all bills on time
3. Keep credit utilization low (<30%)
4. Don't close old cards
5. Check score regularly (free apps available)`,
              hi: `आपका क्रेडिट स्कोर यह दिखाता है कि आप उधार के पैसे को कितनी अच्छी तरह संभालते हैं।

**क्रेडिट स्कोर क्या है?**
3 अंकों की संख्या (300-900) जो दिखाती है कि आप लोन और क्रेडिट कार्ड के साथ कितने विश्वसनीय हैं।

**यह क्यों मायने रखता है:**
- ऊंचा स्कोर = आसान लोन अप्रूवल
- बेहतर ब्याज दरें
- अधिक क्रेडिट लिमिट
- तेज प्रोसेसिंग

**क्रेडिट स्कोर कैसे बनाएं:**
1. सिक्योर्ड क्रेडिट कार्ड से शुरुआत करें
2. सभी बिल समय पर भरें
3. क्रेडिट का कम इस्तेमाल करें (<30%)
4. पुराने कार्ड बंद न करें
5. स्कोर नियमित चेक करें (फ्री ऐप्स उपलब्ध)`
            },
            type: 'text',
            duration: 25,
            completed: false,
            keyPoints: {
              en: [
                'Pay all bills on time - most important factor',
                'Use less than 30% of credit limit',
                'Don\'t apply for multiple cards at once',
                'Check credit report annually for errors'
              ],
              hi: [
                'सभी बिल समय पर भरें - सबसे महत्वपूर्ण कारक',
                'क्रेडिट लिमिट का 30% से कम इस्तेमाल करें',
                'एक साथ कई कार्डों के लिए अप्लाई न करें',
                'गलतियों के लिए साल में एक बार क्रेडिट रिपोर्ट चेक करें'
              ]
            },
            examples: {
              en: [
                'Good: Pay ₹5,000 bill on ₹10,000 limit',
                'Bad: Max out ₹10,000 credit limit',
                'Good: Pay minimum amount on time',
                'Best: Pay full amount before due date'
              ],
              hi: [
                'अच्छा: ₹10,000 लिमिट पर ₹5,000 का बिल भरना',
                'बुरा: ₹10,000 क्रेडिट लिमिट पूरी भर देना',
                'अच्छा: मिनिमम राशि समय पर भरना',
                'सर्वोत्तम: ड्यू डेट से पहले पूरी राशि भरना'
              ]
            }
          }
        ],
        quiz: {
          id: 'credit-readiness-quiz',
          title: {
            en: 'Credit Readiness Quiz',
            hi: 'क्रेडिट तैयारी क्विज़'
          },
          questions: [
            {
              id: 'q1',
              question: {
                en: 'What is a good credit score range in India?',
                hi: 'भारत में अच्छे क्रेडिट स्कोर की रेंज क्या है?'
              },
              options: {
                en: ['300-500', '500-650', '650-750', '750-900'],
                hi: ['300-500', '500-650', '650-750', '750-900']
              },
              correctAnswer: 3,
              explanation: {
                en: 'A credit score of 750-900 is considered excellent and gets you the best loan terms.',
                hi: '750-900 का क्रेडिट स्कोर उत्कृष्ट माना जाता है और सबसे अच्छी लोन शर्तें मिलती हैं।'
              },
              points: 20
            }
          ],
          passingScore: 70,
          completed: false,
          attempts: 0,
          maxAttempts: 3
        },
        practicalExercises: [],
        completionCriteria: {
          lessonsCompleted: 1,
          quizPassed: true,
          exercisesCompleted: 0,
          minimumScore: 70
        },
        rewards: {
          points: 200,
          badge: 'Credit Builder'
        }
      },
      {
        id: 'investment-awareness',
        title: {
          en: 'Investment Awareness',
          hi: 'निवेश जागरूकता'
        },
        description: {
          en: 'Grow wealth through smart investments',
          hi: 'स्मार्ट निवेश से धन बढ़ाएं'
        },
        icon: 'TrendingUp',
        completed: false,
        unlocked: true,
        progress: 0,
        estimatedTimeMinutes: 90,
        lessons: [
          {
            id: 'investment-basics',
            title: {
              en: 'Investment Fundamentals',
              hi: 'निवेश की बुनियादी बातें'
            },
            content: {
              en: `Investment is putting your money to work to earn more money over time.

**Why Invest?**
- Beat inflation (prices rise every year)
- Build wealth for long-term goals
- Create passive income
- Financial independence

**Basic Investment Options in India:**
1. **Fixed Deposits (FD)**: Safe, low returns (6-7%)
2. **Mutual Funds**: Medium risk, good returns (10-12%)
3. **Stocks**: High risk, high returns (variable)
4. **PPF**: Tax-free, 15-year lock-in (7-8%)
5. **Gold**: Inflation hedge, cultural value

**Golden Rules:**
- Start early, even with small amounts
- Diversify - don't put all eggs in one basket
- Stay invested for long term
- Invest regularly (SIP)`,
              hi: `निवेश का मतलब है अपने पैसे को काम पर लगाना ताकि समय के साथ और पैसा कमा सकें।

**निवेश क्यों करें?**
- महंगाई को हराने के लिए (हर साल दामें बढ़ते हैं)
- लंबी अवधि के लक्ष्यों के लिए धन बनाना
- निष्क्रिय आय बनाना
- वित्तीय स्वतंत्रता

**भारत में बुनियादी निवेश विकल्प:**
1. **फिक्स्ड डिपॉजिट (FD)**: सुरक्षित, कम रिटर्न (6-7%)
2. **म्यूचुअल फंड**: मध्यम जोखिम, अच्छे रिटर्न (10-12%)
3. **शेयर**: उच्च जोखिम, उच्च रिटर्न (परिवर्तनीय)
4. **PPF**: टैक्स-फ्री, 15 साल लॉक-इन (7-8%)
5. **सोना**: महंगाई से बचाव, सांस्कृतिक मूल्य

**सुनहरे नियम:**
- जल्दी शुरुआत करें, छोटी राशि से भी
- विविधीकरण करें - सभी अंडे एक टोकरी में न रखें
- लंबी अवधि के लिए निवेशित रहें
- नियमित निवेश करें (SIP)`
            },
            type: 'text',
            duration: 30,
            completed: false,
            keyPoints: {
              en: [
                'Time is your biggest asset in investing',
                'SIP of ₹500/month can become ₹10+ lakhs in 20 years',
                'Never invest borrowed money',
                'Understand what you invest in'
              ],
              hi: [
                'निवेश में समय आपकी सबसे बड़ी संपत्ति है',
                '₹500/महीना SIP 20 साल में ₹10+ लाख हो सकता है',
                'कभी भी उधार के पैसे निवेश न करें',
                'जिसमें निवेश करें उसे समझें'
              ]
            },
            examples: {
              en: [
                '₹1,000 SIP for 10 years = ₹2.3 lakhs (12% return)',
                '₹500 SIP for 20 years = ₹9.9 lakhs (12% return)',
                'Starting at age 25 vs 35 = 3x more wealth'
              ],
              hi: [
                '₹1,000 SIP 10 साल के लिए = ₹2.3 लाख (12% रिटर्न)',
                '₹500 SIP 20 साल के लिए = ₹9.9 लाख (12% रिटर्न)',
                '25 साल की उम्र में शुरू बनाम 35 साल = 3 गुना ज्यादा संपत्ति'
              ]
            }
          }
        ],
        quiz: {
          id: 'investment-quiz',
          title: {
            en: 'Investment Awareness Quiz',
            hi: 'निवेश जागरूकता क्विज़'
          },
          questions: [
            {
              id: 'q1',
              question: {
                en: 'What is SIP in mutual funds?',
                hi: 'म्यूचुअल फंड में SIP क्या है?'
              },
              options: {
                en: [
                  'Single Investment Plan',
                  'Systematic Investment Plan',
                  'Safe Investment Plan',
                  'Special Investment Plan'
                ],
                hi: [
                  'सिंगल इन्वेस्टमेंट प्लान',
                  'सिस्टमेटिक इन्वेस्टमेंट प्लान',
                  'सेफ इन्वेस्टमेंट प्लान',
                  'स्पेशल इन्वेस्टमेंट प्लान'
                ]
              },
              correctAnswer: 1,
              explanation: {
                en: 'SIP stands for Systematic Investment Plan - investing fixed amount regularly.',
                hi: 'SIP का मतलब सिस्टमेटिक इन्वेस्टमेंट प्लान है - नियमित रूप से निश्चित राशि निवेश करना।'
              },
              points: 25
            }
          ],
          passingScore: 70,
          completed: false,
          attempts: 0,
          maxAttempts: 3
        },
        practicalExercises: [],
        completionCriteria: {
          lessonsCompleted: 1,
          quizPassed: true,
          exercisesCompleted: 0,
          minimumScore: 70
        },
        rewards: {
          points: 300,
          badge: 'Investment Explorer',
          certificate: 'Investment Fundamentals Certificate'
        }
      }
    ];

    // Load saved progress
    this.loadJourneyStates();
  }

  // Get all stages
  getStages(): JourneyStage[] {
    return this.stages;
  }

  // Get stage by ID
  getStageById(id: string): JourneyStage | undefined {
    return this.stages.find(s => s.id === id);
  }

  // Start a lesson
  startLesson(stageId: string, lessonId: string): void {
    const stage = this.stages.find(s => s.id === stageId);
    if (!stage || !stage.unlocked) return;

    const lesson = stage.lessons.find(l => l.id === lessonId);
    if (!lesson) return;

    this.emit('lessonStarted', { stage, lesson });
  }

  // Complete a lesson
  completeLesson(stageId: string, lessonId: string): void {
    const stage = this.stages.find(s => s.id === stageId);
    if (!stage) return;

    const lesson = stage.lessons.find(l => l.id === lessonId);
    if (!lesson || lesson.completed) return;

    lesson.completed = true;
    this.updateStageProgress(stage);
    this.saveJourneyStates();
    this.emit('lessonCompleted', { stage, lesson });
  }

  // Take quiz
  takeQuiz(stageId: string, answers: number[]): { score: number; passed: boolean; results: boolean[] } {
    const stage = this.stages.find(s => s.id === stageId);
    if (!stage) return { score: 0, passed: false, results: [] };

    const quiz = stage.quiz;
    quiz.attempts++;

    // Calculate score
    const results = quiz.questions.map((q, index) => answers[index] === q.correctAnswer);
    const correctAnswers = results.filter(r => r).length;
    const score = Math.round((correctAnswers / quiz.questions.length) * 100);
    
    quiz.score = score;
    const passed = score >= quiz.passingScore;
    
    if (passed) {
      quiz.completed = true;
    }

    this.updateStageProgress(stage);
    this.saveJourneyStates();
    this.emit('quizCompleted', { stage, quiz, score, passed });

    return { score, passed, results };
  }

  // Complete exercise
  completeExercise(stageId: string, exerciseId: string): void {
    const stage = this.stages.find(s => s.id === stageId);
    if (!stage) return;

    const exercise = stage.practicalExercises.find(e => e.id === exerciseId);
    if (!exercise || exercise.completed) return;

    exercise.completed = true;
    this.updateStageProgress(stage);
    this.saveJourneyStates();
    this.emit('exerciseCompleted', { stage, exercise });
  }

  // Update stage progress
  private updateStageProgress(stage: JourneyStage): void {
    const completedLessons = stage.lessons.filter(l => l.completed).length;
    const quizCompleted = stage.quiz.completed ? 1 : 0;
    const completedExercises = stage.practicalExercises.filter(e => e.completed).length;
    
    const totalItems = stage.lessons.length + 1 + stage.practicalExercises.length; // +1 for quiz
    const completedItems = completedLessons + quizCompleted + completedExercises;
    
    stage.progress = Math.round((completedItems / totalItems) * 100);

    // Check if stage is completed
    if (this.isStageCompleted(stage) && !stage.completed) {
      this.completeStage(stage.id);
    }
  }

  // Check if stage meets completion criteria
  private isStageCompleted(stage: JourneyStage): boolean {
    const completedLessons = stage.lessons.filter(l => l.completed).length;
    const completedExercises = stage.practicalExercises.filter(e => e.completed).length;
    
    return completedLessons >= stage.completionCriteria.lessonsCompleted &&
           (!stage.completionCriteria.quizPassed || stage.quiz.completed) &&
           completedExercises >= stage.completionCriteria.exercisesCompleted;
  }

  // Complete stage
  private completeStage(stageId: string): void {
    const stage = this.stages.find(s => s.id === stageId);
    if (!stage) return;

    stage.completed = true;
    stage.progress = 100;

    // Update user progress
    this.userProgress.totalPoints += stage.rewards.points;
    this.userProgress.badges.push(stage.rewards.badge);
    if (stage.rewards.certificate) {
      this.userProgress.certificates.push(stage.rewards.certificate);
    }

    if (!this.userProgress.stagesCompleted.includes(stageId)) {
      this.userProgress.stagesCompleted.push(stageId);
    }

    // Unlock next stage
    const currentIndex = this.stages.findIndex(s => s.id === stageId);
    if (currentIndex < this.stages.length - 1) {
      this.stages[currentIndex + 1].unlocked = true;
    }

    this.updateOverallProgress();
    this.saveJourneyStates();
    this.saveUserProgress();
    this.emit('stageCompleted', { stage });
  }

  // Update overall journey progress
  private updateOverallProgress(): void {
    const totalStages = this.stages.length;
    const completedStages = this.stages.filter(s => s.completed).length;
    this.userProgress.totalProgress = Math.round((completedStages / totalStages) * 100);
  }

  // Get user progress
  getUserProgress(): JourneyProgress {
    return this.userProgress;
  }

  // Reset stage (for testing)
  resetStage(stageId: string): void {
    const stage = this.stages.find(s => s.id === stageId);
    if (!stage) return;

    stage.completed = false;
    stage.progress = 0;
    stage.lessons.forEach(l => l.completed = false);
    stage.quiz.completed = false;
    stage.quiz.score = undefined;
    stage.quiz.attempts = 0;
    stage.practicalExercises.forEach(e => e.completed = false);

    this.saveJourneyStates();
    this.emit('stageReset', { stage });
  }

  // Setup demo data for presentation
  setupDemoData(): void {
    // Give some demo progress
    this.userProgress.totalPoints = 250;
    this.userProgress.badges = ['Quick Learner', 'Saver'];
    this.userProgress.totalProgress = 35;
    
    // Mark first stage as partially completed
    const basicSavings = this.stages.find(s => s.id === 'basic-savings');
    if (basicSavings) {
      basicSavings.lessons[0].completed = true; // Complete first lesson
      basicSavings.progress = 33; // 1 out of 3 items completed
    }

    this.saveJourneyStates();
    this.saveUserProgress();
  }

  // Reset all data for clean demo
  resetAllData(): void {
    this.stages.forEach(stage => {
      stage.completed = false;
      stage.progress = 0;
      stage.lessons.forEach(l => l.completed = false);
      stage.quiz.completed = false;
      stage.quiz.score = undefined;
      stage.quiz.attempts = 0;
      stage.practicalExercises.forEach(e => e.completed = false);
    });

    this.userProgress = {
      userId: 'default',
      currentStage: 'basic-savings',
      totalProgress: 0,
      stagesCompleted: [],
      totalPoints: 0,
      badges: [],
      certificates: [],
      startedAt: new Date(),
      lastUpdated: new Date(),
      streak: 0
    };

    this.saveJourneyStates();
    this.saveUserProgress();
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
          console.error('Error in journey event listener:', error);
        }
      });
    }
  }

  // Persistence
  private saveJourneyStates(): void {
    try {
      localStorage.setItem('trustwise-journey', JSON.stringify(this.stages));
    } catch (error) {
      console.error('Failed to save journey states:', error);
    }
  }

  private loadJourneyStates(): void {
    try {
      const saved = localStorage.getItem('trustwise-journey');
      if (saved) {
        const savedStages = JSON.parse(saved);
        // Merge with default stages
        savedStages.forEach((saved: JourneyStage) => {
          const stage = this.stages.find(s => s.id === saved.id);
          if (stage) {
            stage.completed = saved.completed || false;
            stage.unlocked = saved.unlocked ?? stage.unlocked;
            stage.progress = saved.progress || 0;
            
            // Merge lesson states
            saved.lessons?.forEach((savedLesson: Lesson) => {
              const lesson = stage.lessons.find(l => l.id === savedLesson.id);
              if (lesson) {
                lesson.completed = savedLesson.completed || false;
              }
            });

            // Merge quiz state
            if (saved.quiz) {
              stage.quiz.completed = saved.quiz.completed || false;
              stage.quiz.score = saved.quiz.score;
              stage.quiz.attempts = saved.quiz.attempts || 0;
            }

            // Merge exercise states
            saved.practicalExercises?.forEach((savedExercise: PracticalExercise) => {
              const exercise = stage.practicalExercises.find(e => e.id === savedExercise.id);
              if (exercise) {
                exercise.completed = savedExercise.completed || false;
              }
            });
          }
        });
      }
    } catch (error) {
      console.error('Failed to load journey states:', error);
    }
  }

  private saveUserProgress(): void {
    try {
      localStorage.setItem('trustwise-journey-progress', JSON.stringify(this.userProgress));
    } catch (error) {
      console.error('Failed to save user progress:', error);
    }
  }

  private loadUserProgress(): JourneyProgress {
    try {
      const saved = localStorage.getItem('trustwise-journey-progress');
      if (saved) {
        const progress = JSON.parse(saved);
        progress.startedAt = new Date(progress.startedAt);
        progress.lastUpdated = new Date(progress.lastUpdated);
        return progress;
      }
    } catch (error) {
      console.error('Failed to load user progress:', error);
    }

    return {
      userId: 'default',
      currentStage: 'basic-savings',
      totalProgress: 0,
      stagesCompleted: [],
      totalPoints: 0,
      badges: [],
      certificates: [],
      startedAt: new Date(),
      lastUpdated: new Date(),
      streak: 0
    };
  }
}

export const financialJourneyService = new FinancialJourneyService();
export default FinancialJourneyService;