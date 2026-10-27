import React from 'react';
import { 
  TrendingUp, 
  Sparkles, 
  ShieldAlert, 
  Layers, 
  ArrowRight, 
  MessageSquare,
  BarChart2,
  SlidersHorizontal,
  Upload
} from 'lucide-react';
import { FeedbackItem, ThemeItem, FeatureItem } from '../types';

interface DashboardPageProps {
  feedbacks: FeedbackItem[];
  themes: ThemeItem[];
  features: FeatureItem[];
  onNavigate: (tab: string) => void;
  onOpenCopilot: () => void;
  onSelectFeedback: (item: FeedbackItem) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  feedbacks,
  themes,
  features,
  onNavigate,
  onOpenCopilot,
  onSelectFeedback
}) => {
  // Compute analytics
  const totalFeedback = feedbacks.length;
  const positiveCount = feedbacks.filter(f => f.sentiment === 'Positive').length;
  const neutralCount = feedbacks.filter(f => f.sentiment === 'Neutral').length;
  const negativeCount = feedbacks.filter(f => f.sentiment === 'Negative').length;

  const positivePercent = totalFeedback > 0 ? Math.round((positiveCount / totalFeedback) * 100) : 0;
  const neutralPercent = totalFeedback > 0 ? Math.round((neutralCount / totalFeedback) * 100) : 0;
  const negativePercent = totalFeedback > 0 ? Math.round((negativeCount / totalFeedback) * 100) : 0;

  const criticalThemes = themes.filter(t => t.severity === 'critical');
  const topFeature = [...features].sort((a, b) => b.rice_score - a.rice_score)[0];

  // Channel breakdown
  const sourceCounts: Record<string, number> = {};
  feedbacks.forEach(f => {
    sourceCounts[f.source] = (sourceCounts[f.source] || 0) + 1;
  });

  return (
    <div className="page-wrapper">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Product Intelligence Overview</h1>
          <p className="page-subtitle">
            Infosys Springboard Team 2 Copilot continuously processes qualitative feedback, clusters enterprise blockers, and calculates real-time RICE ROI.
          </p>
        </div>
        <div className="page-actions">
          <button className="btn btn-secondary" onClick={() => onNavigate('feedback')}>
            <Upload size={15} />
            <span>Ingest Feedback</span>
          </button>
          <button className="btn btn-primary" onClick={onOpenCopilot}>
            <Sparkles size={15} />
            <span>Launch Copilot</span>
          </button>
        </div>
      </div>

      {/* Critical Enterprise Alert Banner */}
      {criticalThemes.length > 0 && (
        <div style={{
          background: 'rgba(244, 63, 94, 0.08)',
          border: '1px solid rgba(244, 63, 94, 0.3)',
          borderRadius: 'var(--radius-lg)',
          padding: '16px 20px',
          marginBottom: '24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ 
              width: '36px', 
              height: '36px', 
              borderRadius: 'var(--radius-md)', 
              background: 'rgba(244, 63, 94, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#f43f5e'
            }}>
              <ShieldAlert size={20} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontWeight: 700, color: 'var(--text-main)', fontSize: '0.92rem' }}>
                  Critical Compliance Blocker: {criticalThemes[0].title}
                </span>
                <span className="pill pill-negative">P0 Blocker</span>
              </div>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                Impacts FinTech Global and 4 Enterprise prospects. SAML 2.0 / Okta integration required to prevent churn.
              </p>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button className="btn btn-danger btn-sm" onClick={() => onNavigate('prds')}>
              <span>View Approved PRD</span>
              <ArrowRight size={13} />
            </button>
          </div>
        </div>
      )}

      {/* KPI Cards */}
      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-label">Ingested Feedback</span>
            <div className="metric-icon-box" style={{ background: 'rgba(99, 102, 241, 0.12)', color: '#818cf8' }}>
              <MessageSquare size={16} />
            </div>
          </div>
          <div className="metric-value-row">
            <span className="metric-value">{totalFeedback}</span>
            <span className="metric-trend positive">
              <TrendingUp size={12} /> +24% sprint
            </span>
          </div>
          <span className="metric-hint">From Zendesk, Intercom, G2 & App Store</span>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-label">Net Sentiment Ratio</span>
            <div className="metric-icon-box" style={{ background: 'rgba(16, 185, 129, 0.12)', color: '#10b981' }}>
              <BarChart2 size={16} />
            </div>
          </div>
          <div className="metric-value-row">
            <span className="metric-value">{positivePercent}%</span>
            <span className="metric-trend positive">
              Positive/Neutral
            </span>
          </div>
          <span className="metric-hint">{negativeCount} tickets flagged negative</span>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-label">Extracted Themes</span>
            <div className="metric-icon-box" style={{ background: 'rgba(168, 85, 247, 0.12)', color: '#a855f7' }}>
              <Layers size={16} />
            </div>
          </div>
          <div className="metric-value-row">
            <span className="metric-value">{themes.length}</span>
            <span className="metric-trend negative">
              {criticalThemes.length} Critical
            </span>
          </div>
          <span className="metric-hint">Clustered by LangChain LLM engine</span>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-label">Top RICE Backlog</span>
            <div className="metric-icon-box" style={{ background: 'rgba(6, 182, 212, 0.12)', color: '#22d3ee' }}>
              <SlidersHorizontal size={16} />
            </div>
          </div>
          <div className="metric-value-row">
            <span className="metric-value">{topFeature ? topFeature.rice_score.toLocaleString() : '0'}</span>
            <span className="metric-trend positive">
              Score
            </span>
          </div>
          <span className="metric-hint">{topFeature ? topFeature.title.slice(0, 28) + '...' : 'No features'}</span>
        </div>
      </div>

      {/* Main Grid: Sentiment Distribution & Channel Breakdown */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '24px', marginBottom: '24px' }}>
        {/* Sentiment Analysis Bar */}
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">
                <BarChart2 size={18} style={{ color: '#818cf8' }} />
                <span>Customer Sentiment Health</span>
              </h3>
              <p className="card-subtitle">AI-classified sentiment across all active multi-channel feedback</p>
            </div>
            <span className="pill pill-positive">Healthy Trend</span>
          </div>

          <div style={{ marginTop: '12px' }}>
            {/* Visual Bar */}
            <div style={{
              display: 'flex',
              height: '14px',
              borderRadius: 'var(--radius-full)',
              overflow: 'hidden',
              background: 'var(--bg-surface)',
              marginBottom: '16px',
              gap: '2px'
            }}>
              <div style={{ width: `${positivePercent}%`, background: '#10b981', transition: 'width 0.5s' }} title={`Positive: ${positivePercent}%`} />
              <div style={{ width: `${neutralPercent}%`, background: '#f59e0b', transition: 'width 0.5s' }} title={`Neutral: ${neutralPercent}%`} />
              <div style={{ width: `${negativePercent}%`, background: '#f43f5e', transition: 'width 0.5s' }} title={`Negative: ${negativePercent}%`} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
              <div style={{ padding: '12px', background: 'var(--bg-surface)', borderRadius: 'var(--radius-md)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }} />
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Positive Sentiment</span>
                </div>
                <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{positiveCount} <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>({positivePercent}%)</span></div>
              </div>

              <div style={{ padding: '12px', background: 'var(--bg-surface)', borderRadius: 'var(--radius-md)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#f59e0b' }} />
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Neutral Sentiment</span>
                </div>
                <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{neutralCount} <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>({neutralPercent}%)</span></div>
              </div>

              <div style={{ padding: '12px', background: 'var(--bg-surface)', borderRadius: 'var(--radius-md)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#f43f5e' }} />
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Negative (Churn Risk)</span>
                </div>
                <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{negativeCount} <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>({negativePercent}%)</span></div>
              </div>
            </div>
          </div>
        </div>

        {/* Feedback Source Channels */}
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Ingestion Channels</h3>
              <p className="card-subtitle">Source distribution of feedback streams</p>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={() => onNavigate('feedback')}>
              <span>View all</span>
              <ArrowRight size={13} />
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {Object.entries(sourceCounts).map(([source, count]) => {
              const pct = Math.round((count / totalFeedback) * 100);
              return (
                <div key={source} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
                    <span style={{ fontWeight: 500, color: 'var(--text-main)' }}>{source}</span>
                    <span style={{ color: 'var(--text-muted)' }}>{count} items ({pct}%)</span>
                  </div>
                  <div style={{ height: '6px', width: '100%', background: 'var(--bg-surface)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${pct}%`, background: 'var(--accent-primary)', borderRadius: 'var(--radius-full)' }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Feedback Feed */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Live Triage & Ingestion Stream</h3>
            <p className="card-subtitle">Real-time normalized customer voice records</p>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('feedback')}>
            <span>Explore all {totalFeedback} tickets</span>
            <ArrowRight size={14} />
          </button>
        </div>

        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Ticket ID</th>
                <th>Customer & Tier</th>
                <th>Channel</th>
                <th>Category</th>
                <th>Sentiment</th>
                <th>Feedback Text</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {feedbacks.slice(0, 5).map(item => (
                <tr key={item.feedback_id}>
                  <td><span className="mono-id">{item.feedback_id}</span></td>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontWeight: 600 }}>{item.customer_name}</span>
                      <span className={`pill pill-${item.customer_tier.toLowerCase()}`} style={{ width: 'fit-content', marginTop: '2px' }}>
                        {item.customer_tier}
                      </span>
                    </div>
                  </td>
                  <td><span style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>{item.source}</span></td>
                  <td><span style={{ fontWeight: 500, fontSize: '0.82rem' }}>{item.category}</span></td>
                  <td>
                    <span className={`pill pill-${item.sentiment.toLowerCase()}`}>
                      {item.sentiment}
                    </span>
                  </td>
                  <td style={{ maxWidth: '380px' }}>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.84rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      "{item.feedback_text}"
                    </span>
                  </td>
                  <td>
                    <button 
                      className="btn btn-ghost btn-sm"
                      onClick={() => onSelectFeedback(item)}
                    >
                      Inspect
                    </button>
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
