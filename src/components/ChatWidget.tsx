import { useState } from 'react';
import { MessageSquare, Send, X } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

interface ChatWidgetProps {
  recipientId: number | 'teacher';
  recipientName: string;
}

export default function ChatWidget({ recipientId, recipientName }: ChatWidgetProps) {
  const { messages, currentUser, sendMessage, markMessagesRead } = useAppContext();
  const [isOpen, setIsOpen] = useState(false);
  const [text, setText] = useState('');

  const chatMessages = messages.filter(m => 
    (m.senderId === currentUser.id && m.receiverId === recipientId) ||
    (m.senderId === recipientId && m.receiverId === currentUser.id)
  );

  const unreadCount = messages.filter(m => m.receiverId === currentUser.id && m.senderId === recipientId && !m.isRead).length;

  const toggleChat = () => {
    if (!isOpen && unreadCount > 0) {
      markMessagesRead(currentUser.id, recipientId);
    }
    setIsOpen(!isOpen);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    sendMessage({
      senderId: currentUser.id,
      receiverId: recipientId,
      text: text.trim()
    });
    setText('');
  };

  return (
    <div style={{ position: 'fixed', bottom: '2rem', right: '2rem', zIndex: 100 }}>
      {isOpen ? (
        <div className="glass-pane" style={{ width: '320px', height: '400px', display: 'flex', flexDirection: 'column', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 10px 25px rgba(0,0,0,0.5)' }}>
          <div style={{ padding: '1rem', background: 'var(--accent-primary)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0, color: 'white', fontSize: '1.1rem' }}>Chat with {recipientName}</h3>
            <button onClick={toggleChat} style={{ background: 'transparent', padding: '4px', border: 'none', color: 'white' }}>
              <X size={20} />
            </button>
          </div>
          
          <div style={{ flex: 1, padding: '1rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.75rem', background: 'rgba(0,0,0,0.4)' }}>
            {chatMessages.length === 0 ? (
              <p className="text-secondary" style={{ textAlign: 'center', marginTop: '2rem' }}>No messages yet. Ask a assigned teacher a doubt!</p>
            ) : (
              chatMessages.map(msg => (
                <div key={msg.id} style={{ 
                  alignSelf: msg.senderId === currentUser.id ? 'flex-end' : 'flex-start',
                  background: msg.senderId === currentUser.id ? 'var(--accent-primary)' : 'rgba(255,255,255,0.1)',
                  padding: '8px 12px',
                  borderRadius: '12px',
                  maxWidth: '85%',
                  borderBottomRightRadius: msg.senderId === currentUser.id ? '2px' : '12px',
                  borderBottomLeftRadius: msg.senderId === currentUser.id ? '12px' : '2px',
                }}>
                  <p style={{ margin: 0, fontSize: '0.95rem' }}>{msg.text}</p>
                  <span style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.5)' }}>{new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                </div>
              ))
            )}
          </div>
          
          <form onSubmit={handleSend} style={{ display: 'flex', padding: '0.75rem', background: 'rgba(0,0,0,0.6)', gap: '0.5rem' }}>
            <input 
              value={text}
              onChange={e => setText(e.target.value)}
              placeholder="Type your doubt..."
              style={{ flex: 1, padding: '8px 12px', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.3)', color: 'white' }}
            />
            <button type="submit" style={{ padding: '8px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Send size={18} />
            </button>
          </form>
        </div>
      ) : (
        <button onClick={toggleChat} style={{ padding: '16px', borderRadius: '50%', boxShadow: '0 4px 12px rgba(99, 102, 241, 0.4)', position: 'relative' }}>
          <MessageSquare size={24} />
          {unreadCount > 0 && (
            <span style={{ position: 'absolute', top: 0, right: 0, background: '#ef4444', color: 'white', fontSize: '10px', fontWeight: 'bold', width: '20px', height: '20px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: 'translate(25%, -25%)' }}>
              {unreadCount}
            </span>
          )}
        </button>
      )}
    </div>
  );
}
