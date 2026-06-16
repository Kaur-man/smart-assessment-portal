import { useState, useRef } from 'react';
import { Upload, FileText, CheckCircle } from 'lucide-react';

export default function FileUpload({ onUpload, accept = '.json,.csv,.txt', label = 'Upload File' }) {
  const [dragOver, setDragOver] = useState(false);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [success, setSuccess] = useState(false);
  const inputRef = useRef(null);

  const handleFile = async (selectedFile) => {
    if (!selectedFile) return;
    setFile(selectedFile);
    setUploading(true);
    setSuccess(false);
    try {
      await onUpload(selectedFile);
      setSuccess(true);
    } catch {
      setSuccess(false);
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleFile(e.dataTransfer.files[0]);
  };

  return (
    <div>
      <div
        className={`file-upload-zone ${dragOver ? 'dragover' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          hidden
          onChange={(e) => handleFile(e.target.files[0])}
        />
        {success ? (
          <>
            <CheckCircle size={40} color="var(--success)" />
            <p style={{ fontWeight: 600, color: 'var(--success)' }}>File uploaded successfully!</p>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{file?.name}</p>
          </>
        ) : (
          <>
            <Upload size={40} />
            <p style={{ fontWeight: 600 }}>{label}</p>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
              Drag & drop or click to browse
            </p>
          </>
        )}
      </div>
      {file && !success && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.75rem' }}>
          <FileText size={16} />
          <span style={{ fontSize: '0.875rem' }}>{file.name}</span>
          {uploading && <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>Processing...</span>}
        </div>
      )}
    </div>
  );
}
