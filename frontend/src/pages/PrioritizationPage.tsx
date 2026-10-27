import React, { useState } from 'react';
import { 
  Sparkles, 
  Plus, 
  Grid, 
  ListFilter, 
  X 
} from 'lucide-react';
import { FeatureItem, Category } from '../types';
import { api } from '../services/api';

interface PrioritizationPageProps {
  features: FeatureItem[];
  setFeatures: React.Dispatch<React.SetStateAction<FeatureItem[]>>;
  onNavigateToPRD: (featureId: string) => void;
}

export const PrioritizationPage: React.FC<PrioritizationPageProps> = ({
  features,
  setFeatures,
  onNavigateToPRD
}) => {
  const [viewMode, setViewMode] = useState<'table' | 'matrix'>('table');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // New Feature Form state
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCategory, setNewCategory] = useState<Category>('Feature Request');
  const [newReach, setNewReach] = useState(1500);
  const [newImpact, setNewImpact] = useState(3);
  const [newConfidence, setNewConfidence] = useState(0.8);
  const [newEffort, setNewEffort] = useState(3);

  // Live updater for RICE parameters
  const updateFeatureRICE = (id: string, field: 'reach' | 'impact' | 'confidence' | 'effort', value: number) => {
    setFeatures(prev => {
      const updated = prev.map(f => {
        if (f.id === id) {
          const r = field === 'reach' ? value : f.reach;
          const i = field === 'impact' ? value : f.impact;
          const c = field === 'confidence' ? value : f.confidence;
          const e = field === 'effort' ? value : f.effort;
          const newScore = Math.round((r * i * c) / Math.max(e, 0.5));
          return {
            ...f,
            [field]: value,
            rice_score: newScore
          };
        }
        return f;
      });

      // Sort by RICE score descending
      const sorted = [...updated].sort((a, b) => b.rice_score - a.rice_score);
      api.saveFeatures(sorted);
      return sorted;
    });
  };

  const handleCreateFeature = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const score = Math.round((newReach * newImpact * newConfidence) / Math.max(newEffort, 0.5));
    const newFeat: FeatureItem = {
      id: `FEAT-${Math.floor(100 + Math.random() * 900)}`,
      title: newTitle,
      description: newDesc || 'Synthesized from customer feedback items.',
      category: newCategory,
      reach: newReach,
      impact: newImpact,
      confidence: newConfidence,
      effort: newEffort,
      rice_score: score,
      status: 'backlog',
      horizon: 'next',
      target_quarter: 'Q2 2026',
      assigned_pm: 'Abhranil Dutta',
      tags: ['AI Synthesized', newCategory]
    };

    const updated = [newFeat, ...features].sort((a, b) => b.rice_score - a.rice_score);
    setFeatures(updated);
    api.saveFeatures(updated);

    setIsAddModalOpen(false);
    setNewTitle('');
    setNewDesc('');
  };

  return (
    <div className="page-wrapper">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">RICE Prioritization & Scoring Engine</h1>
          <p className="page-subtitle">
            Evaluate feature backlog items with the mathematical RICE formula: <code>(Reach × Impact × Confidence) / Effort</code>. Adjust sliders to test scenario trade-offs.
          </p>
        </div>
        <div className="page-actions">
          <div style={{ display: 'flex', background: 'var(--bg-surface)', padding: '3px', borderRadius: 'var(--radius-md)' }}>
            <button
              className={`btn btn-sm ${viewMode === 'table' ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setViewMode('table')}
            >
              <ListFilter size={14} />
              <span>Table & Sliders</span>
            </button>
            <button
              className={`btn btn-sm ${viewMode === 'matrix' ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setViewMode('matrix')}
            >
              <Grid size={14} />
              <span>2×2 Value Matrix</span>
            </button>
          </div>

          <button className="btn btn-primary" onClick={() => setIsAddModalOpen(true)}>
            <Plus size={15} />
            <span>Add Feature</span>
          </button>
        </div>
      </div>

      {/* Formula Explanation Banner */}
      <div style={{
        background: 'rgba(99, 102, 241, 0.08)',
        border: '1px solid rgba(99, 102, 241, 0.25)',
        borderRadius: 'var(--radius-lg)',
        padding: '14px 20px',
        marginBottom: '24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Sparkles size={18} style={{ color: '#818cf8' }} />
          <span style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-main)' }}>
            Interactive Scenario Planning
          </span>
          <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            Changing Reach, Impact, Confidence, or Effort dynamically re-ranks the entire backlog in real-time.
          </span>
        </div>
        <div style={{ display: 'flex', gap: '14px', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
          <span><b>Reach:</b> Users/mo</span>
          <span><b>Impact:</b> 0.5 - 5.0</span>
          <span><b>Confidence:</b> 50% - 100%</span>
          <span><b>Effort:</b> Person-weeks</span>
        </div>
      </div>

      {/* VIEW 1: Interactive Table & Sliders */}
      {viewMode === 'table' && (
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th style={{ width: '60px' }}>Rank</th>
                <th>Feature & Category</th>
                <th style={{ minWidth: '150px' }}>Reach (Users)</th>
                <th style={{ minWidth: '130px' }}>Impact (1-5)</th>
                <th style={{ minWidth: '130px' }}>Confidence (%)</th>
                <th style={{ minWidth: '130px' }}>Effort (Wks)</th>
                <th>RICE Score</th>
                <th>Horizon</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {features.map((feat, index) => (
                <tr key={feat.id}>
                  <td>
                    <span style={{ 
                      display: 'inline-flex', 
                      alignItems: 'center', 
                      justifyContent: 'center', 
                      width: '24px', 
                      height: '24px', 
                      borderRadius: '50%', 
                      background: index === 0 ? 'rgba(99, 102, 241, 0.25)' : 'var(--bg-surface)',
                      color: index === 0 ? '#818cf8' : 'var(--text-muted)',
                      fontWeight: 700,
                      fontSize: '0.76rem'
                    }}>
                      #{index + 1}
                    </span>
                  </td>
                  <td style={{ maxWidth: '280px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span className="mono-id" style={{ fontSize: '0.74rem' }}>{feat.id}</span>
                      <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-main)', marginTop: '2px' }}>
                        {feat.title}
                      </span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {feat.category} • Assigned: {feat.assigned_pm}
                      </span>
                    </div>
                  </td>

                  {/* Reach Slider */}
                  <td>
                    <div className="rice-slider-group">
                      <div className="rice-slider-header">
                        <span>{feat.reach.toLocaleString()}</span>
                      </div>
                      <input
                        type="range"
                        min="200"
                        max="8000"
                        step="100"
                        className="rice-slider"
                        value={feat.reach}
                        onChange={e => updateFeatureRICE(feat.id, 'reach', Number(e.target.value))}
                      />
                    </div>
                  </td>

                  {/* Impact Slider */}
                  <td>
                    <div className="rice-slider-group">
                      <div className="rice-slider-header">
                        <span>{feat.impact}× ({feat.impact >= 4 ? 'Massive' : feat.impact >= 2 ? 'High' : 'Low'})</span>
                      </div>
                      <input
                        type="range"
                        min="0.5"
                        max="5"
                        step="0.5"
                        className="rice-slider"
                        value={feat.impact}
                        onChange={e => updateFeatureRICE(feat.id, 'impact', Number(e.target.value))}
                      />
                    </div>
                  </td>

                  {/* Confidence Slider */}
                  <td>
                    <div className="rice-slider-group">
                      <div className="rice-slider-header">
                        <span>{Math.round(feat.confidence * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min="0.4"
                        max="1.0"
                        step="0.05"
                        className="rice-slider"
                        value={feat.confidence}
                        onChange={e => updateFeatureRICE(feat.id, 'confidence', Number(e.target.value))}
                      />
                    </div>
                  </td>

                  {/* Effort Slider */}
                  <td>
                    <div className="rice-slider-group">
                      <div className="rice-slider-header">
                        <span>{feat.effort} wks</span>
                      </div>
                      <input
                        type="range"
                        min="1"
                        max="8"
                        step="1"
                        className="rice-slider"
                        value={feat.effort}
                        onChange={e => updateFeatureRICE(feat.id, 'effort', Number(e.target.value))}
                      />
                    </div>
                  </td>

                  {/* Calculated RICE Score */}
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ 
                        fontSize: '1.15rem', 
                        fontWeight: 700, 
                        fontFamily: 'var(--font-heading)',
                        color: index === 0 ? '#10b981' : 'var(--text-main)' 
                      }}>
                        {feat.rice_score.toLocaleString()}
                      </span>
                    </div>
                  </td>

                  {/* Horizon Tag */}
                  <td>
                    <span className="pill pill-starter" style={{ textTransform: 'uppercase' }}>
                      {feat.horizon}
                    </span>
                  </td>

                  {/* View PRD Button */}
                  <td>
                    <button 
                      className="btn btn-ghost btn-sm"
                      onClick={() => onNavigateToPRD(feat.id)}
                    >
                      PRD Spec
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* VIEW 2: 2x2 Value Matrix (Impact vs Effort) */}
      {viewMode === 'matrix' && (
        <div className="card" style={{ padding: '28px' }}>
          <div style={{ marginBottom: '20px' }}>
            <h3 className="card-title">Value vs Effort 2×2 Decision Matrix</h3>
            <p className="card-subtitle">
              Features in the top-left quadrant deliver maximum ROI with minimum engineering cost.
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gridTemplateRows: '1fr 1fr',
            gap: '16px',
            minHeight: '480px'
          }}>
            {/* Quadrant 1: Quick Wins (High Impact, Low Effort) */}
            <div style={{
              background: 'rgba(16, 185, 129, 0.05)',
              border: '1px solid rgba(16, 185, 129, 0.25)',
              borderRadius: 'var(--radius-lg)',
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 700, color: '#10b981', fontSize: '0.88rem' }}>
                  QUICK WINS (High Impact, Low Effort)
                </span>
                <span className="pill pill-positive">Ship Immediately</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {features.filter(f => f.impact >= 2 && f.effort <= 3).map(f => (
                  <div key={f.id} style={{ background: 'var(--bg-card)', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ fontWeight: 600, fontSize: '0.86rem' }}>{f.title}</span>
                      <span style={{ color: '#10b981', fontWeight: 700, fontSize: '0.84rem' }}>{f.rice_score}</span>
                    </div>
                    <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>Effort: {f.effort}w • Reach: {f.reach}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Quadrant 2: Strategic Bets (High Impact, High Effort) */}
            <div style={{
              background: 'rgba(99, 102, 241, 0.05)',
              border: '1px solid rgba(99, 102, 241, 0.25)',
              borderRadius: 'var(--radius-lg)',
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 700, color: '#818cf8', fontSize: '0.88rem' }}>
                  STRATEGIC BETS (High Impact, High Effort)
                </span>
                <span className="pill pill-pro">Sprint Priority</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {features.filter(f => f.impact >= 2 && f.effort > 3).map(f => (
                  <div key={f.id} style={{ background: 'var(--bg-card)', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ fontWeight: 600, fontSize: '0.86rem' }}>{f.title}</span>
                      <span style={{ color: '#818cf8', fontWeight: 700, fontSize: '0.84rem' }}>{f.rice_score}</span>
                    </div>
                    <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>Effort: {f.effort}w • Reach: {f.reach}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Quadrant 3: Fill-ins (Low Impact, Low Effort) */}
            <div style={{
              background: 'rgba(245, 158, 11, 0.05)',
              border: '1px solid rgba(245, 158, 11, 0.25)',
              borderRadius: 'var(--radius-lg)',
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 700, color: '#f59e0b', fontSize: '0.88rem' }}>
                  FILL-INS (Low Impact, Low Effort)
                </span>
                <span className="pill pill-neutral">Buffer Work</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {features.filter(f => f.impact < 2 && f.effort <= 3).map(f => (
                  <div key={f.id} style={{ background: 'var(--bg-card)', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ fontWeight: 600, fontSize: '0.86rem' }}>{f.title}</span>
                      <span style={{ color: '#f59e0b', fontWeight: 700, fontSize: '0.84rem' }}>{f.rice_score}</span>
                    </div>
                    <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>Effort: {f.effort}w • Reach: {f.reach}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Quadrant 4: Reconsider (Low Impact, High Effort) */}
            <div style={{
              background: 'rgba(244, 63, 94, 0.05)',
              border: '1px solid rgba(244, 63, 94, 0.25)',
              borderRadius: 'var(--radius-lg)',
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 700, color: '#f43f5e', fontSize: '0.88rem' }}>
                  RECONSIDER (Low Impact, High Effort)
                </span>
                <span className="pill pill-negative">Deprioritize</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {features.filter(f => f.impact < 2 && f.effort > 3).map(f => (
                  <div key={f.id} style={{ background: 'var(--bg-card)', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ fontWeight: 600, fontSize: '0.86rem' }}>{f.title}</span>
                      <span style={{ color: '#f43f5e', fontWeight: 700, fontSize: '0.84rem' }}>{f.rice_score}</span>
                    </div>
                    <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>Effort: {f.effort}w • Reach: {f.reach}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Feature Modal */}
      {isAddModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsAddModalOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '540px' }}>
            <div style={{ padding: '20px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 600 }}>Create New Backlog Feature</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setIsAddModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateFeature} style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                  Feature Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Automated SCIM Directory Provisioning"
                  className="input-text"
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  style={{ paddingLeft: '12px' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                  Category
                </label>
                <select
                  className="select-dropdown"
                  style={{ width: '100%' }}
                  value={newCategory}
                  onChange={e => setNewCategory(e.target.value as Category)}
                >
                  <option value="Security">Security</option>
                  <option value="Performance">Performance</option>
                  <option value="Integration">Integration</option>
                  <option value="User Experience">User Experience</option>
                  <option value="Data Import">Data Import</option>
                  <option value="Mobile">Mobile</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                  Description & Context
                </label>
                <textarea
                  rows={3}
                  className="input-text"
                  placeholder="Summarize the user problem and technical proposal..."
                  value={newDesc}
                  onChange={e => setNewDesc(e.target.value)}
                  style={{ paddingLeft: '12px', resize: 'vertical' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Reach (Users/mo): {newReach}</label>
                  <input type="range" min="100" max="6000" step="100" className="rice-slider" value={newReach} onChange={e => setNewReach(Number(e.target.value))} />
                </div>
                <div>
                  <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Impact (1-5): {newImpact}</label>
                  <input type="range" min="1" max="5" step="1" className="rice-slider" value={newImpact} onChange={e => setNewImpact(Number(e.target.value))} />
                </div>
                <div>
                  <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Confidence (%): {Math.round(newConfidence * 100)}%</label>
                  <input type="range" min="0.5" max="1.0" step="0.05" className="rice-slider" value={newConfidence} onChange={e => setNewConfidence(Number(e.target.value))} />
                </div>
                <div>
                  <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Effort (Weeks): {newEffort}w</label>
                  <input type="range" min="1" max="8" step="1" className="rice-slider" value={newEffort} onChange={e => setNewEffort(Number(e.target.value))} />
                </div>
              </div>

              <div style={{ padding: '12px', background: 'var(--bg-surface)', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.84rem', fontWeight: 600 }}>Calculated RICE Score:</span>
                <span style={{ fontSize: '1.2rem', fontWeight: 700, color: '#10b981' }}>
                  {Math.round((newReach * newImpact * newConfidence) / Math.max(newEffort, 0.5)).toLocaleString()}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setIsAddModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  Save to Backlog
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
