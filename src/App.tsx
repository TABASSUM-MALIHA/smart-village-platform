import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Globe, BookOpen, WifiOff, Video, LogOut, LogIn } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useAppContext } from './context/AppContext';

// Pages
import Home from './pages/Home';
import StudentDashboard from './pages/StudentDashboard';
import TeacherDashboard from './pages/TeacherDashboard';
import VirtualClassroom from './pages/VirtualClassroom';
import Login from './pages/Login';
import Register from './pages/Register';

function App() {
  const { t, i18n } = useTranslation();
  const { authUser, logout } = useAppContext();
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'hi' : 'en';
    i18n.changeLanguage(newLang);
  };

  return (
    <Router>
      <nav className="glass-pane navbar">
        <Link to="/" style={{ textDecoration: 'none' }}>
          <div className="flex-center" style={{ gap: '1rem' }}>
            <BookOpen className="text-secondary" size={32} style={{ color: 'var(--accent-primary)' }} />
            <h2 className="text-gradient" style={{ margin: 0 }}>{t('app_title')}</h2>
          </div>
        </Link>
        
        <div className="flex-center" style={{ gap: '1.5rem' }}>
          {isOffline && (
            <div className="badge">
              <WifiOff size={16} />
              {t('offline_ready')}
            </div>
          )}
          
          {authUser ? (
            <>
              <Link to={authUser.role === 'student' ? '/student' : '/teacher'}>
                <button className="outline" style={{ padding: '8px 16px', fontSize: '0.9rem' }}>
                  Dashboard
                </button>
              </Link>
              <Link to="/classroom">
                <button className="outline" style={{ padding: '8px 16px', fontSize: '0.9rem' }}>
                  <Video size={16} /> Class
                </button>
              </Link>
              <button className="outline" onClick={logout} style={{ padding: '8px 16px', fontSize: '0.9rem', border: '1px solid var(--accent-secondary)' }}>
                <LogOut size={16} /> Logout
              </button>
            </>
          ) : (
            <Link to="/login">
              <button className="outline" style={{ padding: '8px 16px', fontSize: '0.9rem' }}>
                <LogIn size={16} /> Login / Register
              </button>
            </Link>
          )}
          
          <button className="outline" onClick={toggleLanguage} style={{ padding: '8px 16px', fontSize: '0.9rem' }}>
            <Globe size={18} />
            {i18n.language.toUpperCase()}
          </button>
        </div>
      </nav>

      <main className="container animate-fade-in">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          <Route path="/student" element={
            authUser?.role === 'student' ? <StudentDashboard /> : <Navigate to="/login" />
          } />
          <Route path="/teacher" element={
            authUser?.role === 'teacher' ? <TeacherDashboard /> : <Navigate to="/login" />
          } />
          <Route path="/classroom" element={
            authUser ? <VirtualClassroom /> : <Navigate to="/login" />
          } />
        </Routes>
      </main>
    </Router>
  );
}

export default App;
