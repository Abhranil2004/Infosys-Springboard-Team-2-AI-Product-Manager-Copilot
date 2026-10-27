import React, { useState, useEffect } from 'react';
import { Search, LayoutDashboard, MessageSquareQuote, Layers, SlidersHorizontal, FileText, Kanban, ArrowRight } from 'lucide-react';
import { FeatureItem, ThemeItem } from '../types';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (tab: string) => void;
  onSelectFeature?: (feature: FeatureItem) => void;
  onSelectTheme?: (theme: ThemeItem) => void;
  features: FeatureItem[];
  themes: ThemeItem[];
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onNavigate,
  onSelectFeature,
  onSelectTheme,
  features,
  themes
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const filteredFeatures = features.filter(f => 
    f.title.toLowerCase().includes(query.toLowerCase()) || 
    f.description.toLowerCase().includes(query.toLowerCase())
  );

  const filteredThemes = themes.filter(t => 
    t.title.toLowerCase().includes(query.toLowerCase()) ||
    t.description.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div 
        className="modal-content" 
        onClick={e => e.stopPropagation()}
        style={{ maxWidth: '580px', maxHeight: '520px', overflow: 'hidden' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', padding: '16px 20px', borderBottom: '1px solid var(--border-subtle)', gap: '12px' }}>
          <Search size={18} style={{ color: 'var(--text-muted)' }} />
          <input
            type="text"
            placeholder="Type a command, search features, themes, or specs..."
            autoFocus
            value={query}
            onChange={e => setQuery(e.target.value)}
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: 'var(--text-main)',
              fontSize: '0.96rem',
              fontFamily: 'var(--font-sans)'
            }}
          />
          <kbd>ESC</kbd>
        </div>

        <div style={{ padding: '12px 16px', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Quick Page Navigation */}
          <div>
            <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', fontWeight: 600, padding: '4px 8px' }}>
              Navigation
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <button 
                className="btn btn-ghost" 
                style={{ width: '100%', justifyContent: 'space-between', padding: '8px 12px', fontSize: '0.85rem' }}
                onClick={() => { onNavigate('dashboard'); onClose(); }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <LayoutDashboard size={16} />
                  <span>Executive Insights Dashboard</span>
                </div>
                <ArrowRight size={14} style={{ color: 'var(--text-muted)' }} />
              </button>

              <button 
                className="btn btn-ghost" 
                style={{ width: '100%', justifyContent: 'space-between', padding: '8px 12px', fontSize: '0.85rem' }}
                onClick={() => { onNavigate('feedback'); onClose(); }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <MessageSquareQuote size={16} />
                  <span>Customer Feedback Stream & Ingestion</span>
                </div>
                <ArrowRight size={14} style={{ color: 'var(--text-muted)' }} />
              </button>

              <button 
                className="btn btn-ghost" 
                style={{ width: '100%', justifyContent: 'space-between', padding: '8px 12px', fontSize: '0.85rem' }}
                onClick={() => { onNavigate('themes'); onClose(); }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Layers size={16} />
                  <span>AI Extracted Theme Clusters</span>
                </div>
                <ArrowRight size={14} style={{ color: 'var(--text-muted)' }} />
              </button>

              <button 
                className="btn btn-ghost" 
                style={{ width: '100%', justifyContent: 'space-between', padding: '8px 12px', fontSize: '0.85rem' }}
                onClick={() => { onNavigate('prioritization'); onClose(); }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <SlidersHorizontal size={16} />
                  <span>RICE Scoring & Prioritization Matrix</span>
                </div>
                <ArrowRight size={14} style={{ color: 'var(--text-muted)' }} />
              </button>

              <button 
                className="btn btn-ghost" 
                style={{ width: '100%', justifyContent: 'space-between', padding: '8px 12px', fontSize: '0.85rem' }}
                onClick={() => { onNavigate('prds'); onClose(); }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <FileText size={16} />
                  <span>PRD & User Story Requirements Studio</span>
                </div>
                <ArrowRight size={14} style={{ color: 'var(--text-muted)' }} />
              </button>

              <button 
                className="btn btn-ghost" 
                style={{ width: '100%', justifyContent: 'space-between', padding: '8px 12px', fontSize: '0.85rem' }}
                onClick={() => { onNavigate('roadmap'); onClose(); }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Kanban size={16} />
                  <span>Roadmap Horizons (Now / Next / Later)</span>
                </div>
                <ArrowRight size={14} style={{ color: 'var(--text-muted)' }} />
              </button>
            </div>
          </div>

          {/* Features Results */}
          {filteredFeatures.length > 0 && (
            <div>
              <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', fontWeight: 600, padding: '4px 8px' }}>
                Features ({filteredFeatures.length})
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                {filteredFeatures.map(feat => (
                  <button
                    key={feat.id}
                    className="btn btn-ghost"
                    style={{ width: '100%', justifyContent: 'space-between', padding: '8px 12px', textAlign: 'left' }}
                    onClick={() => {
                      onNavigate('prioritization');
                      onSelectFeature?.(feat);
                      onClose();
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span className="mono-id">{feat.id}</span>
                        <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>{feat.title}</span>
                      </div>
                      <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                        RICE Score: {feat.rice_score.toLocaleString()} • {feat.category}
                      </span>
                    </div>
                    <ArrowRight size={14} style={{ color: 'var(--text-muted)' }} />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Themes Results */}
          {filteredThemes.length > 0 && (
            <div>
              <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', fontWeight: 600, padding: '4px 8px' }}>
                Extracted Themes ({filteredThemes.length})
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                {filteredThemes.map(theme => (
                  <button
                    key={theme.theme_id}
                    className="btn btn-ghost"
                    style={{ width: '100%', justifyContent: 'space-between', padding: '8px 12px', textAlign: 'left' }}
                    onClick={() => {
                      onNavigate('themes');
                      onSelectTheme?.(theme);
                      onClose();
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span className="mono-id">{theme.theme_id}</span>
                        <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>{theme.title}</span>
                      </div>
                      <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                        Severity: {theme.severity.toUpperCase()} • {theme.feedback_count} tickets
                      </span>
                    </div>
                    <ArrowRight size={14} style={{ color: 'var(--text-muted)' }} />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
