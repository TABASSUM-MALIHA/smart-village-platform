import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { BookOpen, Users, ArrowRight } from 'lucide-react';

export default function Home() {
  const { t } = useTranslation();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '4rem', paddingBottom: '4rem' }}>
      {/* Hero Section */}
      <div className="flex-center animate-slide-up" style={{ flexDirection: 'column', minHeight: '60vh', textAlign: 'center', marginTop: '2rem' }}>
        <div className="glass-pane card" style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'center' }}>
          <h1 className="text-gradient" style={{ fontSize: '3rem', marginBottom: '1rem' }}>
            {t('welcome')}
          </h1>
          <p className="text-secondary" style={{ fontSize: '1.25rem', marginBottom: '3rem' }}>
            Empowering rural education through engaging, offline-first digital learning.
          </p>

          <div className="grid-cols-2">
            <div className="card glass-pane" style={{ background: 'rgba(99, 102, 241, 0.1)', border: '1px solid rgba(99, 102, 241, 0.2)' }}>
              <BookOpen size={48} className="text-gradient" style={{ marginBottom: '1rem' }} />
              <h2 style={{ marginBottom: '1rem' }}>{t('student_dashboard')}</h2>
              <p className="text-secondary" style={{ marginBottom: '2rem' }}>
                Access gamified lessons, interactive multimedia, and track your achievements offline.
              </p>
              <Link to="/student">
                <button style={{ width: '100%', justifyContent: 'center' }}>
                  {t('start_learning')} <ArrowRight size={18} />
                </button>
              </Link>
            </div>

            <div className="card glass-pane" style={{ background: 'rgba(236, 72, 153, 0.1)', border: '1px solid rgba(236, 72, 153, 0.2)' }}>
              <Users size={48} className="text-gradient" style={{ marginBottom: '1rem', color: 'var(--accent-secondary)' }} />
              <h2 style={{ marginBottom: '1rem' }}>{t('teacher_dashboard')}</h2>
              <p className="text-secondary" style={{ marginBottom: '2rem' }}>
                Monitor student progress, assign digital assessments, and provide personalized feedback.
              </p>
              <Link to="/teacher">
                <button style={{ width: '100%', justifyContent: 'center', background: 'linear-gradient(135deg, var(--accent-secondary), #f43f5e)' }}>
                  {t('view_metrics')} <ArrowRight size={18} />
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
