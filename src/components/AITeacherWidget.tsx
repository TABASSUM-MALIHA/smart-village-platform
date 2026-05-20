import { useState, useEffect, useRef } from 'react';
import { Bot, Send, X, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface AIMessage {
  id: number;
  text: string;
  sender: 'ai' | 'user';
}

export default function AITeacherWidget() {
  const { i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [text, setText] = useState('');
  const [messages, setMessages] = useState<AIMessage[]>([
    { id: 1, text: "Hello! I am your AI Teacher. How can I help you today? \n(नमस्ते! मैं आपका AI शिक्षक हूँ। मैं आज आपकी कैसे मदद कर सकता हूँ?)", sender: 'ai' }
  ]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const toggleChat = () => setIsOpen(!isOpen);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const generateAIResponse = (userText: string) => {
    // Simple mock responses
    const lowerText = userText.toLowerCase();
    let reply = "That's a great question! Let's explore that topic in the next module.";
    
    if (lowerText.includes('trigonometry') || lowerText.includes('math')) {
      reply = i18n.language === 'hi' 
        ? "त्रिकोणमिति (Trigonometry) समकोण त्रिभुज की भुजाओं और कोणों के बीच संबंधों का अध्ययन है।"
        : "Trigonometry is the study of relationships between the sides and angles of a right triangle.";
    } else if (lowerText.includes('science') || lowerText.includes('chemical')) {
      reply = i18n.language === 'hi'
        ? "रासायनिक प्रतिक्रिया तब होती है जब पदार्थ मिलकर नए पदार्थ बनाते हैं!"
        : "A chemical reaction happens when substances combine to form new substances!";
    } else if (lowerText.includes('hello') || lowerText.includes('hi')) {
      reply = i18n.language === 'hi' ? "नमस्ते! पढ़ाई कैसी चल रही है?" : "Hello! How is your studying going?";
    }

    setTimeout(() => {
      setMessages(prev => [...prev, { id: Date.now(), text: reply, sender: 'ai' }]);
    }, 1000);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    
    const userMsg = text.trim();
    setMessages(prev => [...prev, { id: Date.now(), text: userMsg, sender: 'user' }]);
    setText('');
    generateAIResponse(userMsg);
  };

  return (
    <div style={{ position: 'fixed', bottom: '2rem', right: '6rem', zIndex: 100 }}>
      {isOpen ? (
        <div className="glass-pane" style={{ width: '320px', height: '400px', display: 'flex', flexDirection: 'column', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}>
          <div style={{ padding: '1rem', background: 'linear-gradient(135deg, #a855f7, #6366f1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0, color: 'white', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sparkles size={18} /> AI Teacher
            </h3>
            <button onClick={toggleChat} style={{ background: 'transparent', padding: '4px', border: 'none', color: 'white', cursor: 'pointer' }}>
              <X size={20} />
            </button>
          </div>
          
          <div style={{ flex: 1, padding: '1rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.75rem', background: 'rgba(255,255,255,0.5)' }}>
            {messages.map(msg => (
              <div key={msg.id} style={{ 
                alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                background: msg.sender === 'user' ? 'var(--accent-primary)' : 'white',
                color: msg.sender === 'user' ? 'white' : 'var(--text-primary)',
                padding: '10px 14px',
                borderRadius: '16px',
                maxWidth: '85%',
                borderBottomRightRadius: msg.sender === 'user' ? '4px' : '16px',
                borderBottomLeftRadius: msg.sender === 'user' ? '16px' : '4px',
                boxShadow: '0 2px 5px rgba(0,0,0,0.05)',
                fontSize: '0.95rem',
                lineHeight: '1.4'
              }}>
                {msg.text}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
          
          <form onSubmit={handleSend} style={{ display: 'flex', padding: '0.75rem', background: 'white', gap: '0.5rem', borderTop: '1px solid rgba(0,0,0,0.05)' }}>
            <input 
              value={text}
              onChange={e => setText(e.target.value)}
              placeholder="Ask me anything..."
              style={{ flex: 1, padding: '10px 14px', borderRadius: '100px', border: '1px solid rgba(0,0,0,0.1)', background: '#f8fafc', color: 'var(--text-primary)', outline: 'none' }}
            />
            <button type="submit" style={{ padding: '10px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--accent-primary)' }}>
              <Send size={18} color="white" />
            </button>
          </form>
        </div>
      ) : (
        <button onClick={toggleChat} style={{ padding: '16px', borderRadius: '50%', background: 'linear-gradient(135deg, #a855f7, #6366f1)', boxShadow: '0 4px 12px rgba(168, 85, 247, 0.4)', position: 'relative' }}>
          <Bot size={24} color="white" />
        </button>
      )}
    </div>
  );
}
