import { useEffect, useState } from 'react';
import { Search, Calendar, Upload, CheckCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import Modal from '../../components/Modal';
import FileUpload from '../../components/FileUpload';

export default function StudentAssignments() {
  const { user, loadAssignments, loadSubmissions, mockApi } = useApp();
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [submitModal, setSubmitModal] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    Promise.all([
      loadAssignments().then(setAssignments),
      loadSubmissions().then(setSubmissions),
    ]).finally(() => setLoading(false));
  }, [loadAssignments, loadSubmissions]);

  const mySubmissions = submissions.filter((s) => s.studentId === user.id);

  const getSubmission = (assignmentId) => mySubmissions.find((s) => s.assignmentId === assignmentId);

  const filtered = assignments.filter((a) => {
    const matchSearch = a.title.toLowerCase().includes(search.toLowerCase()) ||
      a.subject.toLowerCase().includes(search.toLowerCase());
    const submitted = getSubmission(a.id);
    const matchFilter = filter === 'all' ||
      (filter === 'pending' && !submitted) ||
      (filter === 'submitted' && submitted);
    return matchSearch && matchFilter && a.status === 'active';
  });

  const handleSubmit = async (file) => {
    await mockApi.submitAssignment({
      assignmentId: submitModal.id,
      studentId: user.id,
      studentName: user.name,
      fileName: file.name,
    });
    const updated = await loadSubmissions();
    setSubmissions(updated);
    setSubmitted(true);
  };

  const closeModal = () => {
    setSubmitModal(null);
    setSubmitted(false);
  };

  if (loading) return <div className="loading-page"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">My Assignments</h1>
        <p className="page-subtitle">View and submit your assignments</p>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <Search size={18} />
          <input placeholder="Search assignments..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="filter-select" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All</option>
          <option value="pending">Not Submitted</option>
          <option value="submitted">Submitted</option>
        </select>
      </div>

      <div className="grid-2">
        {filtered.map((a) => {
          const submission = getSubmission(a.id);
          return (
            <div className="card" key={a.id}>
              <div className="card-body">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                  <span className="badge badge-info">{a.subject}</span>
                  {submission ? (
                    <span className={`badge ${submission.status === 'graded' ? 'badge-success' : 'badge-warning'}`}>
                      {submission.status === 'graded' ? `Graded: ${submission.grade}` : 'Submitted'}
                    </span>
                  ) : (
                    <span className="badge badge-neutral">Pending</span>
                  )}
                </div>
                <h3 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '0.5rem' }}>{a.title}</h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>{a.description}</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Calendar size={14} /> Due: {a.dueDate}
                  </span>
                  {!submission ? (
                    <button className="btn btn-primary btn-sm" onClick={() => setSubmitModal(a)}>
                      <Upload size={14} /> Submit
                    </button>
                  ) : (
                    <span style={{ fontSize: '0.8125rem', color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <CheckCircle size={14} /> {submission.fileName}
                    </span>
                  )}
                </div>
                {submission?.feedback && (
                  <div style={{ marginTop: '0.75rem', padding: '0.75rem', background: 'var(--bg)', borderRadius: 'var(--radius-sm)', fontSize: '0.8125rem' }}>
                    <strong>Feedback:</strong> {submission.feedback}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="card"><div className="empty-state">No assignments found</div></div>
      )}

      <Modal
        isOpen={!!submitModal}
        onClose={closeModal}
        title={submitted ? 'Submission Successful!' : `Submit: ${submitModal?.title}`}
        footer={submitted ? (
          <button className="btn btn-primary" onClick={closeModal}>Done</button>
        ) : null}
      >
        {submitted ? (
          <div style={{ textAlign: 'center', padding: '1rem' }}>
            <CheckCircle size={48} color="var(--success)" style={{ marginBottom: '1rem' }} />
            <p>Your assignment has been submitted successfully!</p>
          </div>
        ) : (
          <>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
              Upload your completed assignment file (PDF, DOCX, or any format).
            </p>
            <FileUpload onUpload={handleSubmit} label="Upload Assignment" accept=".pdf,.doc,.docx,.txt,.zip" />
          </>
        )}
      </Modal>
    </div>
  );
}
