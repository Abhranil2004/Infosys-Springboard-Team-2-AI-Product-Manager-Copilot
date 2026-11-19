import React, { useState } from 'react';
import {
  Sparkles,
  CheckCircle2,
  FileText,
  SlidersHorizontal,
  Layers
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
  setThemes,
  onSynthesizeToFeature,
  onGeneratePRDFromTheme
}) => {
  const [severityFilter, setSeverityFilter] = useState<string>('All');
  const [isClustering, setIsClustering] = useState(false);
  const [clusterToast, setClusterToast] = useState<string | null>(null);

  const handleRunClustering = async () => {
    setIsClustering(true);
    try {
      const res = await fetch('http://127.0.0.1:8000/api/v1/ai/themes/sample-run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      if (res.ok) {
        const data = await res.json();
        if (data.themes && data.themes.length > 0 && setThemes) {
          const mapped: ThemeItem[] = data.themes.map((t: any, idx: number) => ({
            theme_id: t.theme_id || `TH-${100 + idx}`,
            title: t.title,
            description: t.description,
            category: t.category || 'User Experience',
            severity: (t.severity?.toLowerCase() || 'medium') as any,
            feedback_count: t.feedback_count || 1,
            sentiment_ratio: t.sentiment_ratio || { positive: 10, neutral: 20, negative: 70 },
            enterprise_count: t.enterprise_count || 1,
            representative_feedback: t.representative_feedback || [],
            status: 'unreviewed',
            suggested_action: t.suggested_action || 'Prioritize in sprint backlog',
            created_at: new Date().toISOString()
          }));
          setThemes(mapped);
          setClusterToast(`CrewAI Theme Extraction completed: ${mapped.length} problem themes extracted from feedback records.`);
          setIsClustering(false);
          setTimeout(() => setClusterToast(null), 4000);
          return;
        } else {
          setClusterToast('No feedback records found in MongoDB Atlas to extract themes from. Please submit feedback or import CSV records first.');
          setIsClustering(false);
          setTimeout(() => setClusterToast(null), 4000);
          return;
        }
      }
    } catch {
      setIsClustering(false);
      setClusterToast('⚠️ Backend Server Offline: CrewAI theme extraction requires the FastAPI backend server running on http://127.0.0.1:8000.');
      setTimeout(() => setClusterToast(null), 5000);
      return;
    }

    setIsClustering(false);
    setClusterToast('⚠️ Backend Server Error: Failed to extract themes.');
    setTimeout(() => setClusterToast(null), 4000);
  };

  const filteredThemes = themes.filter(theme => {
    if (severityFilter === 'All') return true;
    return theme.severity === severityFilter.toLowerCase();
  });

  return (
    <div className="page-wrapper" style={{ padding: '24px 32px', maxWidth: '1440px', margin: '0 auto' }}>
      {/* ── Top Neo-Brutalist Cockpit Banner ── */}
      <div style={{
        background: 'var(--bg-card, #ffffff)',
        border: '2.5px solid var(--border-color, #121212)',
        borderRadius: '14px',
        padding: '24px 28px',
        boxShadow: '4px 4px 0px var(--border-color, #121212)',
        marginBottom: '24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '20px'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px', flexWrap: 'wrap' }}>
            <span className="retro-sticker-orange" style={{ transform: 'rotate(-1deg)' }}>
              CREWAI AGENTS 1 & 2
            </span>
            <span className="retro-sticker-yellow" style={{ transform: 'rotate(1deg)' }}>
              TF-IDF SEMANTIC CLUSTERS
            </span>
            <span style={{
              fontFamily: 'Space Mono, monospace',
              fontSize: '0.72rem',
              color: 'var(--text-secondary, #64748b)',
              fontWeight: 700
            }}>
              {themes.length} ACTIVE CLUSTERS DETECTED
            </span>
          </div>

          <h1 className="font-bebas" style={{
            fontSize: 'clamp(2.2rem, 3.8vw, 3.2rem)',
            letterSpacing: '0.04em',
            color: 'var(--text-main, #121212)',
            margin: '0 0 6px 0',
            lineHeight: 1
          }}>
            AI THEME CLUSTERING & PROBLEM EXTRACTION
          </h1>
          <p style={{
            margin: 0,
            fontSize: '0.88rem',
            color: 'var(--text-secondary, #4b5563)',
            maxWidth: '750px',
            lineHeight: 1.5,
            fontWeight: 500
          }}>
            Autonomous NLP engine groups unstructured customer complaints and feature requests into high-signal problem themes, calculating customer tier gravity and ARR risk.
          </p>
        </div>

        <div>
          <button
            className="retro-btn-brutalist"
            style={{
              background: '#B8F065',
              color: '#0a0d14',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '12px 22px',
              fontSize: '1rem',
              fontWeight: 900
            }}
            onClick={handleRunClustering}
            disabled={isClustering}
          >
            <Sparkles size={16} className={isClustering ? 'indicator-dot pulse' : ''} />
            <span className="font-bebas" style={{ letterSpacing: '0.04em' }}>
              {isClustering ? 'CLUSTERING FEEDBACK POOL...' : 'RUN THEME EXTRACTION'}
            </span>
          </button>
        </div>
      </div>

      {/* Toast Notification */}
      {clusterToast && (
        <div style={{
          background: 'var(--bg-card, #ffffff)',
          border: '2.5px solid var(--border-color, #121212)',
          borderRadius: '10px',
          boxShadow: '3px 3px 0px var(--border-color, #121212)',
          padding: '12px 18px',
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          color: 'var(--text-main, #121212)'
        }}>
          <CheckCircle2 size={18} color="#10b981" />
          <span style={{ fontSize: '0.88rem', fontWeight: 700, fontFamily: 'Space Mono, monospace' }}>
            {clusterToast}
          </span>
        </div>
      )}

      {/* Filter Tabs in Brutalist Style */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '24px', alignItems: 'center', flexWrap: 'wrap' }}>
        <span style={{
          fontSize: '0.78rem',
          fontFamily: 'Space Mono, monospace',
          color: 'var(--text-secondary, #64748b)',
          textTransform: 'uppercase',
          fontWeight: 700,
          marginRight: '4px'
        }}>
          Filter Severity:
        </span>
        {['All', 'Critical', 'High', 'Medium'].map(sev => {
          const isActive = severityFilter === sev;
          return (
            <button
              key={sev}
              className="retro-btn-brutalist"
              onClick={() => setSeverityFilter(sev)}
              style={{
                background: isActive ? '#E85A37' : 'var(--bg-card, #ffffff)',
                color: isActive ? '#ffffff' : 'var(--text-main, #121212)',
                padding: '6px 14px',
                fontSize: '0.82rem',
                fontWeight: 800,
                boxShadow: isActive ? '2px 2px 0px var(--border-color, #121212)' : '2px 2px 0px var(--border-color, #121212)'
              }}
            >
              <span className="font-bebas" style={{ letterSpacing: '0.04em', fontSize: '0.95rem' }}>
                {sev.toUpperCase()}
              </span>
            </button>
          );
        })}
      </div>

      {/* Theme Cards Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: filteredThemes.length === 0 ? '1fr' : 'repeat(auto-fill, minmax(420px, 1fr))',
        gap: '24px'
      }}>
        {filteredThemes.length === 0 ? (
          <div className="ref-card" style={{
            padding: '64px 24px',
            textAlign: 'center',
            gridColumn: '1 / -1',
            background: 'var(--bg-card, #ffffff)'
          }}>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '12px',
              background: '#B8F065',
              border: '2.5px solid var(--border-color, #121212)',
              boxShadow: '3px 3px 0px var(--border-color, #121212)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px'
            }}>
              <Layers size={32} color="#0a0d14" />
            </div>
            <h3 className="font-bebas" style={{
              fontSize: '1.8rem',
              letterSpacing: '0.04em',
              margin: '0 0 8px',
              color: 'var(--text-main, #121212)'
            }}>
              NO THEMES EXTRACTED YET
            </h3>
            <p style={{
              margin: '0 auto 24px',
              fontSize: '0.88rem',
              color: 'var(--text-secondary, #64748b)',
              maxWidth: '520px',
              lineHeight: 1.5
            }}>
              Ingest customer feedback tickets from the Customer Voice Portal or CSV Importer, then click <strong>"Run Theme Extraction"</strong> to cluster problems and extract high-signal themes using CrewAI.
            </p>
            <button
              className="retro-btn-brutalist"
              style={{
                background: '#B8F065',
                color: '#0a0d14',
                padding: '10px 20px',
                fontWeight: 900
              }}
              onClick={handleRunClustering}
            >
              <span className="font-bebas" style={{ letterSpacing: '0.04em', fontSize: '1.05rem' }}>
                TRIGGER CREWAI CLUSTERING
              </span>
            </button>
          </div>
        ) : (
          filteredThemes.map(theme => {
            const isCritical = theme.severity === 'critical';
            const isHigh = theme.severity === 'high';
            const severityColor = isCritical ? '#ef4444' : isHigh ? '#f59e0b' : '#3b82f6';

            return (
              <div
                key={theme.theme_id}
                className="ref-card"
                style={{
                  background: 'var(--bg-card, #ffffff)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  padding: '24px'
                }}
              >
                <div>
                  {/* Card Header Badges */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '14px',
                    paddingBottom: '10px',
                    borderBottom: '2px solid var(--border-color, #121212)'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{
                        fontFamily: 'Space Mono, monospace',
                        fontWeight: 900,
                        fontSize: '0.82rem',
                        color: 'var(--text-main, #121212)',
                        background: 'var(--bg-surface, #f8fafc)',
                        border: '1.5px solid var(--border-color, #121212)',
                        borderRadius: '4px',
                        padding: '2px 8px'
                      }}>
                        {theme.theme_id}
                      </span>
                      <span style={{
                        fontFamily: 'Space Mono, monospace',
                        fontWeight: 900,
                        fontSize: '0.72rem',
                        padding: '3px 8px',
                        borderRadius: '4px',
                        background: severityColor,
                        color: '#ffffff',
                        border: '1.5px solid var(--border-color, #121212)',
                        boxShadow: '1.5px 1.5px 0px var(--border-color, #121212)'
                      }}>
                        {theme.severity.toUpperCase()}
                      </span>
                    </div>
                    <span style={{
                      fontFamily: 'Space Mono, monospace',
                      fontSize: '0.72rem',
                      color: 'var(--text-secondary, #64748b)',
                      fontWeight: 700
                    }}>
                      {theme.category}
                    </span>
                  </div>

                  {/* Title & Description */}
                  <h3 className="font-bebas" style={{
                    fontSize: '1.5rem',
                    letterSpacing: '0.04em',
                    marginBottom: '8px',
                    lineHeight: 1.2,
                    color: 'var(--text-main, #121212)'
                  }}>
                    {theme.title}
                  </h3>
                  <p style={{
                    fontSize: '0.86rem',
                    color: 'var(--text-secondary, #4b5563)',
                    marginBottom: '18px',
                    lineHeight: 1.5,
                    fontWeight: 500
                  }}>
                    {theme.description}
                  </p>

                  {/* Customer Gravity Stats */}
                  <div style={{
                    background: 'var(--bg-surface, #f8fafc)',
                    border: '2px solid var(--border-color, #121212)',
                    borderRadius: '8px',
                    padding: '12px 14px',
                    marginBottom: '16px',
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '12px',
                    boxShadow: '2px 2px 0px var(--border-color, #121212)'
                  }}>
                    <div>
                      <div style={{
                        fontSize: '0.7rem',
                        fontFamily: 'Space Mono, monospace',
                        color: 'var(--text-secondary, #64748b)',
                        textTransform: 'uppercase',
                        fontWeight: 700
                      }}>
                        Associated Tickets
                      </div>
                      <div style={{
                        fontSize: '1.1rem',
                        fontWeight: 900,
                        fontFamily: 'Space Mono, monospace',
                        marginTop: '2px',
                        color: 'var(--text-main, #121212)'
                      }}>
                        {theme.feedback_count} tickets
                      </div>
                    </div>
                    <div>
                      <div style={{
                        fontSize: '0.7rem',
                        fontFamily: 'Space Mono, monospace',
                        color: 'var(--text-secondary, #64748b)',
                        textTransform: 'uppercase',
                        fontWeight: 700
                      }}>
                        Enterprise Weight
                      </div>
                      <div style={{
                        fontSize: '1.1rem',
                        fontWeight: 900,
                        fontFamily: 'Space Mono, monospace',
                        marginTop: '2px',
                        color: theme.enterprise_count > 0 ? '#8b5cf6' : 'var(--text-main, #121212)'
                      }}>
                        {theme.enterprise_count} Enterprise
                      </div>
                    </div>
                  </div>

                  {/* Representative Customer Verbatims */}
                  {theme.representative_feedback && theme.representative_feedback.length > 0 && (
                    <div style={{ marginBottom: '18px' }}>
                      <span style={{
                        fontSize: '0.72rem',
                        textTransform: 'uppercase',
                        letterSpacing: '0.04em',
                        fontFamily: 'Space Mono, monospace',
                        color: 'var(--text-secondary, #64748b)',
                        fontWeight: 800,
                        display: 'block',
                        marginBottom: '6px'
                      }}>
                        Customer Verbatim Quotes
                      </span>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {theme.representative_feedback.map((quote, idx) => (
                          <div
                            key={idx}
                            style={{
                              fontSize: '0.8rem',
                              color: 'var(--text-main, #121212)',
                              background: 'var(--bg-surface, #f8fafc)',
                              borderLeft: '3px solid #E85A37',
                              borderTop: '1px solid var(--border-color, #121212)',
                              borderRight: '1px solid var(--border-color, #121212)',
                              borderBottom: '1px solid var(--border-color, #121212)',
                              borderRadius: '0 6px 6px 0',
                              padding: '8px 12px',
                              fontStyle: 'italic',
                              lineHeight: 1.45
                            }}
                          >
                            "{quote}"
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* AI Recommendation */}
                  <div style={{
                    padding: '12px 14px',
                    background: 'var(--bg-surface, #f8fafc)',
                    borderRadius: '8px',
                    border: '2px dashed var(--border-color, #121212)',
                    marginBottom: '20px'
                  }}>
                    <span style={{
                      fontSize: '0.7rem',
                      fontFamily: 'Space Mono, monospace',
                      color: '#E85A37',
                      fontWeight: 900,
                      display: 'block',
                      marginBottom: '4px',
                      textTransform: 'uppercase'
                    }}>
                      ⚡ AI ACTION RECOMMENDATION
                    </span>
                    <span style={{ fontSize: '0.82rem', color: 'var(--text-main, #121212)', fontWeight: 600, lineHeight: 1.45 }}>
                      {theme.suggested_action}
                    </span>
                  </div>
                </div>

                {/* Action Buttons in Brutalist Style */}
                <div style={{
                  display: 'flex',
                  gap: '12px',
                  paddingTop: '16px',
                  borderTop: '2px solid var(--border-color, #121212)'
                }}>
                  <button
                    className="retro-btn-brutalist"
                    style={{
                      flex: 1,
                      background: 'var(--bg-card, #ffffff)',
                      color: 'var(--text-main, #121212)',
                      padding: '8px 12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px'
                    }}
                    onClick={() => onSynthesizeToFeature(theme)}
                  >
                    <SlidersHorizontal size={14} />
                    <span className="font-bebas" style={{ letterSpacing: '0.04em', fontSize: '0.92rem' }}>
                      SYNTHESIZE FEATURE
                    </span>
                  </button>
                  <button
                    className="retro-btn-brutalist"
                    style={{
                      flex: 1,
                      background: '#B8F065',
                      color: '#0a0d14',
                      padding: '8px 12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px'
                    }}
                    onClick={() => onGeneratePRDFromTheme(theme)}
                  >
                    <FileText size={14} />
                    <span className="font-bebas" style={{ letterSpacing: '0.04em', fontSize: '0.92rem' }}>
                      DRAFT PRD SPEC
                    </span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
