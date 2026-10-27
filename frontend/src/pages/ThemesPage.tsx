import React, { useState } from 'react';
import { 
  Sparkles, 
  CheckCircle2, 
  FileText, 
  SlidersHorizontal
} from 'lucide-react';
import { ThemeItem } from '../types';

interface ThemesPageProps {
  themes: ThemeItem[];
  setThemes?: React.Dispatch<React.SetStateAction<ThemeItem[]>>;
  onSynthesizeToFeature: (theme: ThemeItem) => void;
  onGeneratePRDFromTheme: (theme: ThemeItem) => void;
}

export const ThemesPage: React.FC<ThemesPageProps> = ({
  themes,
  onSynthesizeToFeature,
  onGeneratePRDFromTheme
}) => {
  const [severityFilter, setSeverityFilter] = useState<string>('All');
  const [isClustering, setIsClustering] = useState(false);
  const [clusterToast, setClusterToast] = useState<string | null>(null);

  const handleRunClustering = () => {
    setIsClustering(true);
    // Simulate LangChain clustering call or call backend if online
    setTimeout(() => {
      setIsClustering(false);
      setClusterToast('AI Clustering completed: 5 semantic theme clusters refreshed from MongoDB feedback collection.');
      setTimeout(() => setClusterToast(null), 4000);
    }, 1200);
  };

  const filteredThemes = themes.filter(theme => {
    if (severityFilter === 'All') return true;
    return theme.severity === severityFilter.toLowerCase();
  });

  return (
    <div className="page-wrapper">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">AI Theme Clustering & Problem Extraction</h1>
          <p className="page-subtitle">
            LangChain semantic clustering engine clusters unstructured feedback tickets into high-signal problem themes, calculating customer tier gravity and ARR risk.
          </p>
        </div>
        <div className="page-actions">
          <button 
            className="btn btn-primary"
            onClick={handleRunClustering}
            disabled={isClustering}
          >
            <Sparkles size={15} className={isClustering ? 'indicator-dot pulse' : ''} />
            <span>{isClustering ? 'Clustering Feedback Pool...' : 'Run Theme Extraction'}</span>
          </button>
        </div>
      </div>

      {/* Toast Notification */}
      {clusterToast && (
        <div style={{
          background: 'rgba(99, 102, 241, 0.12)',
          border: '1px solid rgba(99, 102, 241, 0.3)',
          borderRadius: 'var(--radius-md)',
          padding: '12px 16px',
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          color: 'var(--accent-light)'
        }}>
          <CheckCircle2 size={18} />
          <span style={{ fontSize: '0.88rem', fontWeight: 500 }}>{clusterToast}</span>
        </div>
      )}

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', alignItems: 'center' }}>
        <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginRight: '6px' }}>Filter Severity:</span>
        {['All', 'Critical', 'High', 'Medium'].map(sev => (
          <button
            key={sev}
            className={`btn btn-sm ${severityFilter === sev ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setSeverityFilter(sev)}
          >
            {sev}
          </button>
        ))}
      </div>

      {/* Theme Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(420px, 1fr))', gap: '20px' }}>
        {filteredThemes.map(theme => (
          <div key={theme.theme_id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              {/* Header Badges */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="mono-id">{theme.theme_id}</span>
                  <span className={`pill ${
                    theme.severity === 'critical' ? 'pill-negative' :
                    theme.severity === 'high' ? 'pill-neutral' : 'pill-pro'
                  }`}>
                    {theme.severity.toUpperCase()}
                  </span>
                </div>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  {theme.category}
                </span>
              </div>

              {/* Title & Description */}
              <h3 style={{ fontSize: '1.08rem', fontWeight: 700, marginBottom: '8px', lineHeight: 1.4 }}>
                {theme.title}
              </h3>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: '16px', lineHeight: 1.5 }}>
                {theme.description}
              </p>

              {/* Customer Gravity Stats */}
              <div style={{
                background: 'var(--bg-surface)',
                borderRadius: 'var(--radius-md)',
                padding: '12px 14px',
                marginBottom: '16px',
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '12px'
              }}>
                <div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Associated Tickets</div>
                  <div style={{ fontSize: '1rem', fontWeight: 700, marginTop: '2px' }}>
                    {theme.feedback_count} complaints
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Enterprise Weight</div>
                  <div style={{ fontSize: '1rem', fontWeight: 700, marginTop: '2px', color: theme.enterprise_count > 0 ? '#c084fc' : 'inherit' }}>
                    {theme.enterprise_count} Enterprise accounts
                  </div>
                </div>
              </div>

              {/* Representative Customer Verbatims */}
              <div style={{ marginBottom: '16px' }}>
                <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-muted)', fontWeight: 600 }}>
                  Customer Verbatim Quotes
                </span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '6px' }}>
                  {theme.representative_feedback.map((quote, idx) => (
                    <div 
                      key={idx} 
                      style={{ 
                        fontSize: '0.8rem', 
                        color: 'var(--text-secondary)',
                        background: 'rgba(255, 255, 255, 0.02)',
                        borderLeft: '2px solid var(--accent-primary)',
                        padding: '6px 10px',
                        fontStyle: 'italic'
                      }}
                    >
                      "{quote}"
                    </div>
                  ))}
                </div>
              </div>

              {/* Suggested Action */}
              <div style={{ 
                padding: '10px 12px', 
                background: 'rgba(99, 102, 241, 0.08)', 
                borderRadius: 'var(--radius-sm)',
                border: '1px solid rgba(99, 102, 241, 0.2)',
                marginBottom: '20px'
              }}>
                <span style={{ fontSize: '0.72rem', color: 'var(--accent-light)', fontWeight: 600, display: 'block' }}>
                  AI RECOMMENDATION
                </span>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-main)' }}>
                  {theme.suggested_action}
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '10px', paddingTop: '12px', borderTop: '1px solid var(--border-subtle)' }}>
              <button 
                className="btn btn-secondary btn-sm"
                style={{ flex: 1 }}
                onClick={() => onSynthesizeToFeature(theme)}
              >
                <SlidersHorizontal size={14} />
                <span>Synthesize Feature</span>
              </button>
              <button 
                className="btn btn-primary btn-sm"
                style={{ flex: 1 }}
                onClick={() => onGeneratePRDFromTheme(theme)}
              >
                <FileText size={14} />
                <span>Draft PRD Spec</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
