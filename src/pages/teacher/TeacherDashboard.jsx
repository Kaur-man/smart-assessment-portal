import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Users, Gamepad2, TrendingUp, Clock, CheckCircle } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { useApp } from '../../context/AppContext';

const COLORS = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b'];

export default function TeacherDashboard() {
  const { loadAssignments, loadSubmissions, loadTests, loadTestResults, assignments, submissions, tests, testResults } = useApp();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([loadAssignments(), loadSubmissions(), loadTests(), loadTestResults()])
      .finally(() => setLoading(false));
  }, [loadAssignments, loadSubmissions, loadTests, loadTestResults]);

  if (loading) return <div className="loading-page"><div className="spinner" /></div>;

  const activeAssignments = assignments.filter((a) => a.status === 'active').length;
  const pendingSubmissions = submissions.filter((s) => s.status === 'submitted').length;
  const activeTests = tests.filter((t) => t.status === 'active').length;
  const avgScore = testResults.length
    ? Math.round(testResults.reduce((sum, r) => sum + r.percentage, 0) / testResults.length)
    : 0;

  const performanceData = testResults.slice(0, 6).map((r) => ({
    name: r.studentName.split(' ')[0],
    score: r.percentage,
  }));

  const subjectData = assignments.reduce((acc, a) => {
    const existing = acc.find((item) => item.name === a.subject);
    if (existing) existing.value += 1;
    else acc.push({ name: a.subject, value: 1 });
    return acc;
  }, []);

  const recentSubmissions = submissions.slice(0, 5);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Teacher Dashboard</h1>
        <p className="page-subtitle">Overview of assignments, tests, and student performance</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(99,102,241,0.1)', color: '#6366f1' }}>
            <FileText size={24} />
          </div>
          <div>
            <div className="stat-value">{activeAssignments}</div>
            <div className="stat-label">Active Assignments</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(14,165,233,0.1)', color: '#0ea5e9' }}>
            <Users size={24} />
          </div>
          <div>
            <div className="stat-value">{pendingSubmissions}</div>
            <div className="stat-label">Pending Reviews</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(16,185,129,0.1)', color: '#10b981' }}>
            <Gamepad2 size={24} />
          </div>
          <div>
            <div className="stat-value">{activeTests}</div>
            <div className="stat-label">Live Quizzes</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(245,158,11,0.1)', color: '#f59e0b' }}>
            <TrendingUp size={24} />
          </div>
          <div>
            <div className="stat-value">{avgScore}%</div>
            <div className="stat-label">Avg Test Score</div>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card chart-card">
          <div className="card-header">
            <h3 className="card-title">Student Performance</h3>
          </div>
          <div className="card-body">
            {performanceData.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={performanceData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="score" fill="#6366f1" radius={[6, 6, 0, 0]} name="Score %" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="empty-state">No test results yet</div>
            )}
          </div>
        </div>

        <div className="card chart-card">
          <div className="card-header">
            <h3 className="card-title">Assignments by Subject</h3>
          </div>
          <div className="card-body">
            {subjectData.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie data={subjectData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value" label>
                    {subjectData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Legend />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="empty-state">No assignments yet</div>
            )}
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: '1.5rem' }}>
        <div className="card-header">
          <h3 className="card-title">Recent Submissions</h3>
          <Link to="/teacher/submissions" className="btn btn-secondary btn-sm">View All</Link>
        </div>
        <div className="card-body" style={{ padding: 0 }}>
          {recentSubmissions.length === 0 ? (
            <div className="empty-state">No submissions yet</div>
          ) : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>File</th>
                    <th>Submitted</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentSubmissions.map((s) => (
                    <tr key={s.id}>
                      <td>{s.studentName}</td>
                      <td>{s.fileName}</td>
                      <td>{new Date(s.submittedAt).toLocaleDateString()}</td>
                      <td>
                        <span className={`badge ${s.status === 'graded' ? 'badge-success' : 'badge-warning'}`}>
                          {s.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
