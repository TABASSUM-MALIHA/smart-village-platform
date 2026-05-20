import { useTranslation } from 'react-i18next';
import { Users, BookOpen, Activity, Video, PlusCircle, MessageSquare, ListTodo, Send, TrendingUp, AlertTriangle, Wifi, RefreshCw } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { Link } from 'react-router-dom';
import { useState } from 'react';

export default function TeacherDashboard() {
  const { t } = useTranslation();
  const { students, modules, addModule, messages, sendMessage, markMessagesRead, addFeedback } = useAppContext();
  const [activeTab, setActiveTab] = useState<'overview' | 'upload' | 'quiz' | 'doubts' | 'analytics'>('overview');

  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSynced, setLastSynced] = useState(new Date().toLocaleTimeString());

  const handleManualSync = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      setLastSynced(new Date().toLocaleTimeString());
    }, 2000);
  };

  const totalProgress = students.reduce((acc, s) => acc + s.progress, 0);
  const avgProgress = students.length ? Math.round(totalProgress / students.length) : 0;
  
  // Upload State
  const [newModTitle, setNewModTitle] = useState('');
  const [newModType, setNewModType] = useState<'video'|'text'|'pdf'>('text');
  const [newModContent, setNewModContent] = useState('');
  
  // Doubts State
  const teacherMessages = messages.filter(m => m.receiverId === 'teacher' || m.senderId === 'teacher');
  // Group by student ID
  const studentIdsWithMessages = Array.from(new Set(teacherMessages.map(m => m.senderId === 'teacher' ? m.receiverId : m.senderId).filter(id => id !== 'teacher'))) as number[];
  const [activeChatStudentId, setActiveChatStudentId] = useState<number | null>(null);
  const [replyText, setReplyText] = useState('');

  // Feedback State
  const [feedbackStudentId, setFeedbackStudentId] = useState<number | null>(null);
  const [feedbackText, setFeedbackText] = useState('');

  const handleSendFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackText.trim() || feedbackStudentId === null) return;
    addFeedback(feedbackStudentId, feedbackText.trim());
    setFeedbackText('');
    setFeedbackStudentId(null);
    alert('Feedback sent successfully to student!');
  };

  const handleCreateModule = (e: React.FormEvent) => {
    e.preventDefault();
    addModule({ title: newModTitle, type: newModType, isOffline: true, content: newModType === 'text' ? newModContent : undefined, contentUrl: newModType !== 'text' ? newModContent : undefined });
    setNewModTitle('');
    setNewModContent('');
    alert('Module created successfully! Content is synced for offline use.');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // Read file as Data URL (Base64) for offline storage
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setNewModContent(event.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !activeChatStudentId) return;
    sendMessage({ senderId: 'teacher', receiverId: activeChatStudentId, text: replyText });
    setReplyText('');
  };

  return (
    <div className="animate-slide-up" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 className="text-gradient" style={{ margin: 0 }}>{t('teacher_dashboard')}</h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            {isSyncing ? <RefreshCw size={14} className="animate-spin" /> : <Wifi size={14} color="var(--success)" />}
            <span>{isSyncing ? 'Synchronizing with central server...' : `Status: Online-Synced | Last Sync: ${lastSynced}`}</span>
            {!isSyncing && <button className="outline" onClick={handleManualSync} style={{ padding: '2px 8px', fontSize: '0.75rem', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.1)' }}>Force Sync</button>}
          </div>
        </div>
        <Link to="/classroom">
          <button><Video size={18} /> Start Virtual Class</button>
        </Link>
      </div>
      
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
        {['overview', 'analytics', 'upload', 'quiz', 'doubts'].map(tab => (
          <button 
            key={tab} 
            className={activeTab === tab ? '' : 'outline'} 
            onClick={() => setActiveTab(tab as any)}
            style={{ textTransform: 'capitalize' }}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <>
          <div className="grid-cols-2" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: '2rem' }}>
            <div className="glass-pane card flex-center" style={{ flexDirection: 'column', gap: '0.5rem' }}>
              <Users size={32} className="text-secondary" />
              <h3>Total Students</h3>
              <h2 className="text-gradient">{students.length}</h2>
            </div>
            <div className="glass-pane card flex-center" style={{ flexDirection: 'column', gap: '0.5rem' }}>
              <BookOpen size={32} className="text-secondary" />
              <h3>Total Modules</h3>
              <h2 className="text-gradient">{modules.length}</h2>
            </div>
            <div className="glass-pane card flex-center" style={{ flexDirection: 'column', gap: '0.5rem' }}>
              <Activity size={32} className="text-secondary" />
              <h3>Avg Progress</h3>
              <h2 className="text-gradient">{avgProgress}%</h2>
            </div>
          </div>

          <div className="glass-pane card">
            <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>Student Progress Overview</h2>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                    <th style={{ padding: '1rem', color: 'var(--text-secondary)' }}>Student Name</th>
                    <th style={{ padding: '1rem', color: 'var(--text-secondary)' }}>Progress</th>
                    <th style={{ padding: '1rem', color: 'var(--text-secondary)' }}>Grade</th>
                    <th style={{ padding: '1rem', color: 'var(--text-secondary)' }}>Status</th>
                    <th style={{ padding: '1rem', color: 'var(--text-secondary)' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map(student => (
                    <tr key={student.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                      <td style={{ padding: '1rem', fontWeight: 500 }}>{student.name}</td>
                      <td style={{ padding: '1rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                          <div style={{ flex: 1, background: 'rgba(255,255,255,0.1)', height: '6px', borderRadius: '3px' }}>
                            <div style={{ background: 'var(--accent-primary)', height: '100%', width: `${student.progress}%`, borderRadius: '3px' }} />
                          </div>
                          <span>{student.progress}%</span>
                        </div>
                      </td>
                      <td style={{ padding: '1rem' }}>{student.grade}</td>
                      <td style={{ padding: '1rem' }}>
                        <span style={{ 
                          padding: '4px 8px', borderRadius: '12px', fontSize: '0.875rem',
                          background: student.status === 'At Risk' ? 'rgba(239, 68, 68, 0.2)' : student.status === 'Needs Review' ? 'rgba(245, 158, 11, 0.2)' : 'rgba(34, 197, 94, 0.2)',
                          color: student.status === 'At Risk' ? '#f87171' : student.status === 'Needs Review' ? '#fbbf24' : '#4ade80'
                        }}>
                          {student.status}
                        </span>
                      </td>
                      <td style={{ padding: '1rem' }}>
                        <button 
                          className="outline" 
                          style={{ padding: '4px 12px', fontSize: '0.8rem', borderRadius: '8px' }}
                          onClick={() => setFeedbackStudentId(student.id)}
                        >
                          Send Feedback
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {feedbackStudentId !== null && (
              <div className="glass-pane card animate-fade-in" style={{ marginTop: '2rem', padding: '1.5rem', background: 'rgba(59, 130, 246, 0.1)', border: '1px solid var(--accent-primary)', borderRadius: '16px' }}>
                <h3 style={{ margin: 0 }}>Send Personalized Feedback to <span className="text-gradient">{students.find(s => s.id === feedbackStudentId)?.name}</span></h3>
                <form onSubmit={handleSendFeedback} style={{ display: 'flex', gap: '1rem', marginTop: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
                  <input 
                    type="text" 
                    value={feedbackText} 
                    onChange={e => setFeedbackText(e.target.value)} 
                    placeholder="E.g., Great progression! Try out the science quiz next..." 
                    style={{ flex: 1, padding: '12px', borderRadius: '100px', border: '1px solid rgba(0,0,0,0.1)', background: 'white', color: 'black', minWidth: '250px' }}
                    required
                  />
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button type="submit" style={{ padding: '8px 20px', fontSize: '0.9rem' }}>Submit</button>
                    <button type="button" className="outline" onClick={() => setFeedbackStudentId(null)} style={{ padding: '8px 20px', fontSize: '0.9rem' }}>Cancel</button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </>
      )}

      {activeTab === 'upload' && (
        <div className="glass-pane card" style={{ maxWidth: '600px', margin: '0 auto' }}>
          <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}><PlusCircle /> Create New Module</h2>
          <form onSubmit={handleCreateModule} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Module Title</label>
              <input value={newModTitle} onChange={e => setNewModTitle(e.target.value)} required style={{ width: '100%', padding: '10px', borderRadius: '8px', background: 'rgba(0,0,0,0.05)', border: '1px solid rgba(0,0,0,0.1)', color: 'var(--text-primary)' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Content Type</label>
              <select value={newModType} onChange={e => { setNewModType(e.target.value as any); setNewModContent(''); }} style={{ width: '100%', padding: '10px', borderRadius: '8px', background: 'rgba(0,0,0,0.05)', border: '1px solid rgba(0,0,0,0.1)', color: 'var(--text-primary)' }}>
                <option value="text">Text Lesson</option>
                <option value="video">Video</option>
                <option value="pdf">PDF Document</option>
              </select>
            </div>
            {newModType === 'text' ? (
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Content Text</label>
                <textarea value={newModContent} onChange={e => setNewModContent(e.target.value)} rows={5} required style={{ width: '100%', padding: '10px', borderRadius: '8px', background: 'rgba(0,0,0,0.05)', border: '1px solid rgba(0,0,0,0.1)', color: 'var(--text-primary)' }} />
              </div>
            ) : newModType === 'pdf' ? (
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Upload PDF (Saved for Offline)</label>
                <input type="file" accept="application/pdf" onChange={handleFileUpload} required style={{ width: '100%', padding: '10px', borderRadius: '8px', background: 'rgba(0,0,0,0.05)', border: '1px solid rgba(0,0,0,0.1)', color: 'var(--text-primary)' }} />
                {newModContent && newModContent.startsWith('data:') && <p style={{ color: 'var(--success)', fontSize: '0.8rem', marginTop: '4px' }}>File attached and ready for offline sync.</p>}
              </div>
            ) : (
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Video URL</label>
                <input type="url" value={newModContent} onChange={e => setNewModContent(e.target.value)} placeholder="https://..." required style={{ width: '100%', padding: '10px', borderRadius: '8px', background: 'rgba(0,0,0,0.05)', border: '1px solid rgba(0,0,0,0.1)', color: 'var(--text-primary)' }} />
              </div>
            )}
            <button type="submit" style={{ alignSelf: 'flex-start', marginTop: '1rem' }}>Upload Module</button>
          </form>
        </div>
      )}

      {activeTab === 'quiz' && (
        <div className="glass-pane card" style={{ maxWidth: '600px', margin: '0 auto', textAlign: 'center' }}>
           <ListTodo size={48} className="text-secondary" style={{ margin: '0 auto 1rem auto' }} />
           <h2>Quiz Builder</h2>
           <p className="text-secondary" style={{ marginBottom: '2rem' }}>Select a module to add a 3-question quiz to it. (Mock implementation active)</p>
           <button onClick={() => alert('Mock: Quiz added successfully!')}>Autogenerate Quiz for Latest Module</button>
        </div>
      )}

      {activeTab === 'doubts' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem', height: '60vh' }}>
          <div className="glass-pane card" style={{ overflowY: 'auto' }}>
            <h3 style={{ marginBottom: '1rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '1rem' }}>Students</h3>
            {studentIdsWithMessages.length === 0 ? <p className="text-secondary">No queries yet.</p> : studentIdsWithMessages.map(id => {
              const student = students.find(s => s.id === id);
              const unread = teacherMessages.filter(m => m.senderId === id && m.receiverId === 'teacher' && !m.isRead).length;
              return (
                <div 
                  key={id} 
                  onClick={() => {
                    setActiveChatStudentId(id);
                    markMessagesRead('teacher', id);
                  }}
                  style={{ padding: '12px', background: activeChatStudentId === id ? 'rgba(99, 102, 241, 0.2)' : 'transparent', borderRadius: '8px', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                >
                  <span>{student?.name || 'Unknown'}</span>
                  {unread > 0 && <span className="badge" style={{ background: '#ef4444', color: 'white', padding: '2px 8px' }}>{unread}</span>}
                </div>
              )
            })}
          </div>
          
          <div className="glass-pane card" style={{ display: 'flex', flexDirection: 'column' }}>
             {activeChatStudentId ? (
               <>
                 <h3 style={{ marginBottom: '1rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '1rem' }}>
                   Chatting with {students.find(s => s.id === activeChatStudentId)?.name}
                 </h3>
                 <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1rem' }}>
                    {teacherMessages.filter(m => (m.senderId === activeChatStudentId && m.receiverId === 'teacher') || (m.senderId === 'teacher' && m.receiverId === activeChatStudentId)).map(msg => (
                      <div key={msg.id} style={{ 
                        alignSelf: msg.senderId === 'teacher' ? 'flex-end' : 'flex-start',
                        background: msg.senderId === 'teacher' ? 'var(--accent-primary)' : 'rgba(255,255,255,0.1)',
                        padding: '8px 12px',
                        borderRadius: '12px',
                        maxWidth: '80%'
                      }}>
                        <p style={{ margin: 0 }}>{msg.text}</p>
                      </div>
                    ))}
                 </div>
                 <form onSubmit={handleReply} style={{ display: 'flex', gap: '0.5rem' }}>
                   <input 
                    value={replyText} onChange={e => setReplyText(e.target.value)} placeholder="Type a reply..." 
                    style={{ flex: 1, padding: '10px', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.3)', color: 'white' }} 
                   />
                   <button type="submit" style={{ borderRadius: '50%', padding: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Send size={18} /></button>
                 </form>
               </>
             ) : (
               <div className="flex-center" style={{ flex: 1, flexDirection: 'column', color: 'var(--text-secondary)' }}>
                 <MessageSquare size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                 Select a student to view doubts.
               </div>
             )}
          </div>
        </div>
      )}

      {activeTab === 'analytics' && (
        <div className="glass-pane card animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <TrendingUp className="text-secondary" /> Predictive Learning Analytics
            </h2>
            <p className="text-secondary">AI-driven insights to identify students needing intervention based on progression speed and quiz outcomes.</p>
          </div>
          
          <div className="grid-cols-2">
            <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '1.5rem', borderRadius: '16px' }}>
              <h3 style={{ color: '#f87171', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><AlertTriangle size={20} /> High Risk Pool</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Predicted to fail next assessment without intervention.</p>
              <ul style={{ marginTop: '1rem', paddingLeft: '1.2rem' }}>
                {students.filter(s => s.status === 'At Risk' || s.progress === 0).map(s => (
                  <li key={s.id} style={{ marginBottom: '0.5rem' }}>
                    <strong>{s.name}</strong> - Engagement drop detected.
                  </li>
                )) || <li className="text-secondary">No students in high risk pool.</li>}
              </ul>
              <button style={{ marginTop: '1rem', background: '#ef4444', fontSize: '0.875rem', padding: '8px 16px' }}>Bulk Message Intervention</button>
            </div>

            <div style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', padding: '1.5rem', borderRadius: '16px' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Activity size={20} /> Class Performance Trend</h3>
              <div style={{ height: '150px', display: 'flex', alignItems: 'flex-end', gap: '8px', paddingTop: '1rem' }}>
                {/* Mock Bar Chart */}
                {[40, 65, 55, 80, 90].map((val, idx) => (
                  <div key={idx} style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center', gap: '8px' }}>
                    <div style={{ background: 'var(--accent-primary)', width: '100%', height: `${val}%`, borderRadius: '4px 4px 0 0', opacity: 0.8 + (idx * 0.05) }} />
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>W{idx + 1}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
