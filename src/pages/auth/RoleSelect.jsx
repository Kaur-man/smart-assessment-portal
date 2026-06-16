import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { GraduationCap, BookOpen, ArrowRight } from 'lucide-react';

export default function RoleSelect() {
  const [selected, setSelected] = useState(null);
  const navigate = useNavigate();

  const roles = [
    {
      id: 'teacher',
      title: 'Teacher',
      description: 'Create assignments, upload MCQ tests, and track student performance',
      icon: GraduationCap,
      color: '#6366f1',
      bg: 'rgba(99, 102, 241, 0.1)',
    },
    {
      id: 'student',
      title: 'Student',
      description: 'Submit assignments, join quizzes with PIN, and view your results',
      icon: BookOpen,
      color: '#0ea5e9',
      bg: 'rgba(14, 165, 233, 0.1)',
    },
  ];

  const handleContinue = () => {
    if (selected) navigate('/login');
  };

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: 520 }}>
        <div className="auth-logo">
          <div className="auth-logo-icon">SA</div>
          <h1 className="auth-title">Choose Your Role</h1>
          <p className="auth-subtitle">Select how you'll use the portal</p>
        </div>

        <div className="role-cards">
          {roles.map((role) => (
            <div
              key={role.id}
              className={`role-card ${selected === role.id ? 'selected' : ''}`}
              onClick={() => setSelected(role.id)}
            >
              <div className="role-card-icon" style={{ background: role.bg, color: role.color }}>
                <role.icon size={28} />
              </div>
              <h3>{role.title}</h3>
              <p>{role.description}</p>
            </div>
          ))}
        </div>

        <button
          className="btn btn-primary btn-lg"
          style={{ width: '100%', marginTop: '1.5rem' }}
          disabled={!selected}
          onClick={handleContinue}
        >
          Continue to Login <ArrowRight size={18} />
        </button>

        <p style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
