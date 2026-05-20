import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';

export interface Message {
  id: number;
  senderId: number | 'teacher'; // 1-X for students, 'teacher' for teacher
  receiverId: number | 'teacher';
  text: string;
  timestamp: string;
  isRead: boolean;
}

export interface Question {
  id: number;
  text: string;
  options: string[];
  correctAnswerIndex: number;
}

export interface Quiz {
  id: number;
  moduleId: number;
  questions: Question[];
}

export interface Announcement {
  id: number;
  title: string;
  content: string;
  timestamp: string;
}

export interface Module {
  id: number;
  title: string;
  isOffline: boolean;
  type: 'video' | 'text' | 'pdf';
  contentUrl?: string;
  content?: string; // Storing actual text for TTS
}

export interface Student {
  id: number;
  name: string;
  grade: string;
  progress: number;
  status: string;
  completedModules: number[];
  points: number;
  badges: string[];
  quizScores: Record<number, number>; // moduleId -> score %
  feedback?: string[];
  gameScores?: Record<string, number>;
}

export interface UserAccount {
  id: number;
  username: string;
  password?: string; // Storing password loosely just for mock
  name: string;
  role: 'student' | 'teacher';
}
interface AppContextType {
  students: Student[];
  modules: Module[];
  messages: Message[];
  announcements: Announcement[];
  quizzes: Quiz[];
  users: UserAccount[];

  completeModule: (studentId: number, moduleId: number) => void;
  activeRoomId: string | null;
  setActiveRoomId: (id: string | null) => void;
  currentUser: Student;
  authUser: UserAccount | null;

  login: (username: string, pass: string, role: 'student' | 'teacher') => boolean;
  register: (name: string, username: string, pass: string, role: 'student' | 'teacher') => boolean;
  logout: () => void;

  sendMessage: (msg: Omit<Message, 'id' | 'timestamp' | 'isRead'>) => void;
  markMessagesRead: (receiverId: number | 'teacher', senderId: number | 'teacher') => void;

  addModule: (mod: Omit<Module, 'id'>) => void;
  addQuiz: (quiz: Omit<Quiz, 'id'>) => void;
  addAnnouncement: (ann: Omit<Announcement, 'id' | 'timestamp'>) => void;
  submitQuiz: (studentId: number, moduleId: number, score: number) => void;
  addFeedback: (studentId: number, text: string) => void;
  updateGameScore: (studentId: number, gameId: string, score: number) => void;
}

const defaultModules: Module[] = [
  // Science
  {
    id: 1,
    title: 'Class 10 Science: Chemical Reactions and Equations',
    isOffline: true,
    type: 'text',
    content: 'A chemical reaction is a process that leads to the chemical transformation of one set of chemical substances to another. When a chemical change occurs, we can say that a chemical reaction has taken place. For example, the rusting of iron, the setting of milk into curd, and the digestion of food are all chemical reactions. A chemical equation is the symbolic representation of a chemical reaction in the form of symbols and formulae.'
  },
  {
    id: 2,
    title: 'Class 10 Science: Life Processes',
    isOffline: true,
    type: 'text',
    content: 'Life processes are the basic functions performed by living organisms to maintain their life on Earth. These include nutrition, respiration, circulation, excretion, response to stimuli, movement, and reproduction. For example, autotrophic nutrition in plants involves photosynthesis, while heterotrophic nutrition in animals involves digestion.'
  },
  // Mathematics
  {
    id: 3,
    title: 'Class 10 Math: Introduction to Trigonometry',
    isOffline: true,
    type: 'text',
    content: 'Trigonometry is the study of relationships between the sides and angles of a triangle. The word "trigonometry" is derived from the Greek words "tri" (meaning three), "gon" (meaning sides), and "metron" (meaning measure). The trigonometric ratios of the angle A in a right triangle ABC are defined as follows: sine of A = opposite/hypotenuse, cosine of A = adjacent/hypotenuse, tangent of A = opposite/adjacent.'
  },
  {
    id: 4,
    title: 'Class 10 Math: Polynomials',
    isOffline: true,
    type: 'text',
    content: 'A polynomial is an expression consisting of variables and coefficients, that involves only the operations of addition, subtraction, multiplication, and non-negative integer exponents of variables. For example, x^2 - 4x + 7 is a polynomial in one variable.'
  },
  // English
  {
    id: 5,
    title: 'Class 9 English: Grammar - Tenses',
    isOffline: true,
    type: 'text',
    content: 'Tenses play a crucial role in the English language. They denote the time an action takes place, whether sometime in the past, in the present, or will take some time in the future. The three main tenses are Present, Past, and Future. Each is further divided into Simple, Continuous, Perfect, and Perfect Continuous.'
  },
  // Social Science (Geography, History, Civics)
  {
    id: 6,
    title: 'Class 10 Geography: Resources and Development',
    isOffline: true,
    type: 'text',
    content: 'Everything available in our environment which can be used to satisfy our needs, provided it is technologically accessible, economically feasible and culturally acceptable can be termed as a "Resource". Resources can be classified on the basis of origin (biotic/abiotic), exhaustibility (renewable/non-renewable), ownership (individual/community/national/international), and status of development.'
  },
  {
    id: 7,
    title: 'Class 10 History: Nationalism in India',
    isOffline: true,
    type: 'text',
    content: 'The growth of modern nationalism is intimately connected to the anti-colonial movement. People began discovering their unity in the process of their struggle with colonialism. Mahatma Gandhi successfully organized satyagraha movements in various places, emphasizing truth and non-violence.'
  },
  {
    id: 8,
    title: 'Class 10 Civics: Power Sharing',
    isOffline: true,
    type: 'text',
    content: 'Power sharing is a strategy for resolving disputes over who should have the most powerful position in the social hierarchy. It is desirable because it helps to reduce the possibility of conflict between social groups. Democratic rule involves sharing power with those affected by its exercise.'
  },
  // Hindi
  {
    id: 9,
    title: 'Class 10 Hindi: Vyakaran (Grammar)',
    isOffline: true,
    type: 'text',
    content: 'हिंदी व्याकरण में संज्ञा (Noun), सर्वनाम (Pronoun), विशेषण (Adjective) और क्रिया (Verb) महत्वपूर्ण अंग हैं। किसी व्यक्ति, वस्तु, स्थान या भाव के नाम को संज्ञा कहते हैं। संज्ञा के स्थान पर प्रयुक्त होने वाले शब्दों को सर्वनाम कहते हैं।'
  },
  // Multimedia
  {
    id: 10,
    title: 'Class 9 Science: Motion and Laws of Motion (Video)',
    isOffline: true,
    type: 'video',
    contentUrl: 'https://www.w3schools.com/html/mov_bbb.mp4'
  },
];

const defaultQuizzes: Quiz[] = [
  {
    id: 1,
    moduleId: 1,
    questions: [
      { id: 1, text: 'Which of the following is a physical change?', options: ['Rusting of iron', 'Melting of ice', 'Burning of paper', 'Digestion of food'], correctAnswerIndex: 1 },
      { id: 2, text: 'What is the symbolic representation of a chemical reaction called?', options: ['Chemical formula', 'Chemical equation', 'Chemical bond', 'Chemical symbol'], correctAnswerIndex: 1 },
      { id: 3, text: 'The setting of milk into curd is an example of:', options: ['Physical change', 'Chemical change', 'No change', 'Reversible change'], correctAnswerIndex: 1 }
    ]
  },
  {
    id: 2,
    moduleId: 3,
    questions: [
      { id: 1, text: 'What does the word "trigonometry" mean?', options: ['Measure of three angles', 'Measure of three sides', 'Study of circles', 'Study of algebraic equations'], correctAnswerIndex: 1 },
      { id: 2, text: 'In a right triangle, what is the sine of an angle?', options: ['Adjacent / Hypotenuse', 'Opposite / Adjacent', 'Opposite / Hypotenuse', 'Hypotenuse / Opposite'], correctAnswerIndex: 2 }
    ]
  },
  {
    id: 3,
    moduleId: 5,
    questions: [
      { id: 1, text: 'Which tense describes an action happening right now?', options: ['Past Continuous', 'Present Continuous', 'Simple Future', 'Past Perfect'], correctAnswerIndex: 1 },
      { id: 2, text: 'Identify the correct simple past tense of "Go".', options: ['Goes', 'Gone', 'Went', 'Going'], correctAnswerIndex: 2 }
    ]
  },
  {
    id: 4,
    moduleId: 6,
    questions: [
      { id: 1, text: 'Resources that can be renewed or reproduced are known as:', options: ['Non-renewable', 'Renewable', 'Human-made', 'Exhaustible'], correctAnswerIndex: 1 },
      { id: 2, text: 'Which of these is an abiotic resource?', options: ['Forests', 'Animals', 'Rocks', 'Humans'], correctAnswerIndex: 2 }
    ]
  },
  {
    id: 5,
    moduleId: 9,
    questions: [
      { id: 1, text: 'किसी व्यक्ति, वस्तु, स्थान के नाम को क्या कहते हैं?', options: ['सर्वनाम', 'विशेषण', 'संज्ञा', 'क्रिया'], correctAnswerIndex: 2 },
      { id: 2, text: 'संज्ञा के स्थान पर प्रयुक्त होने वाले शब्द कहलाते हैं:', options: ['क्रिया', 'सर्वनाम', 'अव्यय', 'विशेषण'], correctAnswerIndex: 1 }
    ]
  }
];

const defaultStudents: Student[] = [
  { id: 1, name: 'Aarav Patil', grade: 'A', progress: 33, status: 'At Risk', completedModules: [1], points: 150, badges: ['Starter'], quizScores: {}, feedback: ['Keep working on chemical equations!', 'Review the life processes module.'], gameScores: { mathPuzzle: 50 } },
  { id: 2, name: 'Diya Sharma', grade: 'B+', progress: 66, status: 'Needs Review', completedModules: [1, 2], points: 300, badges: ['Starter', 'Quick Learner'], quizScores: { 2: 80 }, feedback: ['Excellent work on the Science assignment!'], gameScores: { mathPuzzle: 80 } },
  { id: 3, name: 'Rohan Singh', grade: 'A-', progress: 100, status: 'Excelling', completedModules: [1, 2, 3], points: 500, badges: ['Scholar', 'Unstoppable'], quizScores: { 2: 100 }, feedback: ['Superb consistency. Ready for advanced modules!'], gameScores: { mathPuzzle: 100 } },
  { id: 4, name: 'Ananya Gupta', grade: 'C', progress: 0, status: 'At Risk', completedModules: [], points: 0, badges: [], quizScores: {}, feedback: ['Please start with Class 10 Science Module 1.'], gameScores: {} },
];

const defaultUsers: UserAccount[] = [
  { id: 1, username: 'student1', password: 'password', name: 'Aarav Patil', role: 'student' },
  { id: 999, username: 'teacher1', password: 'password', name: 'Mr. Sharma', role: 'teacher' }
];

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [students, setStudents] = useState<Student[]>(() => {
    const saved = localStorage.getItem('smartVillageStudents');
    return saved ? JSON.parse(saved) : defaultStudents;
  });

  const [modules, setModules] = useState<Module[]>(() => {
    const saved = localStorage.getItem('smartVillageModules_v3');
    return saved ? JSON.parse(saved) : defaultModules;
  });

  const [messages, setMessages] = useState<Message[]>(() => {
    const saved = localStorage.getItem('smartVillageMessages');
    return saved ? JSON.parse(saved) : [];
  });

  const [announcements, setAnnouncements] = useState<Announcement[]>(() => {
    const saved = localStorage.getItem('smartVillageAnnouncements');
    return saved ? JSON.parse(saved) : [];
  });

  const [quizzes, setQuizzes] = useState<Quiz[]>(() => {
    const saved = localStorage.getItem('smartVillageQuizzes_v3');
    return saved ? JSON.parse(saved) : defaultQuizzes;
  });

  const [users, setUsers] = useState<UserAccount[]>(() => {
    const saved = localStorage.getItem('smartVillageUsers');
    return saved ? JSON.parse(saved) : defaultUsers;
  });

  const [authUser, setAuthUser] = useState<UserAccount | null>(() => {
    const saved = localStorage.getItem('smartVillageAuthUser');
    return saved ? JSON.parse(saved) : null;
  });

  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);

  useEffect(() => { localStorage.setItem('smartVillageStudents', JSON.stringify(students)); }, [students]);
  useEffect(() => { localStorage.setItem('smartVillageModules_v3', JSON.stringify(modules)); }, [modules]);
  useEffect(() => { localStorage.setItem('smartVillageMessages', JSON.stringify(messages)); }, [messages]);
  useEffect(() => { localStorage.setItem('smartVillageAnnouncements', JSON.stringify(announcements)); }, [announcements]);
  useEffect(() => { localStorage.setItem('smartVillageQuizzes_v3', JSON.stringify(quizzes)); }, [quizzes]);
  useEffect(() => { localStorage.setItem('smartVillageUsers', JSON.stringify(users)); }, [users]);
  useEffect(() => { localStorage.setItem('smartVillageAuthUser', JSON.stringify(authUser)); }, [authUser]);

  const completeModule = (studentId: number, moduleId: number) => {
    setStudents(prev => prev.map(s => {
      if (s.id === studentId && !s.completedModules.includes(moduleId)) {
        const newCompleted = [...s.completedModules, moduleId];
        const progress = Math.round((newCompleted.length / modules.length) * 100);

        let status = 'On Track';
        if (progress > 80) status = 'Excelling';
        else if (progress < 40) status = 'At Risk';
        else status = 'Needs Review';

        return {
          ...s,
          completedModules: newCompleted,
          progress,
          status,
          points: s.points + 50,
          badges: progress === 100 && !s.badges.includes('Scholar') ? [...s.badges, 'Scholar'] : s.badges
        };
      }
      return s;
    }));
  };

  const login = (username: string, pass: string, role: 'student' | 'teacher') => {
    const user = users.find(u => u.username === username && u.password === pass && u.role === role);
    if (user) {
      setAuthUser(user);
      return true;
    }
    return false;
  };

  const register = (name: string, username: string, pass: string, role: 'student' | 'teacher') => {
    if (users.find(u => u.username === username)) return false;

    const newId = Date.now();
    const newUser: UserAccount = { id: newId, name, username, password: pass, role };
    setUsers(prev => [...prev, newUser]);
    setAuthUser(newUser);

    if (role === 'student') {
      const newStudent: Student = {
        id: newId, name, grade: 'Pending', progress: 0, status: 'New', completedModules: [], points: 0, badges: [], quizScores: {}
      };
      setStudents(prev => [...prev, newStudent]);
    }

    return true;
  };

  const logout = () => {
    setAuthUser(null);
  };

  const sendMessage = (msg: Omit<Message, 'id' | 'timestamp' | 'isRead'>) => {
    const newMessage: Message = {
      ...msg,
      id: Date.now(),
      timestamp: new Date().toISOString(),
      isRead: false
    };
    setMessages(prev => [...prev, newMessage]);
  };

  const markMessagesRead = (receiverId: number | 'teacher', senderId: number | 'teacher') => {
    setMessages(prev => prev.map(m =>
      (m.receiverId === receiverId && m.senderId === senderId) ? { ...m, isRead: true } : m
    ));
  };

  const addModule = (mod: Omit<Module, 'id'>) => {
    setModules(prev => [...prev, { ...mod, id: Date.now() }]);
  };

  const addQuiz = (quiz: Omit<Quiz, 'id'>) => {
    setQuizzes(prev => [...prev, { ...quiz, id: Date.now() }]);
  };

  const addAnnouncement = (ann: Omit<Announcement, 'id' | 'timestamp'>) => {
    setAnnouncements(prev => [...prev, { ...ann, id: Date.now(), timestamp: new Date().toISOString() }]);
  };

  const submitQuiz = (studentId: number, moduleId: number, score: number) => {
    setStudents(prev => prev.map(s => {
      if (s.id === studentId) {
        return {
          ...s,
          quizScores: { ...s.quizScores, [moduleId]: score },
          points: s.points + (score === 100 ? 50 : 20)
        }
      }
      return s;
    }));
  };

  const addFeedback = (studentId: number, feedbackText: string) => {
    setStudents(prev => prev.map(s => {
      if (s.id === studentId) {
        return {
          ...s,
          feedback: [...(s.feedback || []), feedbackText]
        };
      }
      return s;
    }));
  };

  const updateGameScore = (studentId: number, gameId: string, score: number) => {
    setStudents(prev => prev.map(s => {
      if (s.id === studentId) {
        const gameScores = { ...(s.gameScores || {}), [gameId]: score };
        return {
          ...s,
          gameScores,
          points: s.points + 30,
          badges: !s.badges.includes('Gamer') ? [...s.badges, 'Gamer'] : s.badges
        };
      }
      return s;
    }));
  };

  // Define the effective currentUser based on authUser
  // Fallback to student[0] if no student matched, just to prevent crashes
  const effectiveCurrentUser = authUser?.role === 'student'
    ? students.find(s => s.id === authUser.id) || students[0]
    : students[0];

  return (
    <AppContext.Provider value={{
      students, modules, messages, announcements, quizzes, users,
      completeModule, activeRoomId, setActiveRoomId, authUser, login, register, logout,
      sendMessage, markMessagesRead, addModule, addQuiz, addAnnouncement, submitQuiz,
      addFeedback, updateGameScore,
      currentUser: effectiveCurrentUser
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppContext must be used within AppProvider');
  return context;
};
