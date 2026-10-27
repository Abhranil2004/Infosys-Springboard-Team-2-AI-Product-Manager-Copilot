import React, { useState } from 'react';
import { 
  MessageSquareQuote, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  ArrowUpRight, 
  Eye, 
  Download, 
  Check, 
  X
} from 'lucide-react';
import { FeedbackRecord } from '../utils/copilotData';

interface DashboardOverviewPageProps {
  feedbacks: FeedbackRecord[];
  onNavigate: (tab: string) => void;
}

export const DashboardOverviewPage: React.FC<DashboardOverviewPageProps> = ({
  feedbacks,
  onNavigate
}) => {
  const [timeRange, setTimeRange] = useState<string>('30d');
  const [selectedItem, setSelectedItem] = useState<FeedbackRecord | null>(null);

  // Computed metrics from real feedback records
  const totalFeedbackCount = feedbacks.length;
  const processedCount = feedbacks.filter(f => f.status === 'Processed').length;
  const pendingCount = feedbacks.filter(f => f.status === 'Pending').length;
  const invalidCount = feedbacks.filter(f => f.status === 'Invalid').length;
  const successRate = totalFeedbackCount > 0 ? ((processedCount / totalFeedbackCount) * 100).toFixed(1) : '0.0';

  // Dynamic Category distribution from actual feedback data
  const categoryCounts: Record<string, number> = {};
  feedbacks.forEach(f => {
    categoryCounts[f.category] = (categoryCounts[f.category] || 0) + 1;
  });

  const categoriesData = [
    { name: 'Feature Request', color: '#3b82f6', count: categoryCounts['Feature Request'] || 0 },
    { name: 'Bug / Technical', color: '#f97316', count: categoryCounts['Bug / Technical'] || 0 },
    { name: 'Usability / UI', color: '#eab308', count: categoryCounts['Usability / UI'] || 0 },
    { name: 'Performance', color: '#ef4444', count: categoryCounts['Performance'] || 0 },
    { name: 'Pricing / Billing', color: '#8b5cf6', count: categoryCounts['Pricing / Billing'] || 0 },
    { name: 'Customer Support', color: '#06b6d4', count: categoryCounts['Customer Support'] || 0 },
    { name: 'General Feedback', color: '#6b7280', count: categoryCounts['General Feedback'] || 0 }
  ].map(cat => ({
    ...cat,
    percent: totalFeedbackCount > 0 ? Math.round((cat.count / totalFeedbackCount) * 100) : 0
  }));

  // Dynamic Source distribution from actual feedback data
  const sourceCounts: Record<string, number> = {};
  feedbacks.forEach(f => {
    sourceCounts[f.source] = (sourceCounts[f.source] || 0) + 1;
  });

  const sourcesData = [
    { label: 'Reviews', count: sourceCounts['Review'] || 0, color: '#3b82f6' },
    { label: 'Support Tickets', count: sourceCounts['Support Ticket'] || 0, color: '#10b981' },
    { label: 'Feature Requests', count: sourceCounts['Feature Request'] || 0, color: '#8b5cf6' },
    { label: 'General', count: sourceCounts['General'] || 0, color: '#6366f1' }
  ];
  const maxSource = Math.max(10, ...sourcesData.map(s => s.count));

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

  // Export single row
  const handleDownloadRow = (item: FeedbackRecord) => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(item, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `${item.id}-feedback.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* ── Top Header Section ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.45rem', fontWeight: 700, color: '#0f172a', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            Welcome to AI Product Manager Copilot 👋
          </h1>
          <p style={{ fontSize: '0.88rem', color: '#64748b', margin: '4px 0 0' }}>
            Turn customer feedback into product insights
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <select 
            value={timeRange} 
            onChange={(e) => setTimeRange(e.target.value)}
            style={{ 
              background: '#ffffff', 
              border: '1px solid #cbd5e1', 
              borderRadius: '8px', 
              padding: '7px 14px', 
              fontSize: '0.84rem', 
              color: '#334155',
              fontWeight: 500,
              cursor: 'pointer',
              outline: 'none'
            }}
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="all">All time</option>
          </select>
        </div>
      </div>

      {/* ── Stat Cards Grid (4 columns) ── */}
      <div className="ref-stat-grid">
        {/* Total Feedback */}
        <div className="ref-stat-card">
          <div className="ref-stat-card-top">
            <div className="ref-stat-icon" style={{ background: '#eff6ff', color: '#2563eb' }}>
              <MessageSquareQuote size={22} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', background: '#ecfdf5', color: '#047857', padding: '3px 8px', borderRadius: '9999px', fontSize: '0.74rem', fontWeight: 600 }}>
              <ArrowUpRight size={13} />
              <span>+26 this month</span>
            </div>
          </div>
          <div>
            <div className="ref-stat-label">Total Feedback</div>
            <div className="ref-stat-value">{totalFeedbackCount}</div>
          </div>
          <div className="ref-stat-footer">
            <span style={{ color: '#059669', fontWeight: 600 }}>+12%</span>
            <span>vs previous period</span>
          </div>
        </div>

        {/* Processed */}
        <div className="ref-stat-card">
          <div className="ref-stat-card-top">
            <div className="ref-stat-icon" style={{ background: '#ecfdf5', color: '#059669' }}>
              <CheckCircle2 size={22} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', background: '#ecfdf5', color: '#047857', padding: '3px 8px', borderRadius: '9999px', fontSize: '0.74rem', fontWeight: 600 }}>
              <span>+15%</span>
            </div>
          </div>
          <div>
            <div className="ref-stat-label">Processed</div>
            <div className="ref-stat-value">{processedCount}</div>
          </div>
          <div className="ref-stat-footer">
            <span>{successRate}% success rate</span>
          </div>
        </div>

        {/* Pending */}
        <div className="ref-stat-card">
          <div className="ref-stat-card-top">
            <div className="ref-stat-icon" style={{ background: '#fffbeb', color: '#d97706' }}>
              <Clock size={22} />
            </div>
          </div>
          <div>
            <div className="ref-stat-label">Pending</div>
            <div className="ref-stat-value">{pendingCount}</div>
          </div>
          <div className="ref-stat-footer">
            <span>7.3% queue volume</span>
          </div>
        </div>

        {/* Invalid / Rejected */}
        <div className="ref-stat-card">
          <div className="ref-stat-card-top">
            <div className="ref-stat-icon" style={{ background: '#fef2f2', color: '#dc2626' }}>
              <AlertTriangle size={22} />
            </div>
          </div>
          <div>
            <div className="ref-stat-label">Invalid / Rejected</div>
            <div className="ref-stat-value">{invalidCount}</div>
          </div>
          <div className="ref-stat-footer">
            <span>4.0% error rate</span>
          </div>
        </div>
      </div>

      {/* ── Middle Row: 3 Widgets (Category Donut, Source Bar, Recent Activity) ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.2fr 1fr', gap: '20px' }}>
        {/* 1. Feedback by Category */}
        <div className="ref-card">
          <div className="ref-card-header">
            <span className="ref-card-title">Feedback by Category</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px', minHeight: '190px' }}>
            {/* Donut Chart SVG */}
            <div style={{ position: 'relative', width: '130px', height: '130px', flexShrink: 0 }}>
              <svg width="130" height="130" viewBox="0 0 100 100" style={{ transform: 'rotate(-90deg)' }}>
                {totalFeedbackCount === 0 ? (
                  <circle cx="50" cy="50" r="38" fill="transparent" stroke="#f1f5f9" strokeWidth="18" />
                ) : (
                  (() => {
                    const circumference = 2 * Math.PI * 38; // ~238.76
                    let accumulated = 0;
                    return categoriesData.map(cat => {
                      if (cat.count === 0) return null;
                      const strokeDash = (cat.count / totalFeedbackCount) * circumference;
                      const offset = -accumulated;
                      accumulated += strokeDash;
                      return (
                        <circle 
                          key={cat.name}
                          cx="50" 
                          cy="50" 
                          r="38" 
                          fill="transparent" 
                          stroke={cat.color} 
                          strokeWidth="18" 
                          strokeDasharray={`${strokeDash} ${circumference}`} 
                          strokeDashoffset={offset} 
                        />
                      );
                    });
                  })()
                )}
              </svg>
              <div style={{ 
                position: 'absolute', 
                inset: 0, 
                display: 'flex', 
                flexDirection: 'column', 
                alignItems: 'center', 
                justifyContent: 'center', 
                textAlign: 'center' 
              }}>
                <span style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0f172a', lineHeight: 1 }}>{totalFeedbackCount}</span>
                <span style={{ fontSize: '0.68rem', color: '#64748b', fontWeight: 500, marginTop: '2px' }}>Total</span>
              </div>
            </div>

            {/* Legend */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 }}>
              {categoriesData.map(cat => (
                <div key={cat.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.78rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: cat.color, flexShrink: 0 }} />
                    <span style={{ color: '#334155' }}>{cat.name}</span>
                  </div>
                  <span style={{ fontWeight: 600, color: '#0f172a' }}>{cat.percent}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 2. Feedback by Source */}
        <div className="ref-card">
          <div className="ref-card-header">
            <span className="ref-card-title">Feedback by Source</span>
          </div>
          <div style={{ position: 'relative', height: '190px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', padding: '10px 10px 24px 30px' }}>
            {/* Horizontal Gridlines */}
            <div style={{ position: 'absolute', left: 0, right: 0, top: '10px', height: '1px', background: '#f1f5f9' }} />
            <div style={{ position: 'absolute', left: 0, right: 0, top: '45px', height: '1px', background: '#f1f5f9' }} />
            <div style={{ position: 'absolute', left: 0, right: 0, top: '80px', height: '1px', background: '#f1f5f9' }} />
            <div style={{ position: 'absolute', left: 0, right: 0, top: '115px', height: '1px', background: '#f1f5f9' }} />
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: '24px', height: '1px', background: '#e2e8f0' }} />

            {/* Y axis numbers */}
            <span style={{ position: 'absolute', left: '4px', top: '5px', fontSize: '0.68rem', color: '#94a3b8' }}>{maxSource}</span>
            <span style={{ position: 'absolute', left: '4px', top: '40px', fontSize: '0.68rem', color: '#94a3b8' }}>{Math.round(maxSource * 0.75)}</span>
            <span style={{ position: 'absolute', left: '4px', top: '75px', fontSize: '0.68rem', color: '#94a3b8' }}>{Math.round(maxSource * 0.5)}</span>
            <span style={{ position: 'absolute', left: '4px', top: '110px', fontSize: '0.68rem', color: '#94a3b8' }}>{Math.round(maxSource * 0.25)}</span>
            <span style={{ position: 'absolute', left: '4px', bottom: '26px', fontSize: '0.68rem', color: '#94a3b8' }}>0</span>

            {/* Bars */}
            {sourcesData.map(src => {
              const heightPct = maxSource > 0 ? (src.count / maxSource) * 100 : 0;
              return (
                <div key={src.label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', width: '42px', zIndex: 2 }}>
                  <span style={{ fontSize: '0.74rem', fontWeight: 600, color: '#0f172a' }}>{src.count}</span>
                  <div 
                    style={{ 
                      width: '26px', 
                      height: `${Math.max(4, heightPct)}%`, 
                      background: src.count > 0 ? src.color : '#e2e8f0', 
                      borderRadius: '4px 4px 0 0',
                      transition: 'height 300ms ease'
                    }} 
                    title={`${src.label}: ${src.count}`}
                  />
                  <span style={{ 
                    position: 'absolute', 
                    bottom: '2px', 
                    fontSize: '0.68rem', 
                    color: '#64748b', 
                    whiteSpace: 'nowrap',
                    fontWeight: 500
                  }}>
                    {src.label.split(' ')[0]}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* 3. Recent Activity */}
        <div className="ref-card">
          <div className="ref-card-header">
            <span className="ref-card-title">Recent Activity</span>
          </div>
          <div className="activity-timeline">
            {totalFeedbackCount === 0 ? (
              <div style={{ textAlign: 'center', padding: '36px 10px', color: '#94a3b8', fontSize: '0.84rem' }}>
                No recent activity recorded.<br />
                <span style={{ fontSize: '0.78rem', color: '#cbd5e1' }}>Import customer feedback to begin.</span>
              </div>
            ) : (
              <>
                <div style={{ position: 'absolute', left: '4px', top: '12px', bottom: '16px', width: '2px', background: '#e2e8f0' }} />

                <div className="activity-item">
                  <div className="activity-dot" style={{ background: '#10b981', boxShadow: '0 0 0 3px #dcfce7' }} />
                  <div>
                    <div className="activity-text-title">CSV import completed</div>
                    <div className="activity-text-sub">{totalFeedbackCount} records in workspace · Just now</div>
                  </div>
                </div>

                <div className="activity-item">
                  <div className="activity-dot" style={{ background: '#3b82f6', boxShadow: '0 0 0 3px #dbeafe' }} />
                  <div>
                    <div className="activity-text-title">{processedCount} processed feedback items</div>
                    <div className="activity-text-sub">Categories and sentiment assigned</div>
                  </div>
                </div>

                <div className="activity-item">
                  <div className="activity-dot" style={{ background: '#8b5cf6', boxShadow: '0 0 0 3px #ede9fe' }} />
                  <div>
                    <div className="activity-text-title">Analysis completed</div>
                    <div className="activity-text-sub">Categorization ready for review</div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ── Bottom Section: Recent Feedback Table ── */}
      <div className="ref-card">
        <div className="ref-card-header">
          <span className="ref-card-title">Recent Feedback</span>
          {feedbacks.length > 0 && (
            <button 
              onClick={() => onNavigate('feedback')}
              style={{ 
                background: 'transparent', 
                border: 'none', 
                color: '#2563eb', 
                fontWeight: 600, 
                fontSize: '0.84rem', 
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              View All &gt;
            </button>
          )}
        </div>

        <div className="ref-table-container">
          <table className="ref-table">
            <thead>
              <tr>
                <th style={{ width: '90px' }}>ID</th>
                <th>Feedback</th>
                <th style={{ width: '130px' }}>Source</th>
                <th style={{ width: '140px' }}>Category</th>
                <th style={{ width: '110px' }}>Status</th>
                <th style={{ width: '110px' }}>Date</th>
                <th style={{ width: '90px', textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {feedbacks.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '44px 20px', color: '#64748b' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontWeight: 600, color: '#0f172a', fontSize: '0.96rem' }}>No customer feedback records found</span>
                      <span style={{ fontSize: '0.82rem', color: '#94a3b8', maxWidth: '420px' }}>
                        Connect your MongoDB Atlas database in <code>.env</code> and import your feedback CSV to view real-time insights.
                      </span>
                      <button 
                        onClick={() => onNavigate('import')}
                        className="btn-primary-blue"
                        style={{ marginTop: '8px' }}
                      >
                        Import Feedback Now
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                feedbacks.slice(0, 5).map(item => (
                  <tr key={item.id}>
                    <td style={{ fontWeight: 600, color: '#334155' }}>{item.id}</td>
                    <td style={{ maxWidth: '380px', color: '#0f172a', fontWeight: 500 }}>
                      {item.feedbackText}
                    </td>
                    <td>{renderSourceBadge(item.source)}</td>
                    <td>{renderCategoryBadge(item.category)}</td>
                    <td>
                      <span className="badge-pill badge-status-processed">
                        <Check size={12} />
                        <span>{item.status}</span>
                      </span>
                    </td>
                    <td style={{ color: '#64748b', fontSize: '0.8rem' }}>{item.date}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                        <button 
                          onClick={() => setSelectedItem(item)}
                          style={{ background: 'transparent', border: 'none', color: '#64748b', cursor: 'pointer', padding: '4px' }}
                          title="View Details"
                        >
                          <Eye size={16} />
                        </button>
                        <button 
                          onClick={() => handleDownloadRow(item)}
                          style={{ background: 'transparent', border: 'none', color: '#64748b', cursor: 'pointer', padding: '4px' }}
                          title="Download JSON"
                        >
                          <Download size={16} />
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

      {/* ── Detail Modal for Feedback Item ── */}
      {selectedItem && (
        <div className="modal-backdrop" onClick={() => setSelectedItem(null)}>
          <div className="ref-card" style={{ maxWidth: '520px', width: '100%', padding: '24px' }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', borderBottom: '1px solid #f1f5f9', paddingBottom: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontWeight: 700, fontSize: '1rem', color: '#0f172a' }}>{selectedItem.id}</span>
                {renderSourceBadge(selectedItem.source)}
              </div>
              <button onClick={() => setSelectedItem(null)} style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '0.88rem' }}>
              <div>
                <span style={{ fontSize: '0.74rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 600 }}>Raw Feedback Text</span>
                <p style={{ margin: '4px 0 0', color: '#0f172a', background: '#f8fafc', padding: '10px 12px', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                  {selectedItem.feedbackText}
                </p>
              </div>

              <div>
                <span style={{ fontSize: '0.74rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 600 }}>Cleaned Text</span>
                <p style={{ margin: '4px 0 0', color: '#0f172a', background: '#f8fafc', padding: '10px 12px', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                  {selectedItem.cleanedText}
                </p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '4px' }}>
                <div>
                  <span style={{ fontSize: '0.74rem', color: '#64748b' }}>Assigned Category</span>
                  <div style={{ marginTop: '4px' }}>{renderCategoryBadge(selectedItem.category)}</div>
                </div>
                <div>
                  <span style={{ fontSize: '0.74rem', color: '#64748b' }}>Processing Status</span>
                  <div style={{ marginTop: '4px' }}>
                    <span className="badge-pill badge-status-processed">{selectedItem.status}</span>
                  </div>
                </div>
                <div>
                  <span style={{ fontSize: '0.74rem', color: '#64748b' }}>Date</span>
                  <div style={{ fontWeight: 500, color: '#334155', marginTop: '2px' }}>{selectedItem.date}</div>
                </div>
                <div>
                  <span style={{ fontSize: '0.74rem', color: '#64748b' }}>Platform</span>
                  <div style={{ fontWeight: 500, color: '#334155', marginTop: '2px' }}>{selectedItem.product}</div>
                </div>
              </div>
            </div>

            <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button className="btn-secondary-white" onClick={() => setSelectedItem(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
