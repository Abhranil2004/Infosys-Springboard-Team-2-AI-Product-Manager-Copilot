import React, { useState, useRef } from 'react';
import { 
  UploadCloud, 
  CheckCircle2, 
  Download, 
  FileText, 
  Check, 
  Plus,
  Eye 
} from 'lucide-react';
import { 
  ImportHistoryRecord, 
  CSVRowPreview, 
  generateSampleCSVString, 
  parseAndValidateCSV,
  FeedbackRecord,
  DEFAULT_PREVIEW_ROWS
} from '../utils/copilotData';

interface ImportFeedbackPageProps {
  importHistory: ImportHistoryRecord[];
  onStartValidation: (fileName: string, rows: CSVRowPreview[], validCount: number, invalidCount: number, duplicateCount: number) => void;
  onAddManualFeedback: (feedback: FeedbackRecord) => void;
}

export const ImportFeedbackPage: React.FC<ImportFeedbackPageProps> = ({
  importHistory,
  onStartValidation,
  onAddManualFeedback
}) => {
  const [activeTab, setActiveTab] = useState<'upload' | 'manual'>('upload');
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const [manualText, setManualText] = useState<string>('');
  const [manualSource, setManualSource] = useState<FeedbackRecord['source']>('Support Ticket');
  const [manualProduct, setManualProduct] = useState<string>('Web App');
  const [manualRating, setManualRating] = useState<number>(4);
  const [manualCustomer, setManualCustomer] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // File Upload Handler
  const handleFile = (file: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      const { rows, validCount, invalidCount, duplicateCount } = parseAndValidateCSV(content);
      onStartValidation(file.name, rows, validCount, invalidCount, duplicateCount);
    };
    reader.readAsText(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  // Download Sample CSV
  const handleDownloadSampleCSV = (e: React.MouseEvent) => {
    e.stopPropagation();
    const csvContent = generateSampleCSVString();
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'sample_customer_feedback.csv');
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  // Submit Manual Feedback
  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualText.trim()) return;

    const newRecord: FeedbackRecord = {
      id: `FB-${Math.floor(1000 + Math.random() * 9000)}`,
      feedbackText: manualText.trim(),
      cleanedText: manualText.trim().replace(/^["']|["']$/g, ''),
      source: manualSource,
      category: 'General Feedback',
      status: 'Processed',
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      product: manualProduct,
      rating: manualRating,
      sentiment: manualRating >= 4 ? 'Positive' : manualRating === 3 ? 'Neutral' : 'Negative',
      customerName: manualCustomer || 'Direct Submitter'
    };

    onAddManualFeedback(newRecord);
    setManualText('');
    setManualCustomer('');
    setToastMessage('Feedback recorded and processed successfully!');
    setTimeout(() => setToastMessage(null), 3000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* ── Page Header ── */}
      <div>
        <h1 style={{ fontSize: '1.45rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>
          Import Customer Feedback
        </h1>
        <p style={{ fontSize: '0.88rem', color: '#64748b', margin: '4px 0 0' }}>
          Upload a CSV file or add feedback manually from reviews, support tickets, or feature requests.
        </p>
      </div>

      {/* ── Mode Toggle Buttons (Upload CSV / Add Manually) ── */}
      <div style={{ display: 'flex', gap: '10px' }}>
        <button 
          onClick={() => setActiveTab('upload')}
          className={activeTab === 'upload' ? 'btn-primary-blue' : 'btn-secondary-white'}
        >
          Upload CSV
        </button>
        <button 
          onClick={() => setActiveTab('manual')}
          className={activeTab === 'manual' ? 'btn-primary-blue' : 'btn-secondary-white'}
        >
          Add Manually
        </button>
      </div>

      {toastMessage && (
        <div style={{ 
          background: '#dcfce7', 
          border: '1px solid #bbf7d0', 
          color: '#15803d', 
          padding: '10px 16px', 
          borderRadius: '8px', 
          fontSize: '0.84rem', 
          display: 'flex', 
          alignItems: 'center', 
          gap: '8px' 
        }}>
          <CheckCircle2 size={16} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ── Tab Content: Upload CSV ── */}
      {activeTab === 'upload' ? (
        <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '24px' }}>
          {/* Dropzone Card */}
          <div className="ref-card" style={{ padding: '28px' }}>
            <input 
              type="file" 
              ref={fileInputRef} 
              accept=".csv" 
              style={{ display: 'none' }} 
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  handleFile(e.target.files[0]);
                }
              }}
            />
            <div 
              className={`dropzone-container ${isDragOver ? 'drag-over' : ''}`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="dropzone-icon-circle">
                <UploadCloud size={28} />
              </div>
              <div style={{ fontSize: '0.96rem', fontWeight: 600, color: '#0f172a', marginBottom: '4px' }}>
                Drag and drop your CSV file here
              </div>
              <div style={{ fontSize: '0.84rem', color: '#64748b', marginBottom: '14px' }}>
                or click to browse
              </div>
              <div style={{ fontSize: '0.76rem', color: '#94a3b8', marginBottom: '18px' }}>
                Supported format: CSV (max 10MB)
              </div>
              <button 
                type="button"
                onClick={handleDownloadSampleCSV}
                style={{ 
                  background: 'transparent', 
                  border: 'none', 
                  color: '#2563eb', 
                  fontWeight: 600, 
                  fontSize: '0.84rem', 
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <Download size={14} />
                <span>Download Sample CSV</span>
              </button>
            </div>
          </div>

          {/* CSV Format Requirements Card */}
          <div className="ref-card" style={{ padding: '28px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <div style={{ fontSize: '1rem', fontWeight: 600, color: '#0f172a', marginBottom: '18px' }}>
              CSV Format Requirements
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                <div style={{ width: '22px', height: '22px', borderRadius: '50%', background: '#dcfce7', color: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '1px' }}>
                  <Check size={14} />
                </div>
                <div style={{ fontSize: '0.84rem', color: '#334155', lineHeight: 1.45 }}>
                  At least feedback text is required
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                <div style={{ width: '22px', height: '22px', borderRadius: '50%', background: '#dcfce7', color: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '1px' }}>
                  <Check size={14} />
                </div>
                <div style={{ fontSize: '0.84rem', color: '#334155', lineHeight: 1.45 }}>
                  Recommended columns: source, date, product, rating, ticket_id
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                <div style={{ width: '22px', height: '22px', borderRadius: '50%', background: '#dcfce7', color: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '1px' }}>
                  <Check size={14} />
                </div>
                <div style={{ fontSize: '0.84rem', color: '#334155', lineHeight: 1.45 }}>
                  Supported sources: Review, Support Ticket, Feature Request, General
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* ── Tab Content: Add Manually ── */
        <div className="ref-card" style={{ padding: '28px', maxWidth: '780px' }}>
          <form onSubmit={handleManualSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div style={{ fontSize: '1rem', fontWeight: 600, color: '#0f172a' }}>
              Add Single Customer Feedback
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                Feedback Text *
              </label>
              <textarea 
                rows={4}
                required
                value={manualText}
                onChange={e => setManualText(e.target.value)}
                placeholder="Paste customer review, support ticket description, or user quote..."
                style={{ 
                  width: '100%', 
                  padding: '10px 14px', 
                  borderRadius: '8px', 
                  border: '1px solid #cbd5e1', 
                  fontSize: '0.86rem', 
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  Source Channel
                </label>
                <select 
                  value={manualSource}
                  onChange={e => setManualSource(e.target.value as any)}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.86rem', background: '#ffffff' }}
                >
                  <option value="Support Ticket">Support Ticket</option>
                  <option value="Feature Request">Feature Request</option>
                  <option value="Review">Review</option>
                  <option value="General">General</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  Product / Platform
                </label>
                <select 
                  value={manualProduct}
                  onChange={e => setManualProduct(e.target.value)}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.86rem', background: '#ffffff' }}
                >
                  <option value="Web App">Web App</option>
                  <option value="Mobile App">Mobile App</option>
                  <option value="Desktop App">Desktop App</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  Rating (1 to 5)
                </label>
                <input 
                  type="number" 
                  min={1} 
                  max={5} 
                  value={manualRating}
                  onChange={e => setManualRating(Number(e.target.value))}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.86rem', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  Customer Name / Organization
                </label>
                <input 
                  type="text" 
                  placeholder="e.g. Acme Corp or Jane Doe"
                  value={manualCustomer}
                  onChange={e => setManualCustomer(e.target.value)}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.86rem', boxSizing: 'border-box' }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
              <button type="submit" className="btn-primary-blue">
                <Plus size={16} />
                <span>Submit & Clean Feedback</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ── Bottom Section: Import History ── */}
      <div className="ref-card">
        <div className="ref-card-header">
          <span className="ref-card-title">Import History</span>
        </div>

        <div className="ref-table-container">
          <table className="ref-table">
            <thead>
              <tr>
                <th>File Name</th>
                <th style={{ width: '120px' }}>Total Records</th>
                <th style={{ width: '110px' }}>Processed</th>
                <th style={{ width: '90px' }}>Failed</th>
                <th style={{ width: '180px' }}>Imported At</th>
                <th style={{ width: '120px' }}>Status</th>
                <th style={{ width: '90px', textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {importHistory.map(hist => (
                <tr key={hist.id}>
                  <td style={{ fontWeight: 600, color: '#0f172a' }}>
                    <div 
                      onClick={() => onStartValidation(hist.fileName, DEFAULT_PREVIEW_ROWS, hist.processed, hist.failed, Math.max(0, hist.totalRecords - hist.processed - hist.failed))}
                      style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', color: '#2563eb' }}
                      title="Click to Preview & Validate"
                    >
                      <FileText size={16} color="#2563eb" />
                      <span>{hist.fileName}</span>
                    </div>
                  </td>
                  <td style={{ color: '#334155', fontWeight: 500 }}>{hist.totalRecords}</td>
                  <td style={{ color: '#16a34a', fontWeight: 600 }}>{hist.processed}</td>
                  <td style={{ color: hist.failed > 0 ? '#dc2626' : '#64748b', fontWeight: 500 }}>{hist.failed}</td>
                  <td style={{ color: '#64748b', fontSize: '0.82rem' }}>{hist.importedAt}</td>
                  <td>
                    <span className="badge-pill badge-status-completed">
                      {hist.status}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                      <button 
                        style={{ background: 'transparent', border: 'none', color: '#2563eb', cursor: 'pointer', padding: '4px' }}
                        title="Preview & Validate Records"
                        onClick={() => onStartValidation(hist.fileName, DEFAULT_PREVIEW_ROWS, hist.processed, hist.failed, Math.max(0, hist.totalRecords - hist.processed - hist.failed))}
                      >
                        <Eye size={16} />
                      </button>
                      <button 
                        style={{ background: 'transparent', border: 'none', color: '#64748b', cursor: 'pointer', padding: '4px' }}
                        title="Download Ingested Batch"
                        onClick={handleDownloadSampleCSV}
                      >
                        <Download size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
