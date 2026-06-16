import { Mail, Phone, Calendar, GraduationCap, Hash } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Profile() {
  const { user } = useApp();

  const fields = user.role === 'teacher'
    ? [
        { icon: Mail, label: 'Email', value: user.email },
        { icon: GraduationCap, label: 'Department', value: user.department },
        { icon: Phone, label: 'Phone', value: user.phone },
        { icon: Calendar, label: 'Joined', value: new Date(user.joinedDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) },
      ]
    : [
        { icon: Mail, label: 'Email', value: user.email },
        { icon: Hash, label: 'Student ID', value: user.studentId },
        { icon: GraduationCap, label: 'Grade', value: user.grade },
        { icon: Phone, label: 'Phone', value: user.phone },
        { icon: Calendar, label: 'Joined', value: new Date(user.joinedDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) },
      ];

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Profile</h1>
        <p className="page-subtitle">Your account information</p>
      </div>

      <div className="card" style={{ maxWidth: 600 }}>
        <div className="card-body" style={{ textAlign: 'center', paddingTop: '2rem' }}>
          <div style={{
            width: 96, height: 96, borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'white', fontWeight: 800, fontSize: '2rem',
            margin: '0 auto 1.25rem',
          }}>
            {user.avatar}
          </div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.25rem' }}>{user.name}</h2>
          <span className={`badge ${user.role === 'teacher' ? 'badge-info' : 'badge-success'}`} style={{ textTransform: 'capitalize' }}>
            {user.role}
          </span>
        </div>

        <div style={{ borderTop: '1px solid var(--border)' }}>
          {fields.map(({ icon: Icon, label, value }) => (
            <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem 1.5rem', borderBottom: '1px solid var(--border)' }}>
              <div style={{
                width: 40, height: 40, borderRadius: 'var(--radius-sm)',
                background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'var(--text-muted)',
              }}>
                <Icon size={18} />
              </div>
              <div>
                <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>{label}</div>
                <div style={{ fontWeight: 500 }}>{value}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
