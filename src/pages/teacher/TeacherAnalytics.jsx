import { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  Legend
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { formatTimeTaken } from '../../services/mockApi';

export default function TeacherAnalytics() {
  const { loadTestResults, loadTests, loadSubmissions, testResults, tests, submissions } = useApp();
  const [loading, setLoading] = useState(true);
  const [selectedTest, setSelectedTest] = useState('all');

  useEffect(() => {
    Promise.all([loadTestResults(), loadTests(), loadSubmissions()]).finally(() => setLoading(false));
  }, [loadTestResults, loadTests, loadSubmissions]);

  const filteredResults = selectedTest === 'all'
    ? testResults
    : testResults.filter((r) => r.testId === selectedTest);

  const scoreDistribution = [
    { range: '0-50%', count: filteredResults.filter((r) => r.percentage < 50).length },
    { range: '50-70%', count: filteredResults.filter((r) => r.percentage >= 50 && r.percentage < 70).length },
    { range: '70-85%', count: filteredResults.filter((r) => r.percentage >= 70 && r.percentage < 85).length },
    { range: '85-100%', count: filteredResults.filter((r) => r.percentage >= 85).length },
  ];

  const studentPerformance = filteredResults.map((r) => ({
    name: r.studentName.split(' ')[0],
    score: r.percentage,
    time: Math.round(r.timeTaken / 60),
  }));

  const avgByTest = tests.map((t) => {
    const results = testResults.filter((r) => r.testId === t.id);
    const avg = results.length
      ? Math.round(results.reduce((s, r) => s + r.percentage, 0) / results.length)
      : 0;
    return { name: t.title.substring(0, 20), avg, attempts: results.length };
  }).filter((t) => t.attempts > 0);

  const radarData = [
    { subject: 'Assignments', value: Math.min(100, submissions.filter((s) => s.status === 'graded').length * 25) },
    { subject: 'Test Avg', value: filteredResults.length ? Math.round(filteredResults.reduce((s, r) => s + r.percentage, 0) / filteredResults.length) : 0 },
    { subject: 'Participation', value: Math.min(100, filteredResults.length * 20) },
    { subject: 'Completion', value: Math.min(100, submissions.length * 15) },
    { subject: 'Engagement', value: Math.min(100, (submissions.length + filteredResults.length) * 10) },
  ];

  if (loading) return <div className="loading-page"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">Analytics Dashboard</h1>
          <p className="page-subtitle">Track student performance and test analytics</p>
        </div>
        <select className="filter-select" value={selectedTest} onChange={(e) => setSelectedTest(e.target.value)}>
          <option value="all">All Tests</option>
          {tests.map((t) => (
            <option key={t.id} value={t.id}>{t.title}</option>
          ))}
        </select>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div>
            <div className="stat-value">{filteredResults.length}</div>
            <div className="stat-label">Total Attempts</div>
          </div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-value">
              {filteredResults.length
                ? Math.round(filteredResults.reduce((s, r) => s + r.percentage, 0) / filteredResults.length)
                : 0}%
            </div>
            <div className="stat-label">Average Score</div>
          </div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-value">
              {filteredResults.length
                ? Math.max(...filteredResults.map((r) => r.percentage))
                : 0}%
            </div>
            <div className="stat-label">Highest Score</div>
          </div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-value">{submissions.filter((s) => s.status === 'submitted').length}</div>
            <div className="stat-label">Pending Submissions</div>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card chart-card">
          <div className="card-header"><h3 className="card-title">Score Distribution</h3></div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={scoreDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="range" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#0ea5e9" radius={[6, 6, 0, 0]} name="Students" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card chart-card">
          <div className="card-header"><h3 className="card-title">Student Scores</h3></div>
          <div className="card-body">
            {studentPerformance.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={studentPerformance}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={2} dot={{ r: 5 }} name="Score %" />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="empty-state">No data available</div>
            )}
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ marginTop: '1.5rem' }}>
        <div className="card chart-card">
          <div className="card-header"><h3 className="card-title">Average by Test</h3></div>
          <div className="card-body">
            {avgByTest.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={avgByTest} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 12 }} />
                  <YAxis dataKey="name" type="category" width={120} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="avg" fill="#10b981" radius={[0, 6, 6, 0]} name="Avg Score %" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="empty-state">No test data available</div>
            )}
          </div>
        </div>

        <div className="card chart-card">
          <div className="card-header"><h3 className="card-title">Overall Performance</h3></div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={280}>
              <RadarChart data={radarData}>
                <PolarGrid />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 12 }} />
                <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
                <Radar dataKey="value" stroke="#6366f1" fill="#6366f1" fillOpacity={0.3} />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: '1.5rem' }}>
        <div className="card-header"><h3 className="card-title">Detailed Results</h3></div>
        <div className="card-body" style={{ padding: 0 }}>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Test</th>
                  <th>Score</th>
                  <th>Percentage</th>
                  <th>Time Taken</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {filteredResults.map((r) => (
                  <tr key={r.id}>
                    <td>{r.studentName}</td>
                    <td>{tests.find((t) => t.id === r.testId)?.title || '—'}</td>
                    <td>{r.score}/{r.totalQuestions}</td>
                    <td>
                      <span className={`badge ${r.percentage >= 70 ? 'badge-success' : r.percentage >= 50 ? 'badge-warning' : 'badge-danger'}`}>
                        {r.percentage}%
                      </span>
                    </td>
                    <td>{formatTimeTaken(r.timeTaken)}</td>
                    <td>{new Date(r.completedAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredResults.length === 0 && <div className="empty-state">No results to display</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
