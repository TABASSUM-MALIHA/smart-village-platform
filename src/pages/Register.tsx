import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { User, Lock, BookOpen, Users, UserPlus } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

export default function Register() {

  const navigate = useNavigate();
  const { register } = useAppContext();
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'student' | 'teacher'>('student');
  const [error, setError] = useState('');

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!name || !username || !password) {
      setError('Please fill in all fields.');
      return;
    }

    const success = register(name, username, password, role);
    if (success) {
      if (role === 'student') navigate('/student');
      else navigate('/teacher');
    } else {
      setError('Registration failed. Username may already exist.');
    }
  };

  return (
    <div className="flex-center animate-slide-up" style={{ minHeight: '80vh', flexDirection: 'column' }}>
      <div className="glass-pane card" style={{ width: '100%', maxWidth: '400px', padding: '2.5rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ display: 'inline-flex', background: 'rgba(236, 72, 153, 0.1)', padding: '16px', borderRadius: '50%', marginBottom: '1rem' }}>
            <UserPlus size={32} color="var(--accent-secondary)" />
          </div>
          <h2 style={{ margin: 0 }}>Create Account</h2>
          <p className="text-secondary" style={{ marginTop: '0.5rem' }}>Join the SmartVillage Platform</p>
        </div>

        {error && (
          <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#f87171', padding: '10px', borderRadius: '8px', marginBottom: '1.5rem', textAlign: 'center', fontSize: '0.9rem' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <div 
              onClick={() => setRole('student')}
              style={{ flex: 1, padding: '10px', textAlign: 'center', borderRadius: '8px', cursor: 'pointer', background: role === 'student' ? 'rgba(99, 102, 241, 0.2)' : 'rgba(255,255,255,0.05)', border: role === 'student' ? '1px solid var(--accent-primary)' : '1px solid transparent', transition: '0.3s' }}
            >
              <BookOpen size={18} style={{ marginBottom: '4px' }} className={role === 'student' ? 'text-gradient' : 'text-secondary'} />
              <div style={{ fontSize: '0.9rem', color: role === 'student' ? 'white' : 'var(--text-secondary)' }}>Student</div>
            </div>
            <div 
              onClick={() => setRole('teacher')}
              style={{ flex: 1, padding: '10px', textAlign: 'center', borderRadius: '8px', cursor: 'pointer', background: role === 'teacher' ? 'rgba(236, 72, 153, 0.2)' : 'rgba(255,255,255,0.05)', border: role === 'teacher' ? '1px solid var(--accent-secondary)' : '1px solid transparent', transition: '0.3s' }}
            >
              <Users size={18} style={{ marginBottom: '4px' }} className={role === 'teacher' ? 'text-secondary' : 'text-secondary'} color={role === 'teacher' ? 'var(--accent-secondary)' : undefined} />
              <div style={{ fontSize: '0.9rem', color: role === 'teacher' ? 'white' : 'var(--text-secondary)' }}>Teacher</div>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Full Name</label>
            <div style={{ position: 'relative' }}>
              <User size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
              <input 
                type="text" 
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{ width: '100%', padding: '12px 12px 12px 40px', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'white' }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Username</label>
            <div style={{ position: 'relative' }}>
              <User size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
              <input 
                type="text" 
                placeholder="Choose a username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                style={{ width: '100%', padding: '12px 12px 12px 40px', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'white' }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
              <input 
                type="password" 
                placeholder="Create a password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ width: '100%', padding: '12px 12px 12px 40px', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'white' }}
              />
            </div>
          </div>

          <button type="submit" style={{ width: '100%', padding: '12px', marginTop: '1rem', background: role === 'teacher' ? 'linear-gradient(135deg, var(--accent-secondary), #f43f5e)' : 'linear-gradient(135deg, var(--accent-primary), #3b82f6)' }}>
            Register as {role === 'student' ? 'Student' : 'Teacher'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '2rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--accent-secondary)', textDecoration: 'none', fontWeight: 'bold' }}>Login here</Link>
        </p>
      </div>
    </div>
  );
}
