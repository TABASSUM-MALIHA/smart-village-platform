import { useTranslation } from 'react-i18next';
import { 
  Trophy, CheckCircle, ArrowRight, Video, FileText, File, 
  Volume2, Award, Gamepad2, Heart, Cpu, Sparkles, Sun, Wifi, WifiOff, 
  RefreshCw as SyncIcon, MessageSquare 
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import ChatWidget from '../components/ChatWidget';
import AITeacherWidget from '../components/AITeacherWidget';

// Mock translation dictionary for the modules
const hindiTranslations: Record<number, string> = {
  1: 'रासायनिक प्रतिक्रिया एक ऐसी प्रक्रिया है जिससे एक रासायनिक पदार्थ दूसरे में बदल जाता है। उदाहरण के लिए, लोहे में जंग लगना, दूध का दही बनना। रासायनिक समीकरण किसी रासायनिक प्रतिक्रिया का प्रतीकात्मक निरूपण है।',
  2: 'जीवन प्रक्रियाएँ वे बुनियादी कार्य हैं जो जीवित जीव पृथ्वी पर अपना जीवन बनाए रखने के लिए करते हैं। इनमें पोषण, श्वसन, परिसंचरण, उत्सर्जन आदि शामिल हैं।',
  3: 'त्रिकोणमिति (Trigonometry) समकोण त्रिभुज की भुजाओं और कोणों के बीच संबंधों का अध्ययन है।',
  4: 'बहुपद (Polynomial) एक व्यंजक है जिसमें चर (variables) और गुणांक (coefficients) होते हैं, और इसमें केवल जोड़, घटाव और गुणा शामिल होता है।',
  5: 'अंग्रेजी भाषा में Tenses (काल) बहुत महत्वपूर्ण भूमिका निभाते हैं। ये बताते हैं कि कोई कार्य किस समय हुआ - अतीत (Past), वर्तमान (Present), या भविष्य (Future)।',
  6: 'हमारे पर्यावरण में उपलब्ध हर वह चीज़ जो हमारी ज़रूरतों को पूरा करने के लिए इस्तेमाल की जा सकती है, उसे "संसाधन" (Resource) कहा जा सकता है।',
  7: 'आधुनिक राष्ट्रवाद का विकास उपनिवेशवाद विरोधी आंदोलन से गहराई से जुड़ा है। महात्मा गांधी ने सत्य और अहिंसा पर जोर देते हुए सत्याग्रह आंदोलनों का सफल आयोजन किया।',
  8: 'सत्ता की साझेदारी (Power sharing) सामाजिक समूहों के बीच संघर्ष की संभावना को कम करने की एक रणनीति है। यह लोकतंत्र के लिए वांछनीय है।',
  9: 'हिंदी व्याकरण में संज्ञा (Noun), सर्वनाम (Pronoun), विशेषण (Adjective) और क्रिया (Verb) महत्वपूर्ण अंग हैं। किसी व्यक्ति, वस्तु, स्थान या भाव के नाम को संज्ञा कहते हैं।'
};

export default function StudentDashboard() {
  const { i18n } = useTranslation();
  const { modules, quizzes, currentUser, completeModule, submitQuiz, updateGameScore } = useAppContext();
  const [activeModule, setActiveModule] = useState(modules[0]);
  
  // Dashboard Level Navigation Tab
  const [activeTab, setActiveTab] = useState<'lessons' | 'games' | 'girls_corner' | 'literacy' | 'feedback'>('lessons');
  
  // Simulation States (Solar power and offline syncing)
  const [solarCharge, setSolarCharge] = useState(94);
  const [isSimulatedOffline, setIsSimulatedOffline] = useState(!navigator.onLine);
  
  useEffect(() => {
    // Slowly fluctuate solar battery for realistic visual touch
    const interval = setInterval(() => {
      setSolarCharge(prev => {
        const delta = Math.random() > 0.5 ? 1 : -1;
        return Math.max(50, Math.min(100, prev + delta));
      });
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  // Academic Quiz State
  const activeQuiz = quizzes.find(q => q.moduleId === activeModule.id);
  const quizScore = currentUser.quizScores[activeModule.id];
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [isQuizMode, setIsQuizMode] = useState(false);

  // Math Game States
  const [mathGameStarted, setMathGameStarted] = useState(false);
  const [mathNum1, setMathNum1] = useState(7);
  const [mathNum2, setMathNum2] = useState(6);
  const [mathOperator, setMathOperator] = useState<'*' | '+' | '-'>('*');
  const [mathOptions, setMathOptions] = useState<number[]>([]);
  const [mathUserAnswer, setMathUserAnswer] = useState<number | null>(null);
  const [mathScore, setMathScore] = useState(0);
  const [mathQuestionCount, setMathQuestionCount] = useState(0);
  const [mathGameMessage, setMathGameMessage] = useState('');

  // Spelling Game States
  const [spellingIndex, setSpellingIndex] = useState(0);
  const [spellingSuccess, setSpellingSuccess] = useState<boolean | null>(null);
  const [spellingLetterInput, setSpellingLetterInput] = useState('');

  const spellingWords = [
    { word: 'SCHOOL', hint: 'We come here to learn and read (हम यहाँ पढ़ने आते हैं)', missing: 'H', display: 'S C _ O O L' },
    { word: 'WATER', hint: 'Biotic resource essential for all life (सभी जीवन के लिए आवश्यक जल)', missing: 'A', display: 'W _ T E R' },
    { word: 'SOLAR', hint: 'Energy derived from the Sun (सूर्य से प्राप्त ऊर्जा)', missing: 'O', display: 'S _ L A R' },
    { word: 'COMPUTER', hint: 'Digital brain that helps us study (कंप्यूटर)', missing: 'U', display: 'C O M P _ T E R' }
  ];

  const generateMathQuestion = () => {
    const n1 = Math.floor(Math.random() * 9) + 2;
    const n2 = Math.floor(Math.random() * 9) + 2;
    const ops: ('*' | '+' | '-')[] = ['*', '+', '-'];
    const op = ops[Math.floor(Math.random() * ops.length)];
    
    setMathNum1(n1);
    setMathNum2(n2);
    setMathOperator(op);
    setMathUserAnswer(null);
    setMathGameMessage('');

    let correctVal = 0;
    if (op === '*') correctVal = n1 * n2;
    else if (op === '+') correctVal = n1 + n2;
    else correctVal = n1 - n2;

    // Generate unique options
    const optionsSet = new Set<number>([correctVal]);
    while (optionsSet.size < 4) {
      const wrong = correctVal + (Math.floor(Math.random() * 11) - 5);
      optionsSet.add(wrong);
    }
    setMathOptions(Array.from(optionsSet).sort(() => Math.random() - 0.5));
  };

  const startMathGame = () => {
    setMathScore(0);
    setMathQuestionCount(1);
    setMathGameStarted(true);
    generateMathQuestion();
  };

  const handleMathAnswer = (val: number) => {
    if (mathUserAnswer !== null) return; // already answered
    setMathUserAnswer(val);
    
    let correctVal = 0;
    if (mathOperator === '*') correctVal = mathNum1 * mathNum2;
    else if (mathOperator === '+') correctVal = mathNum1 + mathNum2;
    else correctVal = mathNum1 - mathNum2;

    if (val === correctVal) {
      setMathScore(prev => prev + 20);
      setMathGameMessage('🎉 Correct! +20 Points!');
    } else {
      setMathGameMessage(`❌ Incorrect. Correct answer was ${correctVal}`);
    }

    setTimeout(() => {
      if (mathQuestionCount < 5) {
        setMathQuestionCount(prev => prev + 1);
        generateMathQuestion();
      } else {
        // Game complete
        updateGameScore(currentUser.id, 'mathChallenge', Math.round((mathScore / 100) * 100));
        setMathGameStarted(false);
        alert(`Congratulations! You completed the Math Challenge with ${mathScore} points.`);
      }
    }, 2000);
  };

  const handleSpellingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const current = spellingWords[spellingIndex];
    if (spellingLetterInput.toUpperCase() === current.missing) {
      setSpellingSuccess(true);
      updateGameScore(currentUser.id, 'spellingGame', 100);
    } else {
      setSpellingSuccess(false);
    }
  };

  const nextSpellingWord = () => {
    setSpellingLetterInput('');
    setSpellingSuccess(null);
    setSpellingIndex(prev => (prev + 1) % spellingWords.length);
  };

  const isCompleted = (moduleId: number) => currentUser.completedModules.includes(moduleId);

  const handleTTS = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const msg = new SpeechSynthesisUtterance(text);
      // Try to speak in Hindi if language is Hindi
      if (i18n.language === 'hi') {
        msg.lang = 'hi-IN';
      } else {
        msg.lang = 'en-US';
      }
      window.speechSynthesis.speak(msg);
    } else {
      alert("Text-to-Speech is not supported in your browser.");
    }
  };

  const calculateQuizScore = () => {
    if (!activeQuiz) return;
    let correct = 0;
    activeQuiz.questions.forEach((q, i) => {
      if (quizAnswers[i] === q.correctAnswerIndex) correct++;
    });
    const percentage = Math.round((correct / activeQuiz.questions.length) * 100);
    submitQuiz(currentUser.id, activeModule.id, percentage);
    setIsQuizMode(false);
  };

  // Vocational Tech Quiz State
  const [techScore, setTechScore] = useState<number | null>(null);
  const [techAnswers, setTechAnswers] = useState<Record<number, number>>({});
  const techQuestions = [
    { q: 'Which part of the computer acts as its brain?', opts: ['Keyboard', 'Monitor', 'CPU', 'Mouse'], correct: 2 },
    { q: 'What is the standard tool used to type letters and numbers into a computer?', opts: ['Printer', 'Keyboard', 'Speaker', 'Mouse'], correct: 1 },
    { q: 'What does the Internet allow us to do?', opts: ['Exclusively play music', 'Share files and search globally', 'Only calculate sums', 'None of the above'], correct: 1 }
  ];

  const handleTechQuizSubmit = () => {
    let score = 0;
    techQuestions.forEach((q, idx) => {
      if (techAnswers[idx] === q.correct) score++;
    });
    setTechScore(Math.round((score / techQuestions.length) * 100));
  };

  return (
    <div className="animate-slide-up" style={{ paddingTop: '1rem', paddingBottom: '4rem' }}>
      
      {/* Simulation & Status Indicators Bar */}
      <div className="glass-pane" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 24px', borderRadius: '16px', marginBottom: '2rem', gap: '1rem', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
          
          {/* Solar Panel Power Indicator */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sun size={18} color="var(--accent-secondary)" className="animate-spin" style={{ animationDuration: '6s' }} />
            <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>
              Solar System: <span style={{ color: 'var(--success)' }}>{solarCharge}% Battery Charged</span>
            </span>
          </div>

          {/* Sync status */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {isSimulatedOffline ? (
              <WifiOff size={18} style={{ color: '#ef4444' }} />
            ) : (
              <Wifi size={18} style={{ color: 'var(--success)' }} />
            )}
            <span style={{ fontSize: '0.9rem' }}>
              Network status: <strong>{isSimulatedOffline ? 'Offline Mode (Local Storage)' : 'Online-Synced'}</strong>
            </span>
          </div>
        </div>

        {/* Sync Center Action Button */}
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button 
            className="outline" 
            onClick={() => setIsSimulatedOffline(!isSimulatedOffline)}
            style={{ padding: '6px 14px', fontSize: '0.8rem', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)' }}
          >
            {isSimulatedOffline ? 'Simulate Online' : 'Simulate Offline'}
          </button>
          <button 
            onClick={() => {
              alert('Local progress and answers synchronized with the central database successfully!');
            }}
            style={{ padding: '6px 14px', fontSize: '0.8rem', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '4px' }}
          >
            <SyncIcon size={12} /> Sync Data
          </button>
        </div>
      </div>

      {/* Main Header & Tab Navigation */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="text-gradient" style={{ margin: 0 }}>SmartVillage Workspace</h1>
          <p className="text-secondary" style={{ margin: '4px 0 0 0' }}>Empowering student growth through digital knowledge portals.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button 
            className={activeTab === 'lessons' ? '' : 'outline'} 
            onClick={() => setActiveTab('lessons')}
            style={{ padding: '8px 16px', fontSize: '0.875rem' }}
          >
            <FileText size={16} /> Lessons
          </button>
          <button 
            className={activeTab === 'games' ? '' : 'outline'} 
            onClick={() => setActiveTab('games')}
            style={{ padding: '8px 16px', fontSize: '0.875rem', background: activeTab === 'games' ? 'linear-gradient(135deg, #a855f7, #6366f1)' : undefined }}
          >
            <Gamepad2 size={16} /> Games
          </button>
          <button 
            className={activeTab === 'girls_corner' ? '' : 'outline'} 
            onClick={() => setActiveTab('girls_corner')}
            style={{ padding: '8px 16px', fontSize: '0.875rem', border: '1px solid #ec4899', color: activeTab === 'girls_corner' ? 'white' : '#ec4899' }}
          >
            <Heart size={16} /> Girls Corner
          </button>
          <button 
            className={activeTab === 'literacy' ? '' : 'outline'} 
            onClick={() => setActiveTab('literacy')}
            style={{ padding: '8px 16px', fontSize: '0.875rem' }}
          >
            <Cpu size={16} /> Voc Skills
          </button>
          <button 
            className={activeTab === 'feedback' ? '' : 'outline'} 
            onClick={() => setActiveTab('feedback')}
            style={{ padding: '8px 16px', fontSize: '0.875rem' }}
          >
            <Trophy size={16} /> Feedback {currentUser.feedback && currentUser.feedback.length > 0 && <span style={{ background: '#ef4444', color: 'white', padding: '2px 6px', fontSize: '0.7rem', borderRadius: '50%', marginLeft: '4px' }}>{currentUser.feedback.length}</span>}
          </button>
        </div>
      </div>
      
      {/* 1. ACADEMIC LESSONS TAB VIEW */}
      {activeTab === 'lessons' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 3fr', gap: '2rem' }}>
          {/* Sidebar */}
          <div className="glass-pane card" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
              <div style={{ background: 'var(--accent-primary)', padding: '12px', borderRadius: '50%' }}>
                <Trophy size={24} color="white" />
              </div>
              <div>
                <h3 style={{ margin: 0 }}>{currentUser.name}</h3>
                <span className="text-secondary" style={{ fontSize: '0.875rem' }}>Progress: {currentUser.progress}%</span>
              </div>
            </div>

            <div style={{ marginBottom: '2rem', padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '12px' }}>
              <p style={{ margin: 0, display: 'flex', justifyContent: 'space-between' }}>
                <span>⭐ Points:</span> <strong className="text-gradient">{currentUser.points}</strong>
              </p>
              {currentUser.badges.length > 0 && (
                <div style={{ marginTop: '0.5rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {currentUser.badges.map(b => (
                    <span key={b} className="badge" style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', padding: '2px 8px' }}>
                      <Award size={10} /> {b}
                    </span>
                  ))}
                </div>
              )}
            </div>
            
            <h4 className="text-secondary" style={{ marginBottom: '1rem' }}>Modules</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {modules.map(mod => {
                const comp = isCompleted(mod.id);
                return (
                <div 
                  key={mod.id} 
                  onClick={() => {
                    setActiveModule(mod);
                    setIsQuizMode(false);
                  }}
                  style={{ 
                    padding: '12px', 
                    borderRadius: '12px', 
                    cursor: 'pointer',
                    background: activeModule.id === mod.id ? 'rgba(99, 102, 241, 0.2)' : 'transparent',
                    border: activeModule.id === mod.id ? '1px solid var(--accent-primary)' : '1px solid transparent',
                    transition: 'var(--transition)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span style={{ fontWeight: 500, display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem' }}>
                      {mod.type === 'video' && <Video size={14} className="text-secondary" />}
                      {mod.type === 'text' && <FileText size={14} className="text-secondary" />}
                      {mod.type === 'pdf' && <File size={14} className="text-secondary" />}
                      {mod.title}
                    </span>
                    {comp && <CheckCircle size={16} color="var(--success)" />}
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.1)', height: '6px', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{ 
                      background: comp ? 'var(--success)' : 'var(--accent-primary)', 
                      height: '100%', 
                      width: comp ? '100%' : '0%' 
                    }} />
                  </div>
                </div>
              )})}
            </div>
          </div>

          {/* Main Content Area */}
          <div className="glass-pane card" style={{ minHeight: '60vh', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <h2>{activeModule.title}</h2>
              <div style={{ display: 'flex', gap: '1rem' }}>
                {activeModule.isOffline && <span className="badge">Offline Ready</span>}
                {activeModule.type === 'text' && activeModule.content && (
                  <button className="badge outline" onClick={() => handleTTS(activeModule.content || '')} style={{ border: '1px solid var(--accent-primary)', cursor: 'pointer' }}>
                    <Volume2 size={14} /> Listen (हिंदी/EN)
                  </button>
                )}
              </div>
            </div>
            
            <div style={{ flex: 1, background: 'rgba(255,255,255,0.5)', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '2rem', padding: '2rem', flexDirection: 'column', color: 'var(--text-primary)', boxShadow: 'inset 0 2px 10px rgba(0,0,0,0.05)' }}>
              {!isQuizMode ? (
                <>
                  {activeModule.type === 'video' && (
                    <div style={{ textAlign: 'center', width: '100%' }}>
                      <video 
                        controls 
                        src={activeModule.contentUrl} 
                        style={{ width: '100%', maxWidth: '600px', borderRadius: '16px', border: '2px solid rgba(0,0,0,0.1)', boxShadow: '0 8px 24px rgba(0,0,0,0.1)' }}
                      />
                      <p className="text-secondary" style={{ marginTop: '1rem' }}>Local video buffer active. Offline player ready.</p>
                    </div>
                  )}
                  {activeModule.type === 'text' && (
                    <div style={{ textAlign: 'left', width: '100%', fontSize: '1.15rem', lineHeight: '1.8' }}>
                      {i18n.language === 'hi' && hindiTranslations[activeModule.id] 
                        ? hindiTranslations[activeModule.id] 
                        : activeModule.content}
                    </div>
                  )}
                  {activeModule.type === 'pdf' && (
                    <div style={{ textAlign: 'center' }}>
                      <File size={64} className="text-secondary" style={{ marginBottom: '1rem', color: 'var(--accent-secondary)' }} />
                      <h3 style={{ margin: '0 0 1rem 0' }}>PDF Textbook Study Sheet</h3>
                      <p className="text-secondary" style={{ marginBottom: '2rem' }}>Offline accessible e-textbooks in alignment with syllabus.</p>
                      <button className="outline" onClick={() => alert('PDF loaded offline for learning!')}>Download & Open PDF</button>
                    </div>
                  )}
                </>
              ) : (
                <div style={{ width: '100%', maxWidth: '600px' }}>
                  <h3 style={{ marginBottom: '1.5rem', textAlign: 'center' }}>Module Assessment</h3>
                  {activeQuiz?.questions.map((q, i) => (
                    <div key={q.id} style={{ marginBottom: '1.5rem', background: 'rgba(0,0,0,0.02)', padding: '1.25rem', borderRadius: '16px', border: '1px solid rgba(0,0,0,0.05)' }}>
                      <p style={{ fontWeight: 'bold', marginBottom: '1rem', fontSize: '1.05rem' }}>{i + 1}. {q.text}</p>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {q.options.map((opt, optIdx) => (
                          <label key={optIdx} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '12px 16px', background: 'white', border: '1px solid rgba(0,0,0,0.1)', borderRadius: '12px', cursor: 'pointer', transition: 'var(--transition)' }}>
                             <input type="radio" name={`q-${i}`} value={optIdx} checked={quizAnswers[i] === optIdx} onChange={() => setQuizAnswers(prev => ({...prev, [i]: optIdx}))} />
                             <span style={{ fontSize: '0.95rem' }}>{opt}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                  <div style={{ textAlign: 'center', marginTop: '2rem' }}>
                    <button onClick={calculateQuizScore} style={{ padding: '12px 32px' }}>Submit Quiz Answers</button>
                  </div>
                </div>
              )}
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div>
                {quizScore !== undefined && !isQuizMode && (
                  <span className="badge" style={{ background: quizScore >= 50 ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)', color: quizScore >= 50 ? '#10b981' : '#ef4444', fontWeight: 600 }}>
                    Quiz Result: {quizScore}% Correct
                  </span>
                )}
              </div>
              <div style={{ display: 'flex', gap: '1rem' }}>
                {!isCompleted(activeModule.id) && !isQuizMode && (
                  <button onClick={() => completeModule(currentUser.id, activeModule.id)}>
                    Mark Complete <ArrowRight size={16} />
                  </button>
                )}
                {isCompleted(activeModule.id) && activeQuiz && quizScore === undefined && !isQuizMode && (
                  <button onClick={() => setIsQuizMode(true)} style={{ background: 'var(--accent-secondary)' }}>
                    Take Assessment
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. INTERACTIVE GAMES TAB VIEW */}
      {activeTab === 'games' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
          
          {/* Mental Math Challenge Card */}
          <div className="glass-pane card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ background: 'linear-gradient(135deg, #a855f7, #6366f1)', padding: '12px', borderRadius: '50%' }}>
                <Gamepad2 size={24} color="white" />
              </div>
              <div>
                <h3 style={{ margin: 0 }}>Math Superstars Game</h3>
                <p className="text-secondary" style={{ fontSize: '0.85rem', margin: 0 }}>Solve calculations, earn points, and climb the ranks!</p>
              </div>
            </div>

            <div style={{ flex: 1, background: 'rgba(255,255,255,0.5)', borderRadius: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem', minHeight: '300px', textAlign: 'center', border: '1px solid rgba(0,0,0,0.05)' }}>
              {!mathGameStarted ? (
                <>
                  <Sparkles size={48} color="var(--accent-secondary)" style={{ marginBottom: '1rem' }} />
                  <h4>Mental Math Challenge</h4>
                  <p className="text-secondary" style={{ marginBottom: '1.5rem', maxWidth: '300px' }}>Answer 5 math questions correctly as quickly as possible. Perfect for testing your mathematical fluency.</p>
                  <button onClick={startMathGame}>Start Math Play</button>
                </>
              ) : (
                <div style={{ width: '100%' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                    <span>Question: {mathQuestionCount}/5</span>
                    <span>Current Score: {mathScore} pts</span>
                  </div>
                  <div style={{ background: 'white', padding: '1.5rem', borderRadius: '12px', border: '1px solid rgba(0,0,0,0.05)', marginBottom: '1.5rem' }}>
                    <h2 style={{ fontSize: '3rem', margin: 0, letterSpacing: '2px' }}>
                      {mathNum1} {mathOperator === '*' ? '×' : mathOperator} {mathNum2} = ?
                    </h2>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                    {mathOptions.map((opt, idx) => (
                      <button 
                        key={idx} 
                        className="outline" 
                        onClick={() => handleMathAnswer(opt)}
                        style={{ padding: '12px', borderRadius: '8px', border: '1.5px solid var(--accent-primary)', fontWeight: 600, fontSize: '1.2rem', background: mathUserAnswer === opt ? 'rgba(99, 102, 241, 0.1)' : undefined }}
                        disabled={mathUserAnswer !== null}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                  {mathGameMessage && (
                    <div style={{ background: 'rgba(99, 102, 241, 0.1)', color: 'var(--accent-primary)', padding: '10px', borderRadius: '8px', fontWeight: 'bold' }}>
                      {mathGameMessage}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Spelling Phonics puzzle Card */}
          <div className="glass-pane card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ background: 'linear-gradient(135deg, #f59e0b, #ec4899)', padding: '12px', borderRadius: '50%' }}>
                <Award size={24} color="white" />
              </div>
              <div>
                <h3 style={{ margin: 0 }}>Spelling Bee Puzzle</h3>
                <p className="text-secondary" style={{ fontSize: '0.85rem', margin: 0 }}>Fill in the missing letter to build complete English words.</p>
              </div>
            </div>

            <div style={{ flex: 1, background: 'rgba(255,255,255,0.5)', borderRadius: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem', minHeight: '300px', textAlign: 'center', border: '1px solid rgba(0,0,0,0.05)' }}>
              <div>
                <h4 style={{ marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Word Spelling {spellingIndex + 1}/{spellingWords.length}</h4>
                <p style={{ fontStyle: 'italic', color: 'var(--accent-primary)', fontWeight: 500 }}>Hint: {spellingWords[spellingIndex].hint}</p>
                
                <div style={{ background: '#f8fafc', padding: '2rem', borderRadius: '16px', border: '1px solid rgba(0,0,0,0.05)', margin: '1.5rem 0' }}>
                  <h1 style={{ letterSpacing: '8px', margin: 0, fontSize: '3rem' }}>
                    {spellingWords[spellingIndex].display}
                  </h1>
                </div>

                <form onSubmit={handleSpellingSubmit} style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', marginBottom: '1.5rem' }}>
                  <input 
                    type="text" 
                    maxLength={1} 
                    value={spellingLetterInput} 
                    onChange={e => setSpellingLetterInput(e.target.value)} 
                    placeholder="?"
                    style={{ width: '60px', padding: '12px', fontSize: '1.5rem', textAlign: 'center', borderRadius: '8px', border: '2px solid var(--accent-primary)', outline: 'none' }}
                    required
                  />
                  <button type="submit">Verify Letter</button>
                </form>

                {spellingSuccess === true && (
                  <div style={{ color: 'var(--success)', fontWeight: 'bold', marginBottom: '1rem' }}>
                    🎉 Awesome job! You found the missing letter!
                    <div style={{ marginTop: '0.5rem' }}>
                      <button type="button" className="outline" onClick={nextSpellingWord}>Next Word <ArrowRight size={14} /></button>
                    </div>
                  </div>
                )}
                {spellingSuccess === false && (
                  <div style={{ color: '#ef4444', fontWeight: 'bold', marginBottom: '1rem' }}>
                    ❌ Try again. Think about the sound of the word.
                  </div>
                )}
              </div>
            </div>
          </div>

        </div>
      )}

      {/* 3. GIRLS SAFE HOME LEARNING CORNER TAB VIEW */}
      {activeTab === 'girls_corner' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '2rem' }}>
          
          <div className="glass-pane card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ borderBottom: '1px solid rgba(0,0,0,0.05)', paddingBottom: '1rem' }}>
              <h2 style={{ color: '#ec4899', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Heart size={28} /> Savitri Safe Study Program
              </h2>
              <p className="text-secondary" style={{ margin: '4px 0 0 0' }}>Overcoming physical and social barriers to provide rural girls with safe, rich learning directly from home.</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div style={{ background: 'rgba(236, 72, 153, 0.05)', border: '1px solid rgba(236, 72, 153, 0.2)', padding: '1.25rem', borderRadius: '16px' }}>
                <h4 style={{ color: '#db2777', marginTop: 0 }}>🏠 Learn Safely from Home</h4>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: '1.5', margin: 0 }}>
                  This platform caches complete textbooks, lectures, and interactive challenges locally. Study on a low-cost smartphone or solar-charged device in the safety of your home, without needing active high-speed internet.
                </p>
              </div>

              <div style={{ background: 'rgba(99, 102, 241, 0.05)', border: '1px solid rgba(99, 102, 241, 0.2)', padding: '1.25rem', borderRadius: '16px' }}>
                <h4 style={{ color: 'var(--accent-primary)', marginTop: 0 }}>🎒 Solar Kit Integration</h4>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: '1.5', margin: 0 }}>
                  Need electricity? Every platform user from community zones gets access to solar-powered chargers and micro-devices funded by government and NGO collaborations, ensuring uninterrupted nightly studies.
                </p>
              </div>
            </div>

            <div style={{ background: '#fcf6f9', border: '1px solid #fbcfe8', padding: '1.5rem', borderRadius: '16px' }}>
              <h4 style={{ margin: '0 0 1rem 0', color: '#db2777' }}>🌟 Female Empowerment Leadership Track</h4>
              <p style={{ fontSize: '0.95rem', lineHeight: '1.6', margin: '0 0 1rem 0' }}>
                Access local vocational guidance, confidence training, and offline career modules designed specifically for rural young women to prepare them for government sectors, nursing, software, and digital work.
              </p>
              <button style={{ background: 'linear-gradient(135deg, #db2777, #ec4899)' }} onClick={() => alert('Vocational Track Activated!')}>Explore Career Pathing</button>
            </div>
          </div>

          {/* Inspirational Indian Women Bios */}
          <div className="glass-pane card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <h3 style={{ margin: 0, color: 'var(--accent-secondary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sparkles size={20} /> Pioneer Indian Women
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              
              {/* Card 1 */}
              <div style={{ border: '1px solid rgba(0,0,0,0.05)', background: 'white', borderRadius: '12px', padding: '1rem' }}>
                <h4 style={{ margin: '0 0 4px 0', color: '#db2777' }}>Savitribai Phule</h4>
                <span style={{ fontSize: '0.75rem', background: '#fbcfe8', color: '#db2777', padding: '2px 8px', borderRadius: '10px', fontWeight: 600 }}>First Female Teacher</span>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '8px', marginBottom: 0 }}>
                  Opened India's first school for girls in Pune (1848). Dedicated her life to girl children education and gender equality.
                </p>
              </div>

              {/* Card 2 */}
              <div style={{ border: '1px solid rgba(0,0,0,0.05)', background: 'white', borderRadius: '12px', padding: '1rem' }}>
                <h4 style={{ margin: '0 0 4px 0', color: 'var(--accent-primary)' }}>Kalpana Chawla</h4>
                <span style={{ fontSize: '0.75rem', background: 'rgba(99, 102, 241, 0.1)', color: 'var(--accent-primary)', padding: '2px 8px', borderRadius: '10px', fontWeight: 600 }}>Space Pioneer</span>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '8px', marginBottom: 0 }}>
                  Born in Haryana, she became the first woman of Indian origin to go to space. Believed in aiming high and pushing human limits.
                </p>
              </div>

              {/* Card 3 */}
              <div style={{ border: '1px solid rgba(0,0,0,0.05)', background: 'white', borderRadius: '12px', padding: '1rem' }}>
                <h4 style={{ margin: '0 0 4px 0', color: 'var(--accent-secondary)' }}>Kiran Bedi</h4>
                <span style={{ fontSize: '0.75rem', background: 'rgba(245, 158, 11, 0.1)', color: 'var(--accent-secondary)', padding: '2px 8px', borderRadius: '10px', fontWeight: 600 }}>First IPS Officer</span>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '8px', marginBottom: 0 }}>
                  The first woman IPS officer of India who restructured prison education systems, fighting for law, order, and education.
                </p>
              </div>

            </div>
          </div>

        </div>
      )}

      {/* 4. DIGITAL LITERACY & VOCATIONAL SKILLS TAB VIEW */}
      {activeTab === 'literacy' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.25fr', gap: '2rem' }}>
          
          <div className="glass-pane card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Cpu size={22} className="text-secondary" /> Basic Computer Parts Challenge
            </h3>
            <p className="text-secondary" style={{ fontSize: '0.9rem', margin: 0 }}>Identify essential parts of hardware to boost your digital literacy.</p>
            
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {techQuestions.map((q, idx) => (
                <div key={idx} style={{ background: '#f8fafc', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(0,0,0,0.05)' }}>
                  <p style={{ fontWeight: 'bold', margin: '0 0 0.75rem 0', fontSize: '0.95rem' }}>{idx + 1}. {q.q}</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    {q.opts.map((opt, optIdx) => (
                      <button 
                        key={optIdx} 
                        className="outline"
                        style={{ 
                          padding: '6px 12px', 
                          fontSize: '0.8rem', 
                          borderRadius: '6px', 
                          background: techAnswers[idx] === optIdx ? 'var(--accent-primary)' : undefined,
                          color: techAnswers[idx] === optIdx ? 'white' : undefined,
                          border: '1px solid var(--accent-primary)'
                        }}
                        onClick={() => setTechAnswers(prev => ({ ...prev, [idx]: optIdx }))}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
                <button onClick={handleTechQuizSubmit} style={{ padding: '8px 24px' }}>Submit Answers</button>
                {techScore !== null && (
                  <span className="badge" style={{ padding: '6px 16px', background: 'rgba(34, 197, 94, 0.2)', color: 'var(--success)' }}>
                    Literacy Score: {techScore}%
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="glass-pane card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FileText size={22} className="text-secondary" /> Basic Typing Skills Tutor
            </h3>
            <p className="text-secondary" style={{ fontSize: '0.9rem', margin: 0 }}>Practice key layouts offline. Fast typing improves employability and digital access.</p>
            
            <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '16px', border: '1px solid rgba(0,0,0,0.05)', flex: 1, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ borderLeft: '4px solid var(--accent-primary)', paddingLeft: '1rem' }}>
                <h4 style={{ margin: '0 0 4px 0', color: 'var(--text-primary)' }}>Level 1: Home Row Practice</h4>
                <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Type the characters shown below on your keyboard to improve finger positioning.</p>
              </div>

              <div style={{ background: 'white', padding: '1.25rem', borderRadius: '8px', textAlign: 'center', border: '1px solid rgba(0,0,0,0.05)', fontSize: '1.5rem', letterSpacing: '4px', fontFamily: 'monospace', fontWeight: 'bold' }}>
                a s d f j k l ; a s d f j k l ;
              </div>

              <textarea 
                rows={3} 
                placeholder="Type here..." 
                style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid rgba(0,0,0,0.1)', background: 'white', color: 'black', resize: 'none' }}
              />

              <div style={{ display: 'flex', gap: '1rem', marginTop: 'auto' }}>
                <span className="badge" style={{ background: 'rgba(99, 102, 241, 0.1)', color: 'var(--accent-primary)' }}>Goal WPM: 25</span>
                <span className="badge" style={{ background: 'rgba(245, 158, 11, 0.1)', color: 'var(--accent-secondary)' }}>Accuracy Goal: 95%</span>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* 5. TEACHER FEEDBACK TAB VIEW */}
      {activeTab === 'feedback' && (
        <div className="glass-pane card animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-primary)', margin: 0 }}>
              <Trophy size={28} /> Teacher Feedback Station
            </h2>
            <p className="text-secondary" style={{ margin: '4px 0 0 0' }}>Personalized study advice and evaluations sent by your educators.</p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
            {currentUser.feedback && currentUser.feedback.length > 0 ? (
              currentUser.feedback.map((f, i) => (
                <div key={i} style={{ display: 'flex', gap: '1rem', background: 'white', border: '1px solid rgba(0,0,0,0.05)', padding: '1.25rem', borderRadius: '16px', alignItems: 'flex-start' }}>
                  <div style={{ background: 'rgba(99, 102, 241, 0.1)', color: 'var(--accent-primary)', padding: '10px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <MessageSquare size={20} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <strong style={{ fontSize: '1rem', color: 'var(--text-primary)' }}>Feedback from Mr. Sharma</strong>
                      <span className="text-secondary" style={{ fontSize: '0.8rem' }}>Assigned recently</span>
                    </div>
                    <p style={{ margin: 0, fontSize: '0.95rem', color: 'var(--text-secondary)', lineHeight: '1.6' }}>"{f}"</p>
                  </div>
                </div>
              ))
            ) : (
              <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                <Trophy size={48} style={{ opacity: 0.3, marginBottom: '1rem' }} />
                <p>No feedback sent by the teacher yet. Complete your modules and quizzes to get review details!</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Float Chat Widgets */}
      <AITeacherWidget />
      <ChatWidget recipientId="teacher" recipientName="Human Teacher" />
    </div>
  );
}
