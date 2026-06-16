import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Gamepad2, Trophy, Clock, AlertCircle } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { useApp } from '../../context/AppContext';

export default function StudentDashboard() {
  const { user, loadAssignments, loadTests, mockApi, loadNotifications } = useApp();
  const [assignments, setAssignments] = useState([]);
  const [tests, setTests] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      loadAssignments().then(setAssignments),
      loadTests().then(setTests),
      mockApi.getStudentResults(user.id).then(setResults),
      loadNotifications(user.id),
    ]).finally(() => setLoading(false));
  }, [user, loadAssignments, loadTests, mockApi, loadNotifications]);

  if (loading) return <div className="loading-page"><div className="spinner" /></div>;

  const activeAssignments = assignments.filter((a) => a.status === 'active');
  const upcomingDue = activeAssignments.filter((a) => {
    const days = Math.ceil((new Date(a.dueDate) - new Date()) / (1000 * 60 * 60 * 24));
    return days <= 7 && days >= 0;
  });
  const avgScore = results.length
    ? Math.round(results.reduce((s, r) => s + r.percentage, 0) / results.length)
    : 0;

  const chartData = results.slice(0, 5).map((r) => ({
    name: `Test ${results.indexOf(r) + 1}`,
    score: r.percentage,
  }));

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Student Dashboard</h1>
        <p className="page-subtitle">Track your assignments, quizzes, and performance</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(99,102,241,0.1)', color: '#6366f1' }}>
            <FileText size={24} />
          </div>
          <div>
            <div className="stat-value">{activeAssignments.length}</div>
            <div className="stat-label">Available Assignments</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(14,165,233,0.1)', color: '#0ea5e9' }}>
            <Gamepad2 size={24} />
          </div>
          <div>
            <div className="stat-value">{tests.filter((t) => t.status === 'active').length}</div>
            <div className="stat-label">Live Quizzes</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(16,185,129,0.1)', color: '#10b981' }}>
            <Trophy size={24} />
          </div>
          <div>
            <div className="stat-value">{results.length}</div>
            <div className="stat-label">Tests Completed</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(245,158,11,0.1)', color: '#f59e0b' }}>
            <Trophy size={24} />
          </div>
          <div>
            <div className="stat-value">{avgScore}%</div>
            <div className="stat-label">Average Score</div>
          </div>
        </div>
      </div>

      {upcomingDue.length > 0 && (
        <div className="card" style={{ marginBottom: '1.5rem', borderLeft: '4px solid var(--warning)' }}>
          <div className="card-body" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <AlertCircle size={24} color="var(--warning)" />
            <div>
              <strong>Upcoming Deadlines</strong>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                {upcomingDue.map((a) => a.title).join(', ')} — due soon!
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Quick Actions</h3>
          </div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <Link to="/student/join" className="btn btn-primary" style={{ justifyContent: 'center' }}>
              <Gamepad2 size={18} /> Join Quiz with PIN
            </Link>
            <Link to="/student/assignments" className="btn btn-secondary" style={{ justifyContent: 'center' }}>
              <FileText size={18} /> View Assignments
            </Link>
            <Link to="/student/results" className="btn btn-secondary" style={{ justifyContent: 'center' }}>
              <Trophy size={18} /> View My Results
            </Link>
          </div>
        </div>

        <div className="card chart-card">
          <div className="card-header"><h3 className="card-title">My Performance</h3></div>
          <div className="card-body">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="score" fill="#6366f1" radius={[6, 6, 0, 0]} name="Score %" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="empty-state">Complete a quiz to see your performance</div>
            )}
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: '1.5rem' }}>
        <div className="card-header">
          <h3 className="card-title">Active Assignments</h3>
          <Link to="/student/assignments" className="btn btn-secondary btn-sm">View All</Link>
        </div>
        <div className="card-body" style={{ padding: 0 }}>
          {activeAssignments.slice(0, 4).map((a) => (
            <div key={a.id} style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 600 }}>{a.title}</div>
                <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>{a.subject}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                <Clock size={14} /> Due {a.dueDate}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
