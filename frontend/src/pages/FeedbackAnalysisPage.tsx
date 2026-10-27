import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  Check, 
  Download, 
  X 
} from 'lucide-react';
import { FeedbackRecord } from '../utils/copilotData';

interface FeedbackAnalysisPageProps {
  feedbacks: FeedbackRecord[];
  searchQuery?: string;
}

export const FeedbackAnalysisPage: React.FC<FeedbackAnalysisPageProps> = ({
  feedbacks,
  searchQuery: initialSearchQuery = ''
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedSource, setSelectedSource] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>(initialSearchQuery);
  const [selectedDetailItem, setSelectedDetailItem] = useState<FeedbackRecord | null>(null);

  // Filtered feedbacks
  const filteredFeedbacks = useMemo(() => {
    return feedbacks.filter(item => {
      // Category filter
      if (selectedCategory !== 'all' && item.category !== selectedCategory) {
        return false;
      }
      // Source filter
      if (selectedSource !== 'all' && item.source !== selectedSource) {
        return false;
      }
      // Status filter
      if (selectedStatus !== 'all' && item.status !== selectedStatus) {
        return false;
      }
      // Search term
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase();
        const matchText = item.feedbackText.toLowerCase().includes(query);
        const matchClean = item.cleanedText.toLowerCase().includes(query);
        const matchCat = item.category.toLowerCase().includes(query);
        const matchSrc = item.source.toLowerCase().includes(query);
        const matchId = item.id.toLowerCase().includes(query);
        return matchText || matchClean || matchCat || matchSrc || matchId;
      }
      return true;
    });
  }, [feedbacks, selectedCategory, selectedSource, selectedStatus, searchTerm]);

  // Source badge helper
  const renderSourceBadge = (source: string) => {
    switch (source) {
      case 'Support Ticket':
        return <span className="badge-pill badge-source-support">Support Ticket</span>;
      case 'Feature Request':
        return <span className="badge-pill badge-source-feature">Feature Request</span>;
      case 'Review':
        return <span className="badge-pill badge-source-review">Review</span>;
      default:
        return <span className="badge-pill badge-source-general">General</span>;
    }
  };

  // Category badge helper
  const renderCategoryBadge = (category: string) => {
    switch (category) {
      case 'Bug / Technical':
        return <span className="badge-pill badge-cat-bug">Bug / Technical</span>;
      case 'Feature Request':
        return <span className="badge-pill badge-cat-feature">Feature Request</span>;
      case 'Usability / UI':
        return <span className="badge-pill badge-cat-ui">Usability / UI</span>;
      case 'Performance':
        return <span className="badge-pill badge-cat-perf">Performance</span>;
      case 'Pricing / Billing':
        return <span className="badge-pill badge-cat-pricing">Pricing / Billing</span>;
      case 'Customer Support':
        return <span className="badge-pill badge-cat-support">Customer Support</span>;
      default:
        return <span className="badge-pill badge-cat-general">General Feedback</span>;
    }
  };

  // Reset all filters
  const handleResetFilters = () => {
    setSelectedCategory('all');
    setSelectedSource('all');
    setSelectedStatus('all');
    setSearchTerm('');
  };

  // Export filtered list as JSON
  const handleExportFiltered = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(filteredFeedbacks, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `feedback_analysis_export_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* ── Page Header ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '1.45rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>
            Feedback Analysis
          </h1>
          <p style={{ fontSize: '0.88rem', color: '#64748b', margin: '4px 0 0' }}>
            View processed feedback with cleaning, categorization and status.
          </p>
        </div>

        <button className="btn-secondary-white" onClick={handleExportFiltered}>
          <Download size={14} />
          <span>Export ({filteredFeedbacks.length})</span>
        </button>
      </div>

      {/* ── Filters & Search Row ── */}
      <div className="ref-card" style={{ padding: '14px 20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          {/* Category Dropdown */}
          <select 
            value={selectedCategory}
            onChange={e => setSelectedCategory(e.target.value)}
            style={{ 
              background: '#ffffff', 
              border: '1px solid #cbd5e1', 
              borderRadius: '8px', 
              padding: '8px 12px', 
              fontSize: '0.84rem', 
              color: '#334155',
              cursor: 'pointer',
              outline: 'none'
            }}
          >
            <option value="all">All Categories</option>
            <option value="Bug / Technical">Bug / Technical</option>
            <option value="Feature Request">Feature Request</option>
            <option value="Usability / UI">Usability / UI</option>
            <option value="Performance">Performance</option>
            <option value="Pricing / Billing">Pricing / Billing</option>
            <option value="Customer Support">Customer Support</option>
            <option value="General Feedback">General Feedback</option>
          </select>

          {/* Source Dropdown */}
          <select 
            value={selectedSource}
            onChange={e => setSelectedSource(e.target.value)}
            style={{ 
              background: '#ffffff', 
              border: '1px solid #cbd5e1', 
              borderRadius: '8px', 
              padding: '8px 12px', 
              fontSize: '0.84rem', 
              color: '#334155',
              cursor: 'pointer',
              outline: 'none'
            }}
          >
            <option value="all">All Sources</option>
            <option value="Support Ticket">Support Ticket</option>
            <option value="Feature Request">Feature Request</option>
            <option value="Review">Review</option>
            <option value="General">General</option>
          </select>

          {/* Status Dropdown */}
          <select 
            value={selectedStatus}
            onChange={e => setSelectedStatus(e.target.value)}
            style={{ 
              background: '#ffffff', 
              border: '1px solid #cbd5e1', 
              borderRadius: '8px', 
              padding: '8px 12px', 
              fontSize: '0.84rem', 
              color: '#334155',
              cursor: 'pointer',
              outline: 'none'
            }}
          >
            <option value="all">All Status</option>
            <option value="Processed">Processed</option>
            <option value="Pending">Pending</option>
            <option value="Invalid">Invalid</option>
          </select>

          {/* Search Input */}
          <div style={{ 
            flex: 1, 
            minWidth: '220px', 
            display: 'flex', 
            alignItems: 'center', 
            gap: '8px', 
            background: '#f8fafc', 
            border: '1px solid #cbd5e1', 
            borderRadius: '8px', 
            padding: '7px 12px' 
          }}>
            <Search size={15} color="#64748b" />
            <input 
              type="text" 
              placeholder="Search feedback..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              style={{ border: 'none', background: 'transparent', outline: 'none', fontSize: '0.84rem', width: '100%', color: '#0f172a' }}
            />
            {searchTerm && (
              <button onClick={() => setSearchTerm('')} style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 0 }}>
                <X size={14} />
              </button>
            )}
          </div>

          {/* Filter Reset Button */}
          <button 
            className="btn-secondary-white" 
            onClick={handleResetFilters}
            title="Reset Filters"
            style={{ padding: '8px 12px' }}
          >
            <Filter size={15} />
          </button>
        </div>
      </div>

      {/* ── Processed Feedback Table ── */}
      <div className="ref-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="ref-table-container" style={{ border: 'none' }}>
          <table className="ref-table">
            <thead>
              <tr>
                <th style={{ width: '28%' }}>Feedback Text</th>
                <th style={{ width: '28%' }}>Cleaned Text</th>
                <th style={{ width: '130px' }}>Source</th>
                <th style={{ width: '140px' }}>Category</th>
                <th style={{ width: '110px' }}>Status</th>
                <th style={{ width: '90px' }}>Date</th>
              </tr>
            </thead>
            <tbody>
              {filteredFeedbacks.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '40px 20px', color: '#64748b' }}>
                    No feedback items match the selected filters.
                  </td>
                </tr>
              ) : (
                filteredFeedbacks.map(item => (
                  <tr 
                    key={item.id} 
                    onClick={() => setSelectedDetailItem(item)}
                    style={{ cursor: 'pointer' }}
                  >
                    <td style={{ color: '#0f172a', fontWeight: 500, lineHeight: 1.45 }}>
                      {item.feedbackText}
                    </td>
                    <td style={{ color: '#475569', fontSize: '0.82rem', lineHeight: 1.45 }}>
                      {item.cleanedText}
                    </td>
                    <td>{renderSourceBadge(item.source)}</td>
                    <td>{renderCategoryBadge(item.category)}</td>
                    <td>
                      <span className="badge-pill badge-status-processed">
                        <Check size={12} />
                        <span>{item.status}</span>
                      </span>
                    </td>
                    <td style={{ color: '#64748b', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
                      {item.date}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Slide-out Detail Inspection Modal ── */}
      {selectedDetailItem && (
        <div className="modal-backdrop" onClick={() => setSelectedDetailItem(null)}>
          <div className="ref-card" style={{ maxWidth: '600px', width: '100%', padding: '26px' }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', borderBottom: '1px solid #f1f5f9', paddingBottom: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontWeight: 700, fontSize: '1.05rem', color: '#0f172a' }}>{selectedDetailItem.id}</span>
                {renderSourceBadge(selectedDetailItem.source)}
                {renderCategoryBadge(selectedDetailItem.category)}
              </div>
              <button onClick={() => setSelectedDetailItem(null)} style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', fontSize: '0.88rem' }}>
              {/* Raw vs Cleaned Side by Side */}
              <div>
                <span style={{ fontSize: '0.74rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 600 }}>Raw Input Text</span>
                <div style={{ margin: '4px 0 0', color: '#0f172a', background: '#f8fafc', padding: '12px 14px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                  {selectedDetailItem.feedbackText}
                </div>
              </div>

              <div>
                <span style={{ fontSize: '0.74rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 600 }}>Cleaned & Normalized Text</span>
                <div style={{ margin: '4px 0 0', background: '#f0fdf4', padding: '12px 14px', borderRadius: '8px', border: '1px solid #bbf7d0', color: '#166534' }}>
                  {selectedDetailItem.cleanedText}
                </div>
              </div>

              {/* Classification & Metadata Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '14px', background: '#f8fafc', padding: '14px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <div>
                  <div style={{ fontSize: '0.72rem', color: '#64748b' }}>Assigned Category</div>
                  <div style={{ fontWeight: 600, color: '#0f172a', marginTop: '2px' }}>{selectedDetailItem.category}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.72rem', color: '#64748b' }}>Sentiment</div>
                  <div style={{ fontWeight: 600, color: selectedDetailItem.sentiment === 'Positive' ? '#16a34a' : selectedDetailItem.sentiment === 'Negative' ? '#dc2626' : '#d97706', marginTop: '2px' }}>
                    {selectedDetailItem.sentiment}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '0.72rem', color: '#64748b' }}>Rating</div>
                  <div style={{ fontWeight: 600, color: '#0f172a', marginTop: '2px' }}>{selectedDetailItem.rating ? `${selectedDetailItem.rating} / 5` : 'N/A'}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.72rem', color: '#64748b' }}>Platform / Product</div>
                  <div style={{ fontWeight: 500, color: '#334155', marginTop: '2px' }}>{selectedDetailItem.product}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.72rem', color: '#64748b' }}>Ingestion Date</div>
                  <div style={{ fontWeight: 500, color: '#334155', marginTop: '2px' }}>{selectedDetailItem.date}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.72rem', color: '#64748b' }}>Submitter / Tier</div>
                  <div style={{ fontWeight: 500, color: '#334155', marginTop: '2px' }}>{selectedDetailItem.customerName || 'Enterprise'}</div>
                </div>
              </div>
            </div>

            <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button className="btn-secondary-white" onClick={() => setSelectedDetailItem(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
