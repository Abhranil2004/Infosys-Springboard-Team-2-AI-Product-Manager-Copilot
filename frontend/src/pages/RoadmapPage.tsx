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
  const horizons: { id: Horizon; title: string; subtitle: string; badge: string; color: string }[] = [
    {
      id: 'now',
      title: 'Now',
      subtitle: 'Active Development & Q1 Releases',
      badge: 'Current Sprint',
      color: '#10b981'
    },
    {
      id: 'next',
      title: 'Next',
      subtitle: 'Scoped for Q2 2026 Delivery',
      badge: 'Up Next',
      color: '#6366f1'
    },
    {
      id: 'later',
      title: 'Later',
      subtitle: 'H2 2026 Strategic Exploration',
      badge: 'Backlog Horizon',
      color: '#f59e0b'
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

  return (
    <div className="page-wrapper">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Strategic Roadmap Horizons</h1>
          <p className="page-subtitle">
            Horizon-based roadmap visualization organizing prioritized backlog items into delivery phases. Click the advance icon on any card to transition phases.
          </p>
        </div>
      </div>

      {/* Horizon Columns */}
      <div className="kanban-grid">
        {horizons.map(col => {
          const colFeatures = features.filter(f => f.horizon === col.id);

          return (
            <div key={col.id} className="kanban-column">
              <div className="kanban-column-header">
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)' }}>
                      {col.title}
                    </span>
                    <span className="pill" style={{ background: `${col.color}20`, color: col.color, border: `1px solid ${col.color}50` }}>
                      {col.badge}
                    </span>
                  </div>
                  <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)', display: 'block', marginTop: '2px' }}>
                    {col.subtitle}
                  </span>
                </div>
                <span className="nav-badge" style={{ fontSize: '0.78rem' }}>
                  {colFeatures.length} items
                </span>
              </div>

              {/* Cards List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {colFeatures.map(feat => (
                  <div key={feat.id} className="kanban-card">
                    {/* Header */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span className="mono-id" style={{ fontSize: '0.72rem' }}>{feat.id}</span>
                      <span className="pill pill-pro" style={{ fontSize: '0.7rem' }}>
                        {feat.category}
                      </span>
                    </div>

                    {/* Title */}
                    <h4 style={{ fontSize: '0.92rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '6px', lineHeight: 1.4 }}>
                      {feat.title}
                    </h4>

                    {/* Description */}
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '14px', lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {feat.description}
                    </p>

                    {/* Meta stats: RICE + Effort + PM */}
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center',
                      padding: '8px 10px', 
                      background: 'var(--bg-surface)', 
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '0.75rem',
                      marginBottom: '12px'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <span style={{ color: 'var(--text-muted)' }}>RICE:</span>
                        <span style={{ fontWeight: 700, color: '#10b981' }}>{feat.rice_score.toLocaleString()}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <span style={{ color: 'var(--text-muted)' }}>Effort:</span>
                        <span style={{ fontWeight: 600 }}>{feat.effort} wks</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <span style={{ color: 'var(--text-muted)' }}>Target:</span>
                        <span style={{ fontWeight: 600 }}>{feat.target_quarter}</span>
                      </div>
                    </div>

                    {/* Footer: Owner and Advance button */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '8px', borderTop: '1px solid var(--border-subtle)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                        <User size={13} />
                        <span>{feat.assigned_pm}</span>
                      </div>

                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button 
                          className="btn btn-ghost btn-sm"
                          style={{ padding: '3px 8px', fontSize: '0.72rem' }}
                          onClick={() => onNavigateToPRD(feat.id)}
                        >
                          PRD
                        </button>
                        <button 
                          className="btn btn-secondary btn-sm"
                          style={{ padding: '3px 8px', fontSize: '0.72rem', gap: '4px' }}
                          onClick={() => handleMoveHorizon(feat.id, feat.horizon)}
                          title="Advance to next planning horizon"
                        >
                          <span>Move</span>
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
