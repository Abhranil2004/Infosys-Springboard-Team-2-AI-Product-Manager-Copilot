import React, { useState, useRef } from 'react';
import { 
  Upload, 
  Search, 
  FileSpreadsheet, 
  CheckCircle2, 
  Star, 
  Sparkles,
  X
} from 'lucide-react';
import { FeedbackItem } from '../types';
import { api } from '../services/api';
import { INITIAL_FEEDBACK } from '../utils/mockData';

interface FeedbackPageProps {
  feedbacks: FeedbackItem[];
  setFeedbacks: React.Dispatch<React.SetStateAction<FeedbackItem[]>>;
  onOpenCopilotWithPrompt: (prompt: string) => void;
  selectedFeedbackForModal: FeedbackItem | null;
  setSelectedFeedbackForModal: (item: FeedbackItem | null) => void;
}

export const FeedbackPage: React.FC<FeedbackPageProps> = ({
  feedbacks,
  setFeedbacks,
  onOpenCopilotWithPrompt,
  selectedFeedbackForModal,
  setSelectedFeedbackForModal
}) => {
  const [search, setSearch] = useState('');
  const [tierFilter, setTierFilter] = useState<string>('All');
  const [sentimentFilter, setSentimentFilter] = useState<string>('All');
  const [sourceFilter, setSourceFilter] = useState<string>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [uploadSuccessToast, setUploadSuccessToast] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // File Upload Handlers
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const parsed = api.parseCSV(content);

      if (parsed.length > 0) {
        // Merge without duplicates by feedback_id
        const existingIds = new Set(feedbacks.map(f => f.feedback_id));
        const newItems = parsed.filter(item => !existingIds.has(item.feedback_id));
        const updated = [...newItems, ...feedbacks];

        setFeedbacks(updated);
        api.saveFeedback(updated);
        setUploadSuccessToast(`Successfully ingested ${parsed.length} customer feedback records!`);
      } else {
        alert('Could not parse valid feedback rows from this CSV file. Please check headers.');
      }
      setTimeout(() => setUploadSuccessToast(null), 4000);
    };
    reader.readAsText(file);
  };

  const handleLoadSampleData = () => {
    setFeedbacks(INITIAL_FEEDBACK);
    api.saveFeedback(INITIAL_FEEDBACK);
    setUploadSuccessToast(`Loaded default dataset of 12 enterprise customer records.`);
    setTimeout(() => setUploadSuccessToast(null), 3000);
  };

  // Filter logic
  const filteredFeedbacks = feedbacks.filter(item => {
    const matchesSearch = 
      item.customer_name.toLowerCase().includes(search.toLowerCase()) ||
      item.feedback_text.toLowerCase().includes(search.toLowerCase()) ||
      item.feedback_id.toLowerCase().includes(search.toLowerCase());

    const matchesTier = tierFilter === 'All' || item.customer_tier === tierFilter;
    const matchesSentiment = sentimentFilter === 'All' || item.sentiment === sentimentFilter;
    const matchesSource = sourceFilter === 'All' || item.source === sourceFilter;
    const matchesCategory = categoryFilter === 'All' || item.category === categoryFilter;

    return matchesSearch && matchesTier && matchesSentiment && matchesSource && matchesCategory;
  });

  const categories = Array.from(new Set(feedbacks.map(f => f.category)));

  return (
    <div className="page-wrapper">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Customer Feedback & Ticket Ingestion</h1>
          <p className="page-subtitle">
            Ingest unstructured feedback from CSV, Zendesk, Intercom, and survey sources. Normalized and ready for AI theme clustering.
          </p>
        </div>
        <div className="page-actions">
          <button 
            className="btn btn-secondary"
            onClick={handleLoadSampleData}
            title="Reset to default benchmark dataset"
          >
            <span>Load Sample Dataset</span>
          </button>
          <button 
            className="btn btn-primary"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={15} />
            <span>Upload CSV</span>
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileUpload} 
            accept=".csv,.txt" 
            style={{ display: 'none' }} 
          />
        </div>
      </div>

      {/* Success Notification Toast */}
      {uploadSuccessToast && (
        <div style={{
          background: 'rgba(16, 185, 129, 0.12)',
          border: '1px solid rgba(16, 185, 129, 0.3)',
          borderRadius: 'var(--radius-md)',
          padding: '12px 16px',
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          color: '#10b981'
        }}>
          <CheckCircle2 size={18} />
          <span style={{ fontSize: '0.88rem', fontWeight: 500 }}>{uploadSuccessToast}</span>
        </div>
      )}

      {/* Ingestion Drop Zone Banner */}
      <div 
        style={{
          border: '2px dashed var(--border-medium)',
          borderRadius: 'var(--radius-lg)',
          padding: '24px',
          textAlign: 'center',
          background: 'rgba(255, 255, 255, 0.01)',
          marginBottom: '24px',
          cursor: 'pointer',
          transition: 'all 0.2s ease'
        }}
        onClick={() => fileInputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            const file = e.dataTransfer.files[0];
            const reader = new FileReader();
            reader.onload = (event) => {
              const content = event.target?.result as string;
              const parsed = api.parseCSV(content);
              if (parsed.length > 0) {
                const updated = [...parsed, ...feedbacks];
                setFeedbacks(updated);
                api.saveFeedback(updated);
                setUploadSuccessToast(`Ingested ${parsed.length} rows from drag-and-drop!`);
                setTimeout(() => setUploadSuccessToast(null), 3000);
              }
            };
            reader.readAsText(file);
          }
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: '42px', height: '42px', borderRadius: '50%', background: 'rgba(99, 102, 241, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#818cf8' }}>
            <FileSpreadsheet size={22} />
          </div>
          <div style={{ fontWeight: 600, fontSize: '0.96rem' }}>
            Drag and drop customer feedback CSV here, or <span style={{ color: 'var(--accent-light)', textDecoration: 'underline' }}>browse file</span>
          </div>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Supports standard headers: <code>customer_name, customer_tier, source, rating, category, sentiment, feedback_text</code>
          </p>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="card" style={{ padding: '16px 20px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
          {/* Search Box */}
          <div className="input-search-wrapper" style={{ flex: '1', minWidth: '240px' }}>
            <Search size={15} className="input-search-icon" />
            <input
              type="text"
              className="input-text"
              placeholder="Filter by customer, ticket ID, or keyword..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          {/* Tier Dropdown */}
          <select 
            className="select-dropdown"
            value={tierFilter}
            onChange={e => setTierFilter(e.target.value)}
          >
            <option value="All">All Customer Tiers</option>
            <option value="Enterprise">Enterprise</option>
            <option value="Pro">Pro</option>
            <option value="Starter">Starter</option>
            <option value="Free">Free</option>
          </select>

          {/* Sentiment Dropdown */}
          <select 
            className="select-dropdown"
            value={sentimentFilter}
            onChange={e => setSentimentFilter(e.target.value)}
          >
            <option value="All">All Sentiments</option>
            <option value="Positive">Positive</option>
            <option value="Neutral">Neutral</option>
            <option value="Negative">Negative</option>
          </select>

          {/* Source Dropdown */}
          <select 
            className="select-dropdown"
            value={sourceFilter}
            onChange={e => setSourceFilter(e.target.value)}
          >
            <option value="All">All Sources</option>
            <option value="Zendesk">Zendesk</option>
            <option value="Intercom">Intercom</option>
            <option value="G2">G2 Crowd</option>
            <option value="Slack Community">Slack Community</option>
            <option value="App Store">App Store</option>
          </select>

          {/* Category Dropdown */}
          <select 
            className="select-dropdown"
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
          >
            <option value="All">All Categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          {(search || tierFilter !== 'All' || sentimentFilter !== 'All' || sourceFilter !== 'All' || categoryFilter !== 'All') && (
            <button 
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setSearch('');
                setTierFilter('All');
                setSentimentFilter('All');
                setSourceFilter('All');
                setCategoryFilter('All');
              }}
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Feedback Records Table */}
      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Customer</th>
              <th>Tier</th>
              <th>Channel</th>
              <th>Rating</th>
              <th>Category</th>
              <th>Sentiment</th>
              <th>Feedback Snippet</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredFeedbacks.length === 0 ? (
              <tr>
                <td colSpan={9} style={{ textAlign: 'center', padding: '36px', color: 'var(--text-muted)' }}>
                  No feedback items found matching active filters.
                </td>
              </tr>
            ) : (
              filteredFeedbacks.map(item => (
                <tr key={item.feedback_id}>
                  <td><span className="mono-id">{item.feedback_id}</span></td>
                  <td>
                    <span style={{ fontWeight: 600 }}>{item.customer_name}</span>
                  </td>
                  <td>
                    <span className={`pill pill-${item.customer_tier.toLowerCase()}`}>
                      {item.customer_tier}
                    </span>
                  </td>
                  <td>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
                      {item.source}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '2px', color: '#f59e0b' }}>
                      <Star size={13} fill="#f59e0b" />
                      <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-main)', marginLeft: '3px' }}>
                        {item.rating}
                      </span>
                    </div>
                  </td>
                  <td>
                    <span style={{ fontSize: '0.82rem', fontWeight: 500 }}>
                      {item.category}
                    </span>
                  </td>
                  <td>
                    <span className={`pill pill-${item.sentiment.toLowerCase()}`}>
                      {item.sentiment}
                    </span>
                  </td>
                  <td style={{ maxWidth: '360px' }}>
                    <span style={{ 
                      fontSize: '0.82rem', 
                      color: 'var(--text-secondary)',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden'
                    }}>
                      "{item.feedback_text}"
                    </span>
                  </td>
                  <td>
                    <button 
                      className="btn btn-secondary btn-sm"
                      onClick={() => setSelectedFeedbackForModal(item)}
                    >
                      Inspect
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Ticket Inspector Modal */}
      {selectedFeedbackForModal && (
        <div className="modal-backdrop" onClick={() => setSelectedFeedbackForModal(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '560px' }}>
            <div style={{ padding: '20px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span className="mono-id" style={{ fontSize: '1rem', fontWeight: 700 }}>
                  {selectedFeedbackForModal.feedback_id}
                </span>
                <span className={`pill pill-${selectedFeedbackForModal.sentiment.toLowerCase()}`}>
                  {selectedFeedbackForModal.sentiment}
                </span>
                <span className={`pill pill-${selectedFeedbackForModal.customer_tier.toLowerCase()}`}>
                  {selectedFeedbackForModal.customer_tier}
                </span>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => setSelectedFeedbackForModal(null)}>
                <X size={18} />
              </button>
            </div>

            <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 600 }}>
                  Customer Name & Channel
                </span>
                <div style={{ fontSize: '1.05rem', fontWeight: 600, marginTop: '2px' }}>
                  {selectedFeedbackForModal.customer_name} via {selectedFeedbackForModal.source}
                </div>
              </div>

              <div style={{ background: 'var(--bg-card)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
                <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 600 }}>
                  Raw Customer Voice
                </span>
                <p style={{ fontSize: '0.94rem', color: 'var(--text-main)', marginTop: '8px', lineHeight: 1.6, fontStyle: 'italic' }}>
                  "{selectedFeedbackForModal.feedback_text}"
                </p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
                <div style={{ padding: '10px', background: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)' }}>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Category</div>
                  <div style={{ fontWeight: 600, fontSize: '0.86rem' }}>{selectedFeedbackForModal.category}</div>
                </div>
                <div style={{ padding: '10px', background: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)' }}>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Rating Given</div>
                  <div style={{ fontWeight: 600, fontSize: '0.86rem' }}>{selectedFeedbackForModal.rating} / 5 Stars</div>
                </div>
                <div style={{ padding: '10px', background: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)' }}>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Timestamp</div>
                  <div style={{ fontWeight: 600, fontSize: '0.76rem' }}>{new Date(selectedFeedbackForModal.timestamp).toLocaleDateString()}</div>
                </div>
              </div>
            </div>

            <div style={{ padding: '16px 20px', borderTop: '1px solid var(--border-subtle)', background: 'var(--bg-card)', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button 
                className="btn btn-secondary btn-sm"
                onClick={() => setSelectedFeedbackForModal(null)}
              >
                Close
              </button>
              <button 
                className="btn btn-primary btn-sm"
                onClick={() => {
                  const prompt = `Synthesize ticket ${selectedFeedbackForModal.feedback_id} from ${selectedFeedbackForModal.customer_name} into a feature proposal: "${selectedFeedbackForModal.feedback_text}"`;
                  setSelectedFeedbackForModal(null);
                  onOpenCopilotWithPrompt(prompt);
                }}
              >
                <Sparkles size={14} />
                <span>Ask Copilot to Synthesize</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
