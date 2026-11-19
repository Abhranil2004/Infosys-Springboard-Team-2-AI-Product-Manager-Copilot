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
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1400px', margin: '0 auto' }}>
      
      {/* ── 1. TOP NEO-BRUTALIST COCKPIT BANNER ── */}
      <div style={{
        background: 'var(--bg-card, #ffffff)',
        border: '2.5px solid var(--border-color, #121212)',
        borderRadius: '14px',
        padding: '24px 28px',
        boxShadow: '4px 4px 0px var(--border-color, #121212)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '20px'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px', flexWrap: 'wrap' }}>
            <span className="retro-sticker-orange" style={{ transform: 'rotate(-1deg)' }}>
              RAW CUSTOMER INGESTION
            </span>
            <span className="retro-sticker-yellow" style={{ transform: 'rotate(1deg)' }}>
              MULTI-CHANNEL VALIDATOR
            </span>
          </div>

          <h1 className="font-bebas" style={{
            fontSize: 'clamp(2.2rem, 3.8vw, 3.2rem)',
            letterSpacing: '0.04em',
            color: 'var(--text-main, #121212)',
            margin: '4px 0 0',
            lineHeight: 1
          }}>
            INGEST CUSTOMER FEEDBACK TICKETS
          </h1>

          <p style={{ fontSize: '0.94rem', color: 'var(--text-secondary, #475569)', margin: '6px 0 0', maxWidth: '740px', lineHeight: 1.5 }}>
            Upload bulk multi-channel CSV datasets or submit single customer tickets with instant data cleaning, schema validation, and sentiment extraction.
          </p>
        </div>

        {/* Mode Toggle Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button 
            type="button"
            onClick={() => setActiveTab('upload')}
            className="retro-btn-brutalist"
            style={{
              padding: '9px 18px',
              fontSize: '1rem',
              backgroundColor: activeTab === 'upload' ? '#B8F065' : 'var(--bg-card, #ffffff)',
              color: activeTab === 'upload' ? '#090d16' : 'var(--text-main, #121212)',
              fontWeight: 800
            }}
          >
            UPLOAD CSV BATCH
          </button>

          <button 
            type="button"
            onClick={() => setActiveTab('manual')}
            className="retro-btn-brutalist"
            style={{
              padding: '9px 18px',
              fontSize: '1rem',
              backgroundColor: activeTab === 'manual' ? '#B8F065' : 'var(--bg-card, #ffffff)',
              color: activeTab === 'manual' ? '#090d16' : 'var(--text-main, #121212)',
              fontWeight: 800
            }}
          >
            + ADD MANUALLY
          </button>
        </div>
      </div>

      {toastMessage && (
        <div style={{ 
          background: 'rgba(16, 185, 129, 0.15)', 
          border: '2px solid #10b981', 
          color: '#10b981', 
          padding: '12px 18px', 
          borderRadius: '8px', 
          fontSize: '0.9rem', 
          fontWeight: 700,
          display: 'flex', 
          alignItems: 'center', 
          gap: '10px',
          boxShadow: '3px 3px 0px #10b981'
        }}>
          <CheckCircle2 size={18} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ── 2. TAB CONTENT: UPLOAD CSV ── */}
      {activeTab === 'upload' ? (
        <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '24px' }}>
          
          {/* Dropzone Card */}
          <div className="ref-card" style={{ padding: '32px', background: 'var(--bg-card, #ffffff)' }}>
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
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              style={{
                border: isDragOver ? '3px dashed #B8F065' : '2.5px dashed var(--border-color, #121212)',
                borderRadius: '12px',
                padding: '42px 24px',
                textAlign: 'center',
                background: isDragOver ? 'rgba(184, 240, 101, 0.1)' : 'var(--bg-surface, #f8fafc)',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              <div style={{
                width: '64px',
                height: '64px',
                borderRadius: '10px',
                background: '#2563eb',
                border: '2px solid var(--border-color, #121212)',
                boxShadow: '3px 3px 0px var(--border-color, #121212)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px'
              }}>
                <UploadCloud size={32} />
              </div>

              <div className="font-bebas" style={{ fontSize: '1.6rem', color: 'var(--text-main, #121212)', marginBottom: '4px' }}>
                DRAG & DROP CSV FEEDBACK FILE HERE
              </div>

              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary, #64748b)', margin: '0 0 14px' }}>
                or click anywhere inside the box to browse local storage
              </p>

              <span className="retro-sticker-yellow" style={{ fontSize: '0.74rem', padding: '3px 10px' }}>
                SUPPORTED: CSV FORMAT (UP TO 10MB)
              </span>

              <div style={{ marginTop: '24px' }}>
                <button 
                  type="button"
                  onClick={handleDownloadSampleCSV}
                  className="retro-btn-brutalist"
                  style={{
                    padding: '8px 18px',
                    fontSize: '0.95rem',
                    backgroundColor: 'var(--bg-card, #ffffff)',
                    color: 'var(--text-main, #121212)'
                  }}
                >
                  <Download size={14} />
                  <span>DOWNLOAD SAMPLE CSV TEMPLATE</span>
                </button>
              </div>
            </div>
          </div>

          {/* CSV Requirements Card */}
          <div className="ref-card" style={{ padding: '30px', background: 'var(--bg-card, #ffffff)', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <span className="retro-sticker-orange" style={{ transform: 'rotate(-1deg)', marginBottom: '8px', alignSelf: 'flex-start' }}>
              SCHEMA SPECIFICATION
            </span>

            <h3 className="font-bebas" style={{ fontSize: '1.7rem', letterSpacing: '0.04em', color: 'var(--text-main, #121212)', margin: '4px 0 16px' }}>
              CSV FORMAT REQUIREMENTS
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                <div style={{
                  width: '24px',
                  height: '24px',
                  borderRadius: '4px',
                  background: '#10b981',
                  border: '1.5px solid var(--border-color, #121212)',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  marginTop: '1px'
                }}>
                  <Check size={14} />
                </div>
                <div>
                  <div style={{ fontSize: '0.88rem', fontWeight: 800, color: 'var(--text-main, #121212)' }}>Feedback text is mandatory</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary, #64748b)' }}>Columns named <code>feedback_text</code>, <code>comment</code>, or <code>text</code> are auto-mapped.</div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                <div style={{
                  width: '24px',
                  height: '24px',
                  borderRadius: '4px',
                  background: '#10b981',
                  border: '1.5px solid var(--border-color, #121212)',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  marginTop: '1px'
                }}>
                  <Check size={14} />
                </div>
                <div>
                  <div style={{ fontSize: '0.88rem', fontWeight: 800, color: 'var(--text-main, #121212)' }}>Recommended metadata columns</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary, #64748b)' }}><code>source</code>, <code>customer_tier</code>, <code>product</code>, <code>rating</code> (1-5), and <code>id</code>.</div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                <div style={{
                  width: '24px',
                  height: '24px',
                  borderRadius: '4px',
                  background: '#10b981',
                  border: '1.5px solid var(--border-color, #121212)',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  marginTop: '1px'
                }}>
                  <Check size={14} />
                </div>
                <div>
                  <div style={{ fontSize: '0.88rem', fontWeight: 800, color: 'var(--text-main, #121212)' }}>Multi-channel sources</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary, #64748b)' }}>Zendesk, G2 Crowd, Slack, Teams, User Portal, Email, and Manual.</div>
                </div>
              </div>
            </div>
          </div>

        </div>
      ) : (
        /* ── 2B. TAB CONTENT: ADD MANUALLY ── */
        <div className="ref-card" style={{ padding: '32px', maxWidth: '840px', margin: '0 auto', width: '100%', background: 'var(--bg-card, #ffffff)' }}>
          <form onSubmit={handleManualSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div>
              <span className="retro-sticker-orange" style={{ transform: 'rotate(-1deg)' }}>
                SINGLE TICKET INGESTION
              </span>
              <h3 className="font-bebas" style={{ fontSize: '1.8rem', letterSpacing: '0.04em', color: 'var(--text-main, #121212)', margin: '4px 0 0' }}>
                ADD SINGLE CUSTOMER FEEDBACK
              </h3>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 800, color: 'var(--text-main, #121212)', marginBottom: '6px' }}>
                Customer Feedback Text *
              </label>
              <textarea 
                rows={4}
                required
                value={manualText}
                onChange={e => setManualText(e.target.value)}
                placeholder="Paste customer review, support ticket description, or user quote..."
                style={{ 
                  width: '100%', 
                  padding: '12px 14px', 
                  borderRadius: '6px', 
                  border: '2px solid var(--border-color, #121212)', 
                  boxShadow: '2px 2px 0px var(--border-color, #121212)',
                  fontSize: '0.9rem', 
                  background: 'var(--bg-surface, #f8fafc)',
                  color: 'var(--text-main, #121212)',
                  outline: 'none',
                  fontFamily: 'inherit',
                  lineHeight: 1.5
                }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 800, color: 'var(--text-main, #121212)', marginBottom: '6px' }}>
                  Source Channel
                </label>
                <select 
                  value={manualSource}
                  onChange={e => setManualSource(e.target.value as any)}
                  style={{ 
                    width: '100%', 
                    padding: '10px 12px', 
                    borderRadius: '6px', 
                    border: '2px solid var(--border-color, #121212)', 
                    boxShadow: '2px 2px 0px var(--border-color, #121212)',
                    fontSize: '0.86rem', 
                    background: 'var(--bg-surface, #f8fafc)',
                    color: 'var(--text-main, #121212)',
                    cursor: 'pointer'
                  }}
                >
                  <option value="Support Ticket">Support Ticket</option>
                  <option value="Feature Request">Feature Request</option>
                  <option value="Review">G2 & Review</option>
                  <option value="User Portal">User Portal</option>
                  <option value="Slack">Slack & Teams</option>
                  <option value="General">General</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 800, color: 'var(--text-main, #121212)', marginBottom: '6px' }}>
                  Product / Module
                </label>
                <select 
                  value={manualProduct}
                  onChange={e => setManualProduct(e.target.value)}
                  style={{ 
                    width: '100%', 
                    padding: '10px 12px', 
                    borderRadius: '6px', 
                    border: '2px solid var(--border-color, #121212)', 
                    boxShadow: '2px 2px 0px var(--border-color, #121212)',
                    fontSize: '0.86rem', 
                    background: 'var(--bg-surface, #f8fafc)',
                    color: 'var(--text-main, #121212)',
                    cursor: 'pointer'
                  }}
                >
                  <option value="Web App">Web Application</option>
                  <option value="PRD Generator">PRD Generator</option>
                  <option value="CSV Ingestion Engine">CSV Ingestion Engine</option>
                  <option value="Roadmap Kanban">Roadmap Kanban</option>
                  <option value="Copilot Chat">AI Copilot Chat</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 800, color: 'var(--text-main, #121212)', marginBottom: '6px' }}>
                  Rating (1 to 5)
                </label>
                <input 
                  type="number" 
                  min={1} 
                  max={5} 
                  value={manualRating}
                  onChange={e => setManualRating(Number(e.target.value))}
                  style={{ 
                    width: '100%', 
                    padding: '10px 12px', 
                    borderRadius: '6px', 
                    border: '2px solid var(--border-color, #121212)', 
                    boxShadow: '2px 2px 0px var(--border-color, #121212)',
                    fontSize: '0.86rem', 
                    background: 'var(--bg-surface, #f8fafc)',
                    color: 'var(--text-main, #121212)'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 800, color: 'var(--text-main, #121212)', marginBottom: '6px' }}>
                  Customer Name / Account Tier
                </label>
                <input 
                  type="text" 
                  placeholder="e.g. Enterprise Client (High Reach)"
                  value={manualCustomer}
                  onChange={e => setManualCustomer(e.target.value)}
                  style={{ 
                    width: '100%', 
                    padding: '10px 12px', 
                    borderRadius: '6px', 
                    border: '2px solid var(--border-color, #121212)', 
                    boxShadow: '2px 2px 0px var(--border-color, #121212)',
                    fontSize: '0.86rem', 
                    background: 'var(--bg-surface, #f8fafc)',
                    color: 'var(--text-main, #121212)'
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
              <button 
                type="submit" 
                className="retro-btn-brutalist"
                style={{
                  padding: '10px 24px',
                  fontSize: '1.1rem',
                  backgroundColor: '#B8F065',
                  color: '#090d16',
                  fontWeight: 900
                }}
              >
                <Plus size={16} />
                <span>SUBMIT & CLEAN FEEDBACK &gt;</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ── 3. BOTTOM SECTION: IMPORT HISTORY (NEO-BRUTALIST TABLE) ── */}
      <div className="ref-card" style={{ padding: '26px', background: 'var(--bg-card, #ffffff)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
          <div>
            <span className="retro-sticker-orange" style={{ transform: 'rotate(-1deg)' }}>
              BATCH AUDIT TRAIL
            </span>
            <h3 className="font-bebas" style={{ fontSize: '1.75rem', letterSpacing: '0.04em', color: 'var(--text-main, #121212)', margin: '4px 0 0' }}>
              INGESTION BATCH HISTORY
            </h3>
          </div>
        </div>

        <div style={{
          overflowX: 'auto',
          border: '2.5px solid var(--border-color, #121212)',
          borderRadius: '10px',
          boxShadow: '4px 4px 0px var(--border-color, #121212)',
          background: 'var(--bg-card, #ffffff)'
        }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: '#0b0f19', color: '#ffffff' }}>
                <th className="font-bebas" style={{ padding: '14px 18px', fontSize: '1.1rem', letterSpacing: '0.05em' }}>FILE NAME</th>
                <th className="font-bebas" style={{ padding: '14px 18px', fontSize: '1.1rem', letterSpacing: '0.05em', width: '140px' }}>TOTAL RECORDS</th>
                <th className="font-bebas" style={{ padding: '14px 18px', fontSize: '1.1rem', letterSpacing: '0.05em', width: '130px' }}>PROCESSED</th>
                <th className="font-bebas" style={{ padding: '14px 18px', fontSize: '1.1rem', letterSpacing: '0.05em', width: '110px' }}>FAILED</th>
                <th className="font-bebas" style={{ padding: '14px 18px', fontSize: '1.1rem', letterSpacing: '0.05em', width: '190px' }}>IMPORTED AT</th>
                <th className="font-bebas" style={{ padding: '14px 18px', fontSize: '1.1rem', letterSpacing: '0.05em', width: '130px' }}>STATUS</th>
                <th className="font-bebas" style={{ padding: '14px 18px', fontSize: '1.1rem', letterSpacing: '0.05em', width: '110px', textAlign: 'center' }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {importHistory.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '36px', color: 'var(--text-muted, #94a3b8)' }}>
                    No CSV batches imported in this session.
                  </td>
                </tr>
              ) : (
                importHistory.map((hist, idx) => (
                  <tr 
                    key={hist.id}
                    style={{
                      borderBottom: '1.5px solid var(--border-color, #121212)',
                      background: idx % 2 === 0 ? 'var(--bg-card, #ffffff)' : 'var(--bg-surface, #f8fafc)',
                      transition: 'background 0.15s ease'
                    }}
                  >
                    <td style={{ padding: '14px 18px', fontWeight: 700, color: 'var(--text-main, #121212)' }}>
                      <div 
                        onClick={() => onStartValidation(hist.fileName, DEFAULT_PREVIEW_ROWS, hist.processed, hist.failed, Math.max(0, hist.totalRecords - hist.processed - hist.failed))}
                        style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', color: '#2563eb' }}
                        title="Click to Preview & Validate"
                      >
                        <FileText size={16} />
                        <span>{hist.fileName}</span>
                      </div>
                    </td>

                    <td style={{ padding: '14px 18px', color: 'var(--text-main, #121212)', fontWeight: 700, fontFamily: 'monospace' }}>
                      {hist.totalRecords}
                    </td>

                    <td style={{ padding: '14px 18px', color: '#10b981', fontWeight: 800, fontFamily: 'monospace' }}>
                      {hist.processed}
                    </td>

                    <td style={{ padding: '14px 18px', color: hist.failed > 0 ? '#ef4444' : 'var(--text-muted, #94a3b8)', fontWeight: 700, fontFamily: 'monospace' }}>
                      {hist.failed}
                    </td>

                    <td style={{ padding: '14px 18px', color: 'var(--text-muted, #64748b)', fontSize: '0.84rem' }}>
                      {hist.importedAt}
                    </td>

                    <td style={{ padding: '14px 18px' }}>
                      <span style={{
                        fontSize: '0.74rem',
                        fontWeight: 800,
                        padding: '3px 8px',
                        borderRadius: '4px',
                        border: '1.5px solid var(--border-color, #121212)',
                        background: 'rgba(16, 185, 129, 0.15)',
                        color: '#10b981'
                      }}>
                        {hist.status.toUpperCase()}
                      </span>
                    </td>

                    <td style={{ padding: '14px 18px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                        <button 
                          style={{
                            padding: '4px 8px',
                            background: 'var(--bg-surface, #f8fafc)',
                            border: '1.5px solid var(--border-color, #121212)',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '1.5px 1.5px 0px var(--border-color, #121212)'
                          }}
                          title="Preview & Validate Records"
                          onClick={() => onStartValidation(hist.fileName, DEFAULT_PREVIEW_ROWS, hist.processed, hist.failed, Math.max(0, hist.totalRecords - hist.processed - hist.failed))}
                        >
                          <Eye size={15} color="var(--text-main, #121212)" />
                        </button>
                        <button 
                          style={{
                            padding: '4px 8px',
                            background: 'var(--bg-surface, #f8fafc)',
                            border: '1.5px solid var(--border-color, #121212)',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '1.5px 1.5px 0px var(--border-color, #121212)'
                          }}
                          title="Download Ingested Batch"
                          onClick={handleDownloadSampleCSV}
                        >
                          <Download size={15} color="var(--text-main, #121212)" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
