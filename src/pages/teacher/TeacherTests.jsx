import { useEffect, useState } from 'react';
import { Plus, Search, Copy, Clock, Hash, Upload } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import Modal from '../../components/Modal';
import FileUpload from '../../components/FileUpload';

const emptyForm = {
  title: '', description: '', subject: '', duration: 45, status: 'active',
};

export default function TeacherTests() {
  const { tests, loadTests, mockApi } = useApp();
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [uploadModal, setUploadModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [createdTest, setCreatedTest] = useState(null);
  const [copiedPin, setCopiedPin] = useState(null);

  useEffect(() => {
    loadTests().finally(() => setLoading(false));
  }, [loadTests]);

  const filtered = tests.filter((t) =>
    t.title.toLowerCase().includes(search.toLowerCase()) ||
    t.pin.includes(search) ||
    t.subject.toLowerCase().includes(search.toLowerCase())
  );

  const handleCreate = async () => {
    const newTest = await mockApi.createTest({ ...form, createdBy: 'u1' });
    await loadTests();
    setCreatedTest(newTest);
    setModalOpen(false);
    setForm(emptyForm);
  };

  const copyPin = (pin) => {
    navigator.clipboard.writeText(pin);
    setCopiedPin(pin);
    setTimeout(() => setCopiedPin(null), 2000);
  };

  const handleUpload = async (file) => {
    const result = await mockApi.uploadMcqFile(file);
    return result;
  };

  if (loading) return <div className="loading-page"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">Tests & Quizzes</h1>
          <p className="page-subtitle">Create Kahoot-style MCQ tests with PIN access for students</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button className="btn btn-secondary" onClick={() => setUploadModal(true)}>
            <Upload size={18} /> Upload MCQ File
          </button>
          <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
            <Plus size={18} /> Create Test
          </button>
        </div>
      </div>

      {createdTest && (
        <div className="card" style={{ marginBottom: '1.5rem', border: '2px solid var(--success)', background: '#ecfdf5' }}>
          <div className="card-body" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <strong style={{ color: 'var(--success)' }}>Test Created Successfully!</strong>
              <p style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>
                Share this PIN with students: <strong style={{ fontSize: '1.5rem', letterSpacing: '0.2em' }}>{createdTest.pin}</strong>
              </p>
            </div>
            <button className="btn btn-success btn-sm" onClick={() => copyPin(createdTest.pin)}>
              <Copy size={16} /> Copy PIN
            </button>
          </div>
        </div>
      )}

      <div className="toolbar">
        <div className="search-box">
          <Search size={18} />
          <input placeholder="Search by title, subject, or PIN..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="grid-2">
        {filtered.map((t) => (
          <div className="card" key={t.id}>
            <div className="card-body">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                <span className={`badge ${t.status === 'active' ? 'badge-success' : t.status === 'scheduled' ? 'badge-info' : 'badge-neutral'}`}>
                  {t.status}
                </span>
                <button className="btn btn-secondary btn-sm" onClick={() => copyPin(t.pin)}>
                  <Copy size={14} /> {copiedPin === t.pin ? 'Copied!' : t.pin}
                </button>
              </div>
              <h3 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '0.5rem' }}>{t.title}</h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>{t.description}</p>
              <div style={{ display: 'flex', gap: '1.25rem', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <Hash size={14} /> PIN: {t.pin}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <Clock size={14} /> {t.duration} min
                </span>
                <span>{t.totalQuestions} questions</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="card"><div className="empty-state">No tests found. Create one to get started!</div></div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create New Test"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleCreate}>Create & Generate PIN</button>
          </>
        }
      >
        <div className="form-group">
          <label className="form-label">Test Title</label>
          <input className="form-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Midterm Quiz" />
        </div>
        <div className="form-group">
          <label className="form-label">Description</label>
          <textarea className="form-textarea" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </div>
        <div className="form-group">
          <label className="form-label">Subject</label>
          <input className="form-input" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
        </div>
        <div className="form-group">
          <label className="form-label">Duration (minutes)</label>
          <input type="number" className="form-input" value={form.duration} onChange={(e) => setForm({ ...form, duration: +e.target.value })} min={5} max={180} />
        </div>
        <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', background: 'var(--bg)', padding: '0.75rem', borderRadius: 'var(--radius-sm)' }}>
          A unique 6-digit PIN will be generated automatically. The test will include 50 MCQ questions from the uploaded question bank.
        </p>
      </Modal>

      <Modal
        isOpen={uploadModal}
        onClose={() => setUploadModal(false)}
        title="Upload MCQ Question File"
        footer={<button className="btn btn-secondary" onClick={() => setUploadModal(false)}>Close</button>}
      >
        <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
          Upload a JSON or CSV file containing MCQ questions. For demo purposes, any file will load 50 pre-loaded questions.
        </p>
        <FileUpload onUpload={handleUpload} label="Upload MCQ File (JSON/CSV)" accept=".json,.csv,.txt" />
      </Modal>
    </div>
  );
}
