import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  Download, 
  X,
  Eye
} from 'lucide-react';
import { FeedbackRecord } from '../utils/copilotData';

interface FeedbackAnalysisPageProps {
  feedbacks: FeedbackRecord[];
  searchQuery?: string;
  onUpdateStatus?: (id: string, newStatus: FeedbackRecord['status']) => void;
}

export const FeedbackAnalysisPage: React.FC<FeedbackAnalysisPageProps> = ({
  feedbacks,
  searchQuery: initialSearchQuery = '',
  onUpdateStatus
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
    return (
      <span style={{
        fontSize: '0.74rem',
        fontWeight: 800,
        padding: '2px 8px',
        borderRadius: '4px',
        border: '1.5px solid var(--border-color, #121212)',
        background: 'var(--bg-surface, #f1f5f9)',
        color: 'var(--text-main, #121212)'
      }}>
        {source}
      </span>
    );
  };

  // Category badge helper
  const renderCategoryBadge = (category: string) => {
    switch (category) {
      case 'Bug / Technical':
      case 'Performance':
        return <span className="retro-sticker-orange" style={{ fontSize: '0.72rem', padding: '2px 8px' }}>{category}</span>;
      case 'Feature Request':
      case 'AI Features':
        return <span className="retro-sticker-yellow" style={{ fontSize: '0.72rem', padding: '2px 8px' }}>{category}</span>;
      default:
        return (
          <span style={{
            fontSize: '0.74rem',
            fontWeight: 800,
            padding: '2px 8px',
            borderRadius: '4px',
            border: '1.5px solid var(--border-color, #121212)',
            background: 'var(--bg-surface, #f1f5f9)',
            color: 'var(--text-main, #121212)'
          }}>
            {category}
          </span>
        );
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
    downloadAnchor.setAttribute("download", `feedback_backlog_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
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
              FEEDBACK TRIAGE & SENTIMENT ENGINE
            </span>
            <span className="retro-sticker-yellow" style={{ transform: 'rotate(1deg)' }}>
              MONGODB ATLAS PERSISTENCE
            </span>
          </div>

          <h1 className="font-bebas" style={{
            fontSize: 'clamp(2.2rem, 3.8vw, 3.2rem)',
            letterSpacing: '0.04em',
            color: 'var(--text-main, #121212)',
            margin: '4px 0 0',
            lineHeight: 1
          }}>
            CUSTOMER FEEDBACK BACKLOG & TRIAGE
          </h1>

          <p style={{ fontSize: '0.94rem', color: 'var(--text-secondary, #475569)', margin: '6px 0 0', maxWidth: '740px', lineHeight: 1.5 }}>
            View processed customer tickets with automated text normalization, sentiment classification, urgency coefficients, and lifecycle triage status.
          </p>
        </div>

        {/* Action Button */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button 
            type="button"
            className="retro-btn-brutalist" 
            onClick={handleExportFiltered}
            style={{
              padding: '10px 20px',
              fontSize: '1.05rem',
              backgroundColor: '#B8F065',
              color: '#090d16',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <Download size={16} />
            <span>EXPORT BACKLOG ({filteredFeedbacks.length})</span>
          </button>
        </div>
      </div>

      {/* ── 2. FILTERS & SEARCH BAR (NEO-BRUTALIST CARD) ── */}
      <div className="ref-card" style={{ padding: '18px 22px', background: 'var(--bg-card, #ffffff)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
          
          {/* Category Dropdown */}
          <select 
            value={selectedCategory}
            onChange={e => setSelectedCategory(e.target.value)}
            style={{ 
              background: 'var(--bg-surface, #f8fafc)', 
              border: '2px solid var(--border-color, #121212)', 
              borderRadius: '6px', 
              boxShadow: '2px 2px 0px var(--border-color, #121212)',
              padding: '9px 14px', 
              fontSize: '0.86rem', 
              fontWeight: 700,
              color: 'var(--text-main, #121212)',
              cursor: 'pointer',
              outline: 'none',
              fontFamily: 'inherit'
            }}
          >
            <option value="all">All Categories</option>
            <option value="Bug / Technical">Bug / Technical</option>
            <option value="Feature Request">Feature Request</option>
            <option value="Usability / UI">Usability / UI</option>
            <option value="Performance">Performance & Speed</option>
            <option value="Pricing / Billing">Pricing / Billing</option>
            <option value="Customer Support">Customer Support</option>
            <option value="AI Features">AI Features & Agents</option>
            <option value="General Feedback">General Feedback</option>
          </select>

          {/* Source Dropdown */}
          <select 
            value={selectedSource}
            onChange={e => setSelectedSource(e.target.value)}
            style={{ 
              background: 'var(--bg-surface, #f8fafc)', 
              border: '2px solid var(--border-color, #121212)', 
              borderRadius: '6px', 
              boxShadow: '2px 2px 0px var(--border-color, #121212)',
              padding: '9px 14px', 
              fontSize: '0.86rem', 
              fontWeight: 700,
              color: 'var(--text-main, #121212)',
              cursor: 'pointer',
              outline: 'none',
              fontFamily: 'inherit'
            }}
          >
            <option value="all">All Sources</option>
            <option value="Support Ticket">Support Ticket</option>
            <option value="User Portal">User Portal</option>
            <option value="Feature Request">Feature Request</option>
            <option value="Review">Review</option>
            <option value="Slack">Slack & Teams</option>
            <option value="General">General</option>
          </select>

          {/* Status Dropdown */}
          <select 
            value={selectedStatus}
            onChange={e => setSelectedStatus(e.target.value)}
            style={{ 
              background: 'var(--bg-surface, #f8fafc)', 
              border: '2px solid var(--border-color, #121212)', 
              borderRadius: '6px', 
              boxShadow: '2px 2px 0px var(--border-color, #121212)',
              padding: '9px 14px', 
              fontSize: '0.86rem', 
              fontWeight: 700,
              color: 'var(--text-main, #121212)',
              cursor: 'pointer',
              outline: 'none',
              fontFamily: 'inherit'
            }}
          >
            <option value="all">All Statuses</option>
            <option value="Processed">Processed</option>
            <option value="In Review">In Review</option>
            <option value="Planned">Planned</option>
            <option value="Resolved">Resolved</option>
            <option value="Pending">Pending</option>
            <option value="Invalid">Invalid</option>
          </select>

          {/* Search Box */}
          <div style={{ 
            flex: 1, 
            minWidth: '220px', 
            position: 'relative' 
          }}>
            <input 
              type="text"
              placeholder="Search feedback statement, ID, or keywords..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              style={{
                width: '100%',
                padding: '9px 14px 9px 38px',
                borderRadius: '6px',
                border: '2px solid var(--border-color, #121212)',
                boxShadow: '2px 2px 0px var(--border-color, #121212)',
                fontSize: '0.86rem',
                background: 'var(--bg-surface, #f8fafc)',
                color: 'var(--text-main, #121212)',
                outline: 'none',
                fontFamily: 'inherit'
              }}
            />
            <Search size={16} color="var(--text-muted, #64748b)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
          </div>

          {/* Reset Filters */}
          <button 
            type="button"
            className="retro-btn-brutalist" 
            onClick={handleResetFilters}
            title="Reset Filters"
            style={{ padding: '8px 14px', fontSize: '0.9rem', backgroundColor: 'var(--bg-surface, #f8fafc)', color: 'var(--text-main, #121212)' }}
          >
            <Filter size={15} />
            <span>RESET</span>
          </button>
        </div>
      </div>

      {/* ── 3. PROCESSED FEEDBACK TABLE (NEO-BRUTALIST HIGH-CONTRAST) ── */}
      <div className="ref-card" style={{ padding: 0, overflow: 'hidden', background: 'var(--bg-card, #ffffff)' }}>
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
                <th className="font-bebas" style={{ padding: '14px 18px', fontSize: '1.1rem', letterSpacing: '0.05em', width: '100px' }}>ID</th>
                <th className="font-bebas" style={{ padding: '14px 18px', fontSize: '1.1rem', letterSpacing: '0.05em' }}>RAW CUSTOMER FEEDBACK</th>
                <th className="font-bebas" style={{ padding: '14px 18px', fontSize: '1.1rem', letterSpacing: '0.05em', width: '130px' }}>SOURCE</th>
                <th className="font-bebas" style={{ padding: '14px 18px', fontSize: '1.1rem', letterSpacing: '0.05em', width: '160px' }}>CATEGORY</th>
                <th className="font-bebas" style={{ padding: '14px 18px', fontSize: '1.1rem', letterSpacing: '0.05em', width: '140px' }}>STATUS</th>
                <th className="font-bebas" style={{ padding: '14px 18px', fontSize: '1.1rem', letterSpacing: '0.05em', width: '100px' }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filteredFeedbacks.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '48px 20px', color: 'var(--text-muted, #94a3b8)' }}>
                    <div className="font-bebas" style={{ fontSize: '1.6rem', color: 'var(--text-main, #121212)' }}>NO FEEDBACK MATCHES YOUR FILTERS</div>
                    <p style={{ margin: '8px 0 0', fontSize: '0.9rem' }}>Try clearing your category, source, or search keyword filters.</p>
                  </td>
                </tr>
              ) : (
                filteredFeedbacks.map((item, idx) => (
                  <tr 
                    key={item.id} 
                    onClick={() => setSelectedDetailItem(item)}
                    style={{ 
                      cursor: 'pointer',
                      borderBottom: '1.5px solid var(--border-color, #121212)',
                      background: idx % 2 === 0 ? 'var(--bg-card, #ffffff)' : 'var(--bg-surface, #f8fafc)',
                      transition: 'background 0.15s ease'
                    }}
                  >
                    <td style={{ padding: '14px 18px', fontFamily: 'monospace', fontWeight: 800, color: '#f97316' }}>
                      {item.id}
                    </td>

                    <td style={{ padding: '14px 18px', color: 'var(--text-main, #0f172a)', fontWeight: 600, fontSize: '0.9rem', lineHeight: 1.45, maxWidth: '440px' }}>
                      "{item.feedbackText}"
                    </td>

                    <td style={{ padding: '14px 18px' }}>
                      {renderSourceBadge(item.source)}
                    </td>

                    <td style={{ padding: '14px 18px' }}>
                      {renderCategoryBadge(item.category)}
                    </td>

                    <td style={{ padding: '14px 18px' }} onClick={e => e.stopPropagation()}>
                      <select
                        value={item.status || 'Processed'}
                        onChange={(e) => {
                          const newStatus = e.target.value as FeedbackRecord['status'];
                          if (onUpdateStatus) {
                            onUpdateStatus(item.id, newStatus);
                          }
                        }}
                        style={{
                          fontSize: '0.74rem',
                          fontWeight: 800,
                          padding: '4px 10px',
                          borderRadius: '4px',
                          border: '1.5px solid var(--border-color, #121212)',
                          boxShadow: '1.5px 1.5px 0px var(--border-color, #121212)',
                          background: item.status === 'Resolved' || item.status === 'Processed' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                          color: item.status === 'Resolved' || item.status === 'Processed' ? '#10b981' : '#f59e0b',
                          cursor: 'pointer',
                          outline: 'none',
                          fontFamily: 'inherit'
                        }}
                      >
                        <option value="Processed">PROCESSED</option>
                        <option value="In Review">IN REVIEW</option>
                        <option value="Planned">PLANNED</option>
                        <option value="Resolved">RESOLVED</option>
                        <option value="Pending">PENDING</option>
                        <option value="Invalid">INVALID</option>
                      </select>
                    </td>

                    <td style={{ padding: '14px 18px' }}>
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); setSelectedDetailItem(item); }}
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
                        title="Inspect Ticket Details"
                      >
                        <Eye size={14} color="var(--text-main, #121212)" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── 4. SLIDE-OUT DETAIL INSPECTION MODAL (NEO-BRUTALIST) ── */}
      {selectedDetailItem && (
        <div 
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.75)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 100,
            padding: '20px'
          }}
          onClick={() => setSelectedDetailItem(null)}
        >
          <div 
            className="retro-card" 
            style={{ 
              maxWidth: '620px', 
              width: '100%', 
              padding: '28px', 
              background: 'var(--bg-card, #ffffff)',
              border: '2.5px solid var(--border-color, #121212)',
              boxShadow: '6px 6px 0px var(--border-color, #121212)'
            }} 
            onClick={e => e.stopPropagation()}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px', borderBottom: '2px solid var(--border-color, #121212)', paddingBottom: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span className="font-bebas" style={{ fontSize: '1.4rem', letterSpacing: '0.04em', color: '#f97316' }}>
                  {selectedDetailItem.id}
                </span>
                {renderSourceBadge(selectedDetailItem.source)}
                {renderCategoryBadge(selectedDetailItem.category)}
              </div>
              <button 
                type="button"
                onClick={() => setSelectedDetailItem(null)} 
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}
              >
                <X size={20} color="var(--text-main, #121212)" />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              
              {/* Raw vs Cleaned Side by Side */}
              <div>
                <span style={{ fontSize: '0.76rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-secondary, #64748b)' }}>
                  Raw Customer Input
                </span>
                <p style={{
                  margin: '6px 0 0',
                  padding: '12px 14px',
                  borderRadius: '6px',
                  border: '2px solid var(--border-color, #121212)',
                  background: 'var(--bg-surface, #f8fafc)',
                  boxShadow: '2px 2px 0px var(--border-color, #121212)',
                  fontSize: '0.92rem',
                  fontWeight: 600,
                  color: 'var(--text-main, #121212)',
                  lineHeight: 1.45
                }}>
                  "{selectedDetailItem.feedbackText}"
                </p>
              </div>

              <div>
                <span style={{ fontSize: '0.76rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-secondary, #64748b)' }}>
                  Cleaned & Normalized Statement
                </span>
                <p style={{
                  margin: '6px 0 0',
                  padding: '12px 14px',
                  borderRadius: '6px',
                  border: '2px solid var(--border-color, #121212)',
                  background: 'var(--bg-surface, #f8fafc)',
                  boxShadow: '2px 2px 0px var(--border-color, #121212)',
                  fontSize: '0.92rem',
                  color: 'var(--text-secondary, #475569)',
                  lineHeight: 1.45
                }}>
                  {selectedDetailItem.cleanedText}
                </p>
              </div>

              {/* Classification Grid */}
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(3, 1fr)', 
                gap: '12px', 
                padding: '14px', 
                borderRadius: '6px', 
                border: '1.5px solid var(--border-color, #121212)', 
                background: 'var(--bg-surface, #f8fafc)' 
              }}>
                <div>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted, #94a3b8)' }}>CATEGORY</div>
                  <div style={{ fontWeight: 800, color: 'var(--text-main, #121212)', marginTop: '2px' }}>{selectedDetailItem.category}</div>
                </div>

                <div>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted, #94a3b8)' }}>SENTIMENT</div>
                  <div style={{ 
                    fontWeight: 800, 
                    color: selectedDetailItem.sentiment === 'Positive' ? '#10b981' : selectedDetailItem.sentiment === 'Negative' ? '#ef4444' : '#f59e0b', 
                    marginTop: '2px' 
                  }}>
                    {selectedDetailItem.sentiment}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted, #94a3b8)' }}>RATING</div>
                  <div style={{ fontWeight: 800, color: 'var(--text-main, #121212)', marginTop: '2px' }}>
                    {selectedDetailItem.rating ? `${selectedDetailItem.rating} / 5` : 'N/A'}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted, #94a3b8)' }}>PRODUCT MODULE</div>
                  <div style={{ fontWeight: 700, color: 'var(--text-main, #121212)', marginTop: '2px' }}>{selectedDetailItem.product}</div>
                </div>

                <div>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted, #94a3b8)' }}>INGESTION DATE</div>
                  <div style={{ fontWeight: 700, color: 'var(--text-main, #121212)', marginTop: '2px' }}>{selectedDetailItem.date}</div>
                </div>

                <div>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted, #94a3b8)' }}>TRIAGE STATUS</div>
                  <select
                    value={selectedDetailItem.status || 'Processed'}
                    onChange={(e) => {
                      const newStatus = e.target.value as FeedbackRecord['status'];
                      setSelectedDetailItem(prev => prev ? { ...prev, status: newStatus } : null);
                      if (onUpdateStatus) {
                        onUpdateStatus(selectedDetailItem.id, newStatus);
                      }
                    }}
                    style={{
                      marginTop: '4px',
                      fontSize: '0.74rem',
                      fontWeight: 800,
                      padding: '3px 6px',
                      borderRadius: '4px',
                      border: '1.5px solid var(--border-color, #121212)',
                      background: 'var(--bg-card, #ffffff)',
                      color: 'var(--text-main, #121212)',
                      cursor: 'pointer'
                    }}
                  >
                    <option value="Processed">Processed</option>
                    <option value="In Review">In Review</option>
                    <option value="Planned">Planned</option>
                    <option value="Resolved">Resolved</option>
                    <option value="Pending">Pending</option>
                    <option value="Invalid">Invalid</option>
                  </select>
                </div>
              </div>

            </div>

            <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'flex-end' }}>
              <button 
                type="button"
                className="retro-btn-brutalist" 
                style={{ padding: '8px 20px', fontSize: '1rem', backgroundColor: 'var(--text-main, #121212)', color: 'var(--bg-card, #ffffff)' }}
                onClick={() => setSelectedDetailItem(null)}
              >
                CLOSE
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
