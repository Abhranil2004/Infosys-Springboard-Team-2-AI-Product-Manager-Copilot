import React from 'react';
import { 
  User, 
  ChevronRight
} from 'lucide-react';
import { FeatureItem, Horizon } from '../types';
import { api } from '../services/api';

interface RoadmapPageProps {
  features: FeatureItem[];
  setFeatures: React.Dispatch<React.SetStateAction<FeatureItem[]>>;
  onNavigateToPRD: (featureId: string) => void;
}

export const RoadmapPage: React.FC<RoadmapPageProps> = ({
  features,
  setFeatures,
  onNavigateToPRD
}) => {
  const horizons: { id: Horizon; title: string; subtitle: string; badge: string; color: string; stickerBg: string }[] = [
    {
      id: 'now',
      title: 'NOW (SPRINT)',
      subtitle: 'Active Development & Q1 Releases',
      badge: 'Current Sprint',
      color: '#10b981',
      stickerBg: '#B8F065'
    },
    {
      id: 'next',
      title: 'NEXT (Q2 2026)',
      subtitle: 'Scoped for Q2 Delivery Pipeline',
      badge: 'Up Next',
      color: '#3b82f6',
      stickerBg: '#60a5fa'
    },
    {
      id: 'later',
      title: 'LATER (H2 2026)',
      subtitle: 'H2 Strategic Exploration & Backlog',
      badge: 'Backlog Horizon',
      color: '#f59e0b',
      stickerBg: '#fcd34d'
    }
  ];

  const handleMoveHorizon = (featureId: string, currentHorizon: Horizon) => {
    let nextHorizon: Horizon = 'now';
    if (currentHorizon === 'now') nextHorizon = 'next';
    else if (currentHorizon === 'next') nextHorizon = 'later';
    else if (currentHorizon === 'later') nextHorizon = 'now';

    setFeatures(prev => {
      const updated = prev.map(f => {
        if (f.id === featureId) {
          return { ...f, horizon: nextHorizon };
        }
        return f;
      });
      api.saveFeatures(updated);
      return updated;
    });
  };

  const nowCount = features.filter(f => f.horizon === 'now').length;
  const nextCount = features.filter(f => f.horizon === 'next').length;
  const laterCount = features.filter(f => f.horizon === 'later').length;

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
              AGILE SPRINT DELIVERY
            </span>
            <span className="retro-sticker-yellow" style={{ transform: 'rotate(1deg)' }}>
              HORIZON PLANNING
            </span>
            <span style={{
              fontFamily: 'Space Mono, monospace',
              fontSize: '0.72rem',
              color: 'var(--text-secondary, #64748b)',
              fontWeight: 700
            }}>
              TOTAL {features.length} FEATURES TRACKED
            </span>
          </div>

          <h1 className="font-bebas" style={{
            fontSize: 'clamp(2.2rem, 3.8vw, 3.2rem)',
            letterSpacing: '0.04em',
            color: 'var(--text-main, #121212)',
            margin: '0 0 6px 0',
            lineHeight: 1
          }}>
            STRATEGIC ROADMAP HORIZONS
          </h1>
          <p style={{
            margin: 0,
            fontSize: '0.88rem',
            color: 'var(--text-secondary, #4b5563)',
            maxWidth: '750px',
            lineHeight: 1.5,
            fontWeight: 500
          }}>
            Organize prioritized features into release horizons (Now, Next, Later). Features advance through delivery phases based on RICE score gravity and sprint capacity.
          </p>
        </div>

        {/* Horizon Quick Tally Pills */}
        <div style={{
          display: 'flex',
          gap: '10px',
          flexWrap: 'wrap',
          background: 'var(--bg-surface, #f8fafc)',
          border: '2px solid var(--border-color, #121212)',
          borderRadius: '10px',
          padding: '8px 14px',
          boxShadow: '2.5px 2.5px 0px var(--border-color, #121212)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#10b981', display: 'inline-block' }}></span>
            <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '0.76rem', fontWeight: 800, color: 'var(--text-main, #121212)' }}>
              NOW: {nowCount}
            </span>
          </div>
          <span style={{ color: 'var(--border-color, #121212)', opacity: 0.4 }}>|</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#3b82f6', display: 'inline-block' }}></span>
            <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '0.76rem', fontWeight: 800, color: 'var(--text-main, #121212)' }}>
              NEXT: {nextCount}
            </span>
          </div>
          <span style={{ color: 'var(--border-color, #121212)', opacity: 0.4 }}>|</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#f59e0b', display: 'inline-block' }}></span>
            <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '0.76rem', fontWeight: 800, color: 'var(--text-main, #121212)' }}>
              LATER: {laterCount}
            </span>
          </div>
        </div>
      </div>

      {/* ── Horizon Kanban Grid (3 Brutalist Columns) ── */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
        gap: '24px',
        alignItems: 'flex-start'
      }}>
        {horizons.map(col => {
          const colFeatures = features.filter(f => f.horizon === col.id);

          return (
            <div
              key={col.id}
              className="ref-card"
              style={{
                background: 'var(--bg-card, #ffffff)',
                border: '2.5px solid var(--border-color, #121212)',
                borderRadius: '14px',
                padding: '20px',
                boxShadow: '4px 4px 0px var(--border-color, #121212)',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px'
              }}
            >
              {/* Column Header */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingBottom: '14px',
                borderBottom: '2.5px solid var(--border-color, #121212)'
              }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <h3 className="font-bebas" style={{
                      fontSize: '1.45rem',
                      letterSpacing: '0.04em',
                      color: 'var(--text-main, #121212)',
                      margin: 0
                    }}>
                      {col.title}
                    </h3>
                    <span style={{
                      fontFamily: 'Space Mono, monospace',
                      fontSize: '0.68rem',
                      fontWeight: 800,
                      padding: '2px 8px',
                      borderRadius: '4px',
                      background: col.stickerBg,
                      color: '#0a0d14',
                      border: '1.5px solid var(--border-color, #121212)'
                    }}>
                      {col.badge}
                    </span>
                  </div>
                  <span style={{
                    fontSize: '0.75rem',
                    color: 'var(--text-secondary, #64748b)',
                    display: 'block',
                    marginTop: '2px',
                    fontWeight: 500
                  }}>
                    {col.subtitle}
                  </span>
                </div>

                <span style={{
                  fontFamily: 'Space Mono, monospace',
                  fontWeight: 900,
                  fontSize: '0.8rem',
                  padding: '3px 10px',
                  borderRadius: '6px',
                  background: 'var(--bg-surface, #f8fafc)',
                  border: '1.5px solid var(--border-color, #121212)',
                  color: 'var(--text-main, #121212)'
                }}>
                  {colFeatures.length} ITEMS
                </span>
              </div>

              {/* Cards List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {colFeatures.length === 0 ? (
                  <div style={{
                    padding: '32px 16px',
                    textAlign: 'center',
                    background: 'var(--bg-surface, #f8fafc)',
                    border: '2px dashed var(--border-color, #121212)',
                    borderRadius: '10px',
                    color: 'var(--text-secondary, #64748b)',
                    fontSize: '0.82rem',
                    fontFamily: 'Space Mono, monospace'
                  }}>
                    No features currently in {col.title}
                  </div>
                ) : colFeatures.map(feat => (
                  <div
                    key={feat.id}
                    style={{
                      background: 'var(--bg-surface, #f8fafc)',
                      border: '2px solid var(--border-color, #121212)',
                      borderRadius: '10px',
                      boxShadow: '3px 3px 0px var(--border-color, #121212)',
                      padding: '16px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '10px',
                      transition: 'transform 0.15s ease'
                    }}
                  >
                    {/* Card Top: Monospace ID and Category */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{
                        fontFamily: 'Space Mono, monospace',
                        fontWeight: 900,
                        fontSize: '0.76rem',
                        color: 'var(--text-main, #121212)',
                        background: 'var(--bg-card, #ffffff)',
                        border: '1.5px solid var(--border-color, #121212)',
                        padding: '1px 6px',
                        borderRadius: '4px'
                      }}>
                        {feat.id}
                      </span>
                      <span style={{
                        fontFamily: 'Space Mono, monospace',
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        color: 'var(--text-secondary, #64748b)'
                      }}>
                        {feat.category}
                      </span>
                    </div>

                    {/* Feature Title */}
                    <h4 className="font-bebas" style={{
                      fontSize: '1.25rem',
                      letterSpacing: '0.04em',
                      color: 'var(--text-main, #121212)',
                      margin: 0,
                      lineHeight: 1.2
                    }}>
                      {feat.title}
                    </h4>

                    {/* Description */}
                    <p style={{
                      fontSize: '0.82rem',
                      color: 'var(--text-secondary, #4b5563)',
                      margin: 0,
                      lineHeight: 1.45,
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden'
                    }}>
                      {feat.description}
                    </p>

                    {/* RICE + Effort + Quarter Metadata Tally */}
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '6px 10px',
                      background: 'var(--bg-card, #ffffff)',
                      border: '1.5px solid var(--border-color, #121212)',
                      borderRadius: '6px',
                      fontSize: '0.74rem',
                      fontFamily: 'Space Mono, monospace'
                    }}>
                      <div>
                        <span style={{ color: 'var(--text-secondary, #64748b)' }}>RICE: </span>
                        <span style={{ fontWeight: 900, color: '#10b981' }}>{feat.rice_score.toLocaleString()}</span>
                      </div>
                      <div>
                        <span style={{ color: 'var(--text-secondary, #64748b)' }}>EFFORT: </span>
                        <span style={{ fontWeight: 800, color: 'var(--text-main, #121212)' }}>{feat.effort}w</span>
                      </div>
                      <div>
                        <span style={{ color: 'var(--text-secondary, #64748b)' }}>TARGET: </span>
                        <span style={{ fontWeight: 800, color: 'var(--text-main, #121212)' }}>{feat.target_quarter}</span>
                      </div>
                    </div>

                    {/* Footer: PM Owner and Brutalist Action Buttons */}
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      paddingTop: '8px',
                      borderTop: '1.5px solid var(--border-color, #121212)'
                    }}>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px',
                        fontSize: '0.74rem',
                        color: 'var(--text-secondary, #64748b)',
                        fontFamily: 'Space Mono, monospace'
                      }}>
                        <User size={12} />
                        <span>{feat.assigned_pm}</span>
                      </div>

                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button
                          className="retro-btn-brutalist"
                          style={{
                            padding: '4px 10px',
                            fontSize: '0.75rem',
                            background: 'var(--bg-card, #ffffff)',
                            color: 'var(--text-main, #121212)',
                            boxShadow: '1.5px 1.5px 0px var(--border-color, #121212)'
                          }}
                          onClick={() => onNavigateToPRD(feat.id)}
                          title="Navigate to PRD Studio for this feature"
                        >
                          <span className="font-bebas" style={{ letterSpacing: '0.04em' }}>PRD</span>
                        </button>
                        <button
                          className="retro-btn-brutalist"
                          style={{
                            padding: '4px 10px',
                            fontSize: '0.75rem',
                            background: '#B8F065',
                            color: '#0a0d14',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '3px',
                            boxShadow: '1.5px 1.5px 0px var(--border-color, #121212)'
                          }}
                          onClick={() => handleMoveHorizon(feat.id, feat.horizon)}
                          title="Advance feature to next delivery phase"
                        >
                          <span className="font-bebas" style={{ letterSpacing: '0.04em' }}>MOVE</span>
                          <ChevronRight size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
