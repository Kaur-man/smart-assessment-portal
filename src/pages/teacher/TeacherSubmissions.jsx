import { useEffect, useState } from 'react';
import { Search, Star } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import Modal from '../../components/Modal';

export default function TeacherSubmissions() {
  const { submissions, assignments, loadSubmissions, loadAssignments, mockApi } = useApp();
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [gradeModal, setGradeModal] = useState(null);
  const [grade, setGrade] = useState('');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    Promise.all([loadSubmissions(), loadAssignments()]).finally(() => setLoading(false));
  }, [loadSubmissions, loadAssignments]);

  const getAssignmentTitle = (id) => assignments.find((a) => a.id === id)?.title || 'Unknown';

  const filtered = submissions.filter((s) => {
    const matchSearch = s.studentName.toLowerCase().includes(search.toLowerCase()) ||
      s.fileName.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || s.status === filter;
    return matchSearch && matchFilter;
  });

  const openGrade = (submission) => {
    setGradeModal(submission);
    setGrade(submission.grade ?? '');
    setFeedback(submission.feedback ?? '');
  };

  const handleGrade = async () => {
    await mockApi.gradeSubmission(gradeModal.id, +grade, feedback);
    await loadSubmissions();
    setGradeModal(null);
  };

  if (loading) return <div className="loading-page"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Submissions</h1>
        <p className="page-subtitle">Review and grade student assignment submissions</p>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <Search size={18} />
          <input placeholder="Search submissions..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="filter-select" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All Status</option>
          <option value="submitted">Pending Review</option>
          <option value="graded">Graded</option>
        </select>
      </div>

      <div className="card">
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Assignment</th>
                <th>File</th>
                <th>Submitted</th>
                <th>Status</th>
                <th>Grade</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => (
                <tr key={s.id}>
                  <td>{s.studentName}</td>
                  <td>{getAssignmentTitle(s.assignmentId)}</td>
                  <td>{s.fileName}</td>
                  <td>{new Date(s.submittedAt).toLocaleDateString()}</td>
                  <td>
                    <span className={`badge ${s.status === 'graded' ? 'badge-success' : 'badge-warning'}`}>
                      {s.status}
                    </span>
                  </td>
                  <td>{s.grade !== null ? `${s.grade}` : '—'}</td>
                  <td>
                    <button className="btn btn-primary btn-sm" onClick={() => openGrade(s)}>
                      <Star size={14} /> {s.status === 'graded' ? 'Edit' : 'Grade'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <div className="empty-state">No submissions found</div>}
        </div>
      </div>

      <Modal
        isOpen={!!gradeModal}
        onClose={() => setGradeModal(null)}
        title="Grade Submission"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setGradeModal(null)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleGrade}>Save Grade</button>
          </>
        }
      >
        {gradeModal && (
          <>
            <p style={{ marginBottom: '1rem' }}>
              <strong>{gradeModal.studentName}</strong> — {gradeModal.fileName}
            </p>
            <div className="form-group">
              <label className="form-label">Grade (out of {assignments.find((a) => a.id === gradeModal.assignmentId)?.maxMarks || 100})</label>
              <input type="number" className="form-input" value={grade} onChange={(e) => setGrade(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Feedback</label>
              <textarea className="form-textarea" value={feedback} onChange={(e) => setFeedback(e.target.value)} placeholder="Provide feedback to the student..." />
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}
