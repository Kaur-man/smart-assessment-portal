import { useEffect, useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Trophy, Clock, CheckCircle, XCircle, ArrowLeft } from 'lucide-react';
import {
  PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { formatTimeTaken } from '../../services/mockApi';

export default function StudentResults() {
  const { user, mockApi, loadTests } = useApp();
  const location = useLocation();
  const [results, setResults] = useState([]);
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedResult, setSelectedResult] = useState(location.state?.result || null);

  useEffect(() => {
    Promise.all([
      mockApi.getStudentResults(user.id).then(setResults),
      loadTests().then(setTests),
    ]).finally(() => setLoading(false));
  }, [user, mockApi, loadTests]);

  if (loading) return <div className="loading-page"><div className="spinner" /></div>;

  const getTestTitle = (testId) => tests.find((t) => t.id === testId)?.title || 'Unknown Test';

  if (selectedResult) {
    const answers = Object.values(selectedResult.answers || {});
    const correct = answers.filter((a) => a.isCorrect).length;
    const incorrect = answers.length - correct;

    const pieData = [
      { name: 'Correct', value: correct, color: '#10b981' },
      { name: 'Incorrect', value: incorrect, color: '#ef4444' },
    ];

    const difficultyBreakdown = answers.reduce((acc, a, i) => {
      const key = i < 15 ? 'Easy' : i < 35 ? 'Medium' : 'Hard';
      if (!acc[key]) acc[key] = { correct: 0, total: 0 };
      acc[key].total++;
      if (a.isCorrect) acc[key].correct++;
      return acc;
    }, {});

    const barData = Object.entries(difficultyBreakdown).map(([name, data]) => ({
      name,
      accuracy: Math.round((data.correct / data.total) * 100),
    }));

    return (
      <div className="results-page">
        <button className="btn btn-secondary btn-sm" onClick={() => setSelectedResult(null)} style={{ marginBottom: '1.5rem' }}>
          <ArrowLeft size={16} /> Back to All Results
        </button>

        <div className="results-header">
          <div className="results-score-circle">
            <div className="results-score-value">{selectedResult.percentage}%</div>
            <div className="results-score-label">{selectedResult.score}/{selectedResult.totalQuestions} correct</div>
          </div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.5rem' }}>
            {location.state?.testTitle || getTestTitle(selectedResult.testId)}
          </h1>
          <p style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
            <Clock size={16} /> Completed in {formatTimeTaken(selectedResult.timeTaken)}
          </p>
        </div>

        <div className="grid-2" style={{ marginBottom: '2rem' }}>
          <div className="card chart-card">
            <div className="card-header"><h3 className="card-title">Answer Breakdown</h3></div>
            <div className="card-body">
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                    {pieData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card chart-card">
            <div className="card-header"><h3 className="card-title">Accuracy by Difficulty</h3></div>
            <div className="card-body">
              {barData.length > 0 ? (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={barData}>
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="accuracy" fill="#6366f1" radius={[6, 6, 0, 0]} name="Accuracy %" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="empty-state">No breakdown available</div>
              )}
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header"><h3 className="card-title">Answer Review</h3></div>
          <div className="card-body">
            <div className="answer-review">
              {answers.map((a, i) => (
                <div key={i} className={`answer-item ${a.isCorrect ? 'correct' : 'incorrect'}`}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                    {a.isCorrect ? <CheckCircle size={20} color="var(--success)" /> : <XCircle size={20} color="var(--danger)" />}
                    <div style={{ flex: 1 }}>
                      <p style={{ fontWeight: 600, marginBottom: '0.5rem' }}>Q{i + 1}: {a.question}</p>
                      <p style={{ fontSize: '0.875rem' }}>
                        Your answer: <strong>{a.selected !== undefined ? a.options[a.selected] : 'Not answered'}</strong>
                      </p>
                      {!a.isCorrect && (
                        <p style={{ fontSize: '0.875rem', color: 'var(--success)' }}>
                          Correct answer: <strong>{a.options[a.correct]}</strong>
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">My Results</h1>
        <p className="page-subtitle">View your quiz performance and detailed analytics</p>
      </div>

      {results.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <Trophy size={48} />
            <p>No quiz results yet. Join a quiz to get started!</p>
            <Link to="/student/join" className="btn btn-primary" style={{ marginTop: '1rem' }}>Join Quiz</Link>
          </div>
        </div>
      ) : (
        <div className="grid-2">
          {results.map((r) => (
            <div className="card" key={r.id} style={{ cursor: 'pointer' }} onClick={() => setSelectedResult(r)}>
              <div className="card-body">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                  <div>
                    <h3 style={{ fontWeight: 600, marginBottom: '0.25rem' }}>{getTestTitle(r.testId)}</h3>
                    <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                      {new Date(r.completedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div style={{
                    width: 56, height: 56, borderRadius: '50%',
                    background: r.percentage >= 70 ? '#ecfdf5' : r.percentage >= 50 ? '#fef3c7' : '#fef2f2',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 800, fontSize: '1rem',
                    color: r.percentage >= 70 ? '#065f46' : r.percentage >= 50 ? '#92400e' : '#991b1b',
                  }}>
                    {r.percentage}%
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                  <span>{r.score}/{r.totalQuestions} correct</span>
                  <span>{formatTimeTaken(r.timeTaken)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
