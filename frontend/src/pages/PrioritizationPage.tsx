import React, { useState } from 'react';
import { 
  Sparkles, 
  Plus, 
  Grid, 
  ListFilter, 
  X,
  Bot,
  SlidersHorizontal,
  CheckCircle2,
  AlertTriangle,
  MessageSquareQuote,
  RefreshCw
} from 'lucide-react';
import { FeatureItem, Category, ThemeItem } from '../types';
import { FeedbackRecord } from '../utils/copilotData';
import { api } from '../services/api';

interface PrioritizationPageProps {
  features: FeatureItem[];
  setFeatures: React.Dispatch<React.SetStateAction<FeatureItem[]>>;
  onNavigateToPRD: (featureId: string) => void;
  themes?: ThemeItem[];
  feedbacks?: FeedbackRecord[];
}

export const PrioritizationPage: React.FC<PrioritizationPageProps> = ({
  features,
  setFeatures,
  onNavigateToPRD,
  themes = [],
  feedbacks = []
}) => {
  const [viewMode, setViewMode] = useState<'table' | 'matrix'>('table');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Modal Creation Mode: 'manual' or 'ai'
  const [modalMode, setModalMode] = useState<'manual' | 'ai'>('ai');

  // AI-Assisted Selection & Generation State
  const [selectedThemeId, setSelectedThemeId] = useState<string>('');
  const [selectedFeedbackId, setSelectedFeedbackId] = useState<string>('');
  const [aiIsGenerating, setAiIsGenerating] = useState<boolean>(false);
  const [aiGenerationError, setAiGenerationError] = useState<string | null>(null);
  const [aiGeneratedData, setAiGeneratedData] = useState<any | null>(null);

  // New Feature Form State (Shared by Manual and AI Review)
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newProblemStatement, setNewProblemStatement] = useState('');
  const [newCategory, setNewCategory] = useState<Category>('Feature Request');
  const [newReach, setNewReach] = useState(1500);
  const [newImpact, setNewImpact] = useState(3);
  const [newConfidence, setNewConfidence] = useState(0.8);
  const [newEffort, setNewEffort] = useState(3);

  // Evidence reasoning from AI
  const [reachReasoning, setReachReasoning] = useState('');
  const [impactReasoning, setImpactReasoning] = useState('');
  const [confidenceReasoning, setConfidenceReasoning] = useState('');
  const [effortReasoning, setEffortReasoning] = useState('');
  const [supportingFeedback, setSupportingFeedback] = useState<any[]>([]);
  const [needsManualEstimation, setNeedsManualEstimation] = useState<string[]>([]);

  // Reset Modal Form
  const resetForm = () => {
    setNewTitle('');
    setNewDesc('');
    setNewProblemStatement('');
    setNewCategory('Feature Request');
    setNewReach(1500);
    setNewImpact(3);
    setNewConfidence(0.8);
    setNewEffort(3);
    setAiGeneratedData(null);
    setAiGenerationError(null);
    setSelectedThemeId('');
    setSelectedFeedbackId('');
    setReachReasoning('');
    setImpactReasoning('');
    setConfidenceReasoning('');
    setEffortReasoning('');
    setSupportingFeedback([]);
    setNeedsManualEstimation([]);
  };

  // Open Add Modal
  const handleOpenAddModal = (mode: 'manual' | 'ai' = 'ai') => {
    resetForm();
    setModalMode(mode);
    setIsAddModalOpen(true);

    // Preselect first theme or feedback if available
    if (themes.length > 0) {
      setSelectedThemeId(themes[0].theme_id);
    } else if (feedbacks.length > 0) {
      setSelectedFeedbackId(feedbacks[0].id);
    }
  };

  // Select a theme and find related feedback
  const handleSelectTheme = (themeId: string) => {
    setSelectedThemeId(themeId);
    setSelectedFeedbackId('');
    setAiGeneratedData(null);
    const target = themes.find(t => t.theme_id === themeId);
    if (target) {
      const related = feedbacks.filter(fb => 
        fb.category?.toLowerCase() === target.category?.toLowerCase() ||
        fb.feedbackText?.toLowerCase().includes(target.title.toLowerCase().slice(0, 10))
      );
      setSupportingFeedback(related.slice(0, 4));
    }
  };

  // Trigger AI Feature Synthesis with CrewAI Agent 3
  const handleAIGenerateFeature = async () => {
    setAiIsGenerating(true);
    setAiGenerationError(null);

    const targetTheme = themes.find(t => t.theme_id === selectedThemeId);
    const targetFeedback = feedbacks.find(f => f.id === selectedFeedbackId);

    const themeTitle = targetTheme ? targetTheme.title : targetFeedback ? targetFeedback.feedbackText.slice(0, 60) : newTitle || 'Customer Feature Request';
    const themeDesc = targetTheme ? targetTheme.description : targetFeedback ? targetFeedback.feedbackText : newDesc;
    const cat = targetTheme ? targetTheme.category : targetFeedback ? targetFeedback.category : newCategory;

    // Compile real customer feedback evidence from workspace
    let samples: any[] = [];
    if (targetTheme) {
      const related = feedbacks.filter(fb => 
        fb.category?.toLowerCase() === targetTheme.category?.toLowerCase() ||
        fb.feedbackText?.toLowerCase().includes(targetTheme.title.toLowerCase().slice(0, 10))
      );
      samples = related.map(r => ({
        id: r.id,
        text: r.feedbackText,
        customer_name: r.customerName || 'Customer',
        customer_tier: (r as any).customerTier || 'Enterprise',
        rating: r.rating || 3
      }));
    } else if (targetFeedback) {
      samples = [{
        id: targetFeedback.id,
        text: targetFeedback.feedbackText,
        customer_name: targetFeedback.customerName || 'Customer',
        customer_tier: (targetFeedback as any).customerTier || 'Enterprise',
        rating: targetFeedback.rating || 3
      }];
    } else if (feedbacks.length > 0) {
      samples = feedbacks.slice(0, 4).map(r => ({
        id: r.id,
        text: r.feedbackText,
        customer_name: r.customerName || 'Customer',
        customer_tier: (r as any).customerTier || 'Enterprise',
        rating: r.rating || 3
      }));
    }

    try {
      const result = await api.synthesizeFeatureWithAI({
        theme_id: targetTheme ? targetTheme.theme_id : undefined,
        theme_title: themeTitle,
        description: themeDesc,
        category: cat,
        feedback_samples: samples,
        customer_tier: samples[0]?.customer_tier || 'Enterprise'
      });

      if (result) {
        setAiGeneratedData(result);
        setNewTitle(result.title || themeTitle);
        setNewCategory(result.category || (cat as Category) || 'Feature Request');
        setNewDesc(result.description || themeDesc);
        setNewProblemStatement(result.problem_statement || '');
        setNewReach(result.reach || 1500);
        setNewImpact(result.impact || 3);
        setNewConfidence(result.confidence || 0.8);
        setNewEffort(result.effort || 3);
        setReachReasoning(result.reach_reasoning || '');
        setImpactReasoning(result.impact_reasoning || '');
        setConfidenceReasoning(result.confidence_reasoning || '');
        setEffortReasoning(result.effort_reasoning || '');
        setSupportingFeedback(result.supporting_feedback || samples.slice(0, 4));
        setNeedsManualEstimation(result.needs_manual_estimation || []);
      }
    } catch (err: any) {
      setAiGenerationError(`⚠️ Backend Server Offline: CrewAI synthesis requires the FastAPI backend server running on http://127.0.0.1:8000. (${err?.message || 'Connection refused'})`);
    } finally {
      setAiIsGenerating(false);
    }
  };

  // Load backend features from MongoDB Atlas on mount
  React.useEffect(() => {
    async function loadBackendFeatures() {
      try {
        const backendFeats = await api.fetchBackendFeatures();
        if (backendFeats && backendFeats.length > 0) {
          setFeatures(backendFeats);
        }
      } catch {}
    }
    loadBackendFeatures();
  }, []);

  // Live updater for RICE parameters
  const updateFeatureRICE = (id: string, field: 'reach' | 'impact' | 'confidence' | 'effort', value: number) => {
    setFeatures(prev => {
      let changedFeature: any = null;
      const updated = prev.map(f => {
        if (f.id === id) {
          const r = field === 'reach' ? value : f.reach;
          const i = field === 'impact' ? value : f.impact;
          const c = field === 'confidence' ? value : f.confidence;
          const e = field === 'effort' ? value : f.effort;
          const newScore = Math.round((r * i * c) / Math.max(e, 0.5));
          changedFeature = {
            ...f,
            [field]: value,
            rice_score: newScore
          };
          return changedFeature;
        }
        return f;
      });

      // Sort by RICE score descending
      const sorted = [...updated].sort((a, b) => b.rice_score - a.rice_score);
      api.saveFeatures(sorted);
      if (changedFeature) {
        api.saveFeatureToBackend(changedFeature);
      }
      return sorted;
    });
  };

  // Save Feature (Requires explicit user confirmation)
  const handleCreateFeature = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const score = Math.round((newReach * newImpact * newConfidence) / Math.max(newEffort, 0.5));
    const newFeat: FeatureItem = {
      id: `FEAT-${Math.floor(100 + Math.random() * 900)}`,
      title: newTitle,
      description: newProblemStatement ? `${newDesc} (Problem: ${newProblemStatement})` : newDesc || 'Synthesized from customer feedback items.',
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
      tags: [modalMode === 'ai' ? 'CrewAI-Synthesized' : 'Manual Entry', newCategory]
    };

    const updated = [newFeat, ...features].sort((a, b) => b.rice_score - a.rice_score);
    setFeatures(updated);
    api.saveFeatures(updated);
    api.saveFeatureToBackend(newFeat);

    setIsAddModalOpen(false);
    resetForm();
  };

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
              CREWAI AGENT 3
            </span>
            <span className="retro-sticker-yellow" style={{ transform: 'rotate(1deg)' }}>
              VALUE VS EFFORT
            </span>
            <span style={{
              fontFamily: 'Space Mono, monospace',
              fontSize: '0.72rem',
              color: 'var(--text-secondary, #64748b)',
              fontWeight: 700
            }}>
              {features.length} FEATURES RANKED
            </span>
          </div>

          <h1 className="font-bebas" style={{
            fontSize: 'clamp(2.2rem, 3.8vw, 3.2rem)',
            letterSpacing: '0.04em',
            color: 'var(--text-main, #121212)',
            margin: '0 0 6px 0',
            lineHeight: 1
          }}>
            MATHEMATICAL RICE PRIORITIZATION ENGINE
          </h1>
          <p style={{
            margin: 0,
            fontSize: '0.88rem',
            color: 'var(--text-secondary, #4b5563)',
            maxWidth: '750px',
            lineHeight: 1.5,
            fontWeight: 500
          }}>
            Evaluate feature backlog items with the mathematical RICE formula: <code>(Reach × Impact × Confidence) / Effort</code>. Adjust interactive sliders to test trade-offs and live re-rank delivery priority.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          {/* View Mode Toggle Buttons */}
          <div style={{
            display: 'flex',
            background: 'var(--bg-surface, #f8fafc)',
            border: '2px solid var(--border-color, #121212)',
            borderRadius: '10px',
            padding: '4px',
            boxShadow: '2.5px 2.5px 0px var(--border-color, #121212)'
          }}>
            <button
              className="retro-btn-brutalist"
              onClick={() => setViewMode('table')}
              style={{
                background: viewMode === 'table' ? '#E85A37' : 'transparent',
                color: viewMode === 'table' ? '#ffffff' : 'var(--text-main, #121212)',
                border: viewMode === 'table' ? '1.5px solid var(--border-color, #121212)' : 'none',
                boxShadow: viewMode === 'table' ? '1.5px 1.5px 0px var(--border-color, #121212)' : 'none',
                padding: '6px 12px',
                fontSize: '0.85rem'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <ListFilter size={14} />
                <span className="font-bebas" style={{ letterSpacing: '0.04em' }}>TABLE & SLIDERS</span>
              </div>
            </button>
            <button
              className="retro-btn-brutalist"
              onClick={() => setViewMode('matrix')}
              style={{
                background: viewMode === 'matrix' ? '#E85A37' : 'transparent',
                color: viewMode === 'matrix' ? '#ffffff' : 'var(--text-main, #121212)',
                border: viewMode === 'matrix' ? '1.5px solid var(--border-color, #121212)' : 'none',
                boxShadow: viewMode === 'matrix' ? '1.5px 1.5px 0px var(--border-color, #121212)' : 'none',
                padding: '6px 12px',
                fontSize: '0.85rem'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Grid size={14} />
                <span className="font-bebas" style={{ letterSpacing: '0.04em' }}>2×2 MATRIX</span>
              </div>
            </button>
          </div>

          <button 
            className="retro-btn-brutalist" 
            onClick={() => handleOpenAddModal('ai')}
            style={{
              background: '#B8F065',
              color: '#0a0d14',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '10px 18px',
              fontWeight: 900
            }}
            title="Synthesize feature from customer feedback using CrewAI Agent 3"
          >
            <Sparkles size={16} />
            <span className="font-bebas" style={{ letterSpacing: '0.04em', fontSize: '1rem' }}>
              GENERATE WITH AI
            </span>
          </button>

          <button 
            className="retro-btn-brutalist" 
            onClick={() => handleOpenAddModal('manual')}
            style={{
              background: 'var(--bg-card, #ffffff)',
              color: 'var(--text-main, #121212)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '10px 16px'
            }}
            title="Manually enter feature and RICE parameters"
          >
            <Plus size={16} />
            <span className="font-bebas" style={{ letterSpacing: '0.04em', fontSize: '1rem' }}>
              MANUAL FEATURE
            </span>
          </button>
        </div>
      </div>

      {/* Formula Explanation Banner */}
      <div style={{
        background: 'var(--bg-card, #ffffff)',
        border: '2px solid var(--border-color, #121212)',
        borderRadius: '10px',
        boxShadow: '3px 3px 0px var(--border-color, #121212)',
        padding: '14px 20px',
        marginBottom: '24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Sparkles size={18} style={{ color: '#E85A37' }} />
          <span style={{ fontSize: '0.88rem', fontWeight: 800, fontFamily: 'Space Mono, monospace', color: 'var(--text-main, #121212)' }}>
            INTERACTIVE SCENARIO PLANNING:
          </span>
          <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary, #4b5563)', fontWeight: 500 }}>
            Changing Reach, Impact, Confidence, or Effort dynamically re-ranks the entire backlog in real-time.
          </span>
        </div>
        <div style={{ display: 'flex', gap: '14px', fontSize: '0.74rem', fontFamily: 'Space Mono, monospace', color: 'var(--text-secondary, #64748b)' }}>
          <span><b>REACH:</b> Users/mo</span>
          <span>•</span>
          <span><b>IMPACT:</b> 0.5 - 5.0×</span>
          <span>•</span>
          <span><b>CONFIDENCE:</b> 50% - 100%</span>
          <span>•</span>
          <span><b>EFFORT:</b> Weeks</span>
        </div>
      </div>

      {/* VIEW 1: Interactive Table & Sliders */}
      {viewMode === 'table' && (
        <div style={{
          background: 'var(--bg-card, #ffffff)',
          border: '2.5px solid var(--border-color, #121212)',
          borderRadius: '14px',
          boxShadow: '4px 4px 0px var(--border-color, #121212)',
          overflow: 'hidden',
          marginBottom: '32px'
        }}>
          <table className="table" style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#0b0f19', borderBottom: '2.5px solid var(--border-color, #121212)' }}>
                <th style={{ width: '70px', padding: '14px 16px', color: '#ffffff', fontFamily: 'Bebas Neue, sans-serif', fontSize: '1.05rem', letterSpacing: '0.04em', textAlign: 'left' }}>RANK</th>
                <th style={{ padding: '14px 16px', color: '#ffffff', fontFamily: 'Bebas Neue, sans-serif', fontSize: '1.05rem', letterSpacing: '0.04em', textAlign: 'left' }}>FEATURE & CATEGORY</th>
                <th style={{ minWidth: '150px', padding: '14px 16px', color: '#ffffff', fontFamily: 'Bebas Neue, sans-serif', fontSize: '1.05rem', letterSpacing: '0.04em', textAlign: 'left' }}>REACH (USERS)</th>
                <th style={{ minWidth: '130px', padding: '14px 16px', color: '#ffffff', fontFamily: 'Bebas Neue, sans-serif', fontSize: '1.05rem', letterSpacing: '0.04em', textAlign: 'left' }}>IMPACT (1-5)</th>
                <th style={{ minWidth: '130px', padding: '14px 16px', color: '#ffffff', fontFamily: 'Bebas Neue, sans-serif', fontSize: '1.05rem', letterSpacing: '0.04em', textAlign: 'left' }}>CONFIDENCE (%)</th>
                <th style={{ minWidth: '130px', padding: '14px 16px', color: '#ffffff', fontFamily: 'Bebas Neue, sans-serif', fontSize: '1.05rem', letterSpacing: '0.04em', textAlign: 'left' }}>EFFORT (WKS)</th>
                <th style={{ padding: '14px 16px', color: '#ffffff', fontFamily: 'Bebas Neue, sans-serif', fontSize: '1.05rem', letterSpacing: '0.04em', textAlign: 'left' }}>RICE SCORE</th>
                <th style={{ padding: '14px 16px', color: '#ffffff', fontFamily: 'Bebas Neue, sans-serif', fontSize: '1.05rem', letterSpacing: '0.04em', textAlign: 'left' }}>HORIZON</th>
                <th style={{ padding: '14px 16px', color: '#ffffff', fontFamily: 'Bebas Neue, sans-serif', fontSize: '1.05rem', letterSpacing: '0.04em', textAlign: 'center' }}>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {features.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: '64px 20px', color: 'var(--text-secondary, #64748b)' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
                      <Sparkles size={36} color="#E85A37" />
                      <span className="font-bebas" style={{ fontSize: '1.6rem', letterSpacing: '0.04em', color: 'var(--text-main, #121212)' }}>
                        NO FEATURES IN BACKLOG YET
                      </span>
                      <span style={{ fontSize: '0.86rem', maxWidth: '480px', lineHeight: 1.5, color: 'var(--text-secondary, #64748b)' }}>
                        Synthesize a feature from extracted themes or click <strong>"GENERATE WITH AI"</strong> above to evaluate Reach, Impact, Confidence, and Effort with mathematical RICE scoring.
                      </span>
                    </div>
                  </td>
                </tr>
              ) : features.map((feat, index) => (
                <tr key={feat.id} style={{
                  background: index % 2 === 0 ? 'var(--bg-card, #ffffff)' : 'var(--bg-surface, #f8fafc)',
                  borderBottom: '1.5px solid var(--border-color, #121212)'
                }}>
                  <td style={{ padding: '14px 16px' }}>
                    <span style={{
                      fontFamily: 'Space Mono, monospace',
                      fontWeight: 900,
                      fontSize: '0.85rem',
                      padding: '3px 8px',
                      borderRadius: '4px',
                      background: index === 0 ? '#E85A37' : index < 3 ? '#B8F065' : 'var(--bg-surface, #f8fafc)',
                      color: index === 0 ? '#ffffff' : '#0a0d14',
                      border: '1.5px solid var(--border-color, #121212)',
                      boxShadow: '1.5px 1.5px 0px var(--border-color, #121212)'
                    }}>
                      #{index + 1}
                    </span>
                  </td>
                  <td style={{ maxWidth: '280px', padding: '14px 16px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{
                        fontFamily: 'Space Mono, monospace',
                        fontSize: '0.74rem',
                        fontWeight: 800,
                        color: 'var(--text-main, #121212)'
                      }}>
                        {feat.id}
                      </span>
                      <span className="font-bebas" style={{
                        fontSize: '1.15rem',
                        letterSpacing: '0.03em',
                        color: 'var(--text-main, #121212)',
                        margin: '2px 0'
                      }}>
                        {feat.title}
                      </span>
                      <span style={{ fontSize: '0.74rem', color: 'var(--text-secondary, #64748b)', fontFamily: 'Space Mono, monospace' }}>
                        {feat.category} • PM: {feat.assigned_pm}
                      </span>
                    </div>
                  </td>

                  {/* Reach Slider */}
                  <td style={{ padding: '14px 16px' }}>
                    <div className="rice-slider-group">
                      <div className="rice-slider-header">
                        <span style={{ fontFamily: 'Space Mono, monospace', fontWeight: 800 }}>{feat.reach.toLocaleString()}</span>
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
                  <td style={{ padding: '14px 16px' }}>
                    <div className="rice-slider-group">
                      <div className="rice-slider-header">
                        <span style={{ fontFamily: 'Space Mono, monospace', fontWeight: 800 }}>{feat.impact}× ({feat.impact >= 4 ? 'Massive' : feat.impact >= 2 ? 'High' : 'Low'})</span>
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
                  <td style={{ padding: '14px 16px' }}>
                    <div className="rice-slider-group">
                      <div className="rice-slider-header">
                        <span style={{ fontFamily: 'Space Mono, monospace', fontWeight: 800 }}>{Math.round(feat.confidence * 100)}%</span>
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
                  <td style={{ padding: '14px 16px' }}>
                    <div className="rice-slider-group">
                      <div className="rice-slider-header">
                        <span style={{ fontFamily: 'Space Mono, monospace', fontWeight: 800 }}>{feat.effort} wks</span>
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
                  <td style={{ padding: '14px 16px' }}>
                    <span className="font-bebas" style={{
                      fontSize: '1.45rem',
                      letterSpacing: '0.04em',
                      color: index === 0 ? '#10b981' : 'var(--text-main, #121212)'
                    }}>
                      {feat.rice_score.toLocaleString()}
                    </span>
                  </td>

                  {/* Horizon Tag */}
                  <td style={{ padding: '14px 16px' }}>
                    <span style={{
                      fontFamily: 'Space Mono, monospace',
                      fontWeight: 800,
                      fontSize: '0.72rem',
                      padding: '3px 8px',
                      borderRadius: '4px',
                      border: '1.5px solid var(--border-color, #121212)',
                      background: feat.horizon === 'now' ? '#B8F065' : feat.horizon === 'next' ? '#60a5fa' : '#fcd34d',
                      color: '#0a0d14',
                      textTransform: 'uppercase'
                    }}>
                      {feat.horizon}
                    </span>
                  </td>

                  {/* View PRD Button */}
                  <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                    <button 
                      className="retro-btn-brutalist"
                      onClick={() => onNavigateToPRD(feat.id)}
                      style={{
                        padding: '4px 12px',
                        background: 'var(--bg-card, #ffffff)',
                        color: 'var(--text-main, #121212)',
                        boxShadow: '1.5px 1.5px 0px var(--border-color, #121212)'
                      }}
                    >
                      <span className="font-bebas" style={{ letterSpacing: '0.04em', fontSize: '0.9rem' }}>
                        PRD SPEC
                      </span>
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
        <div className="ref-card" style={{
          background: 'var(--bg-card, #ffffff)',
          border: '2.5px solid var(--border-color, #121212)',
          borderRadius: '14px',
          boxShadow: '4px 4px 0px var(--border-color, #121212)',
          padding: '28px',
          marginBottom: '32px'
        }}>
          <div style={{ marginBottom: '24px' }}>
            <h3 className="font-bebas" style={{
              fontSize: '1.8rem',
              letterSpacing: '0.04em',
              color: 'var(--text-main, #121212)',
              margin: '0 0 6px 0'
            }}>
              VALUE VS EFFORT 2×2 DECISION MATRIX
            </h3>
            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary, #64748b)' }}>
              Features in the top-left quadrant deliver maximum ROI with minimum engineering cost.
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gridTemplateRows: '1fr 1fr',
            gap: '20px',
            minHeight: '480px'
          }}>
            {/* Quadrant 1: Quick Wins (High Impact, Low Effort) */}
            <div style={{
              background: 'var(--bg-surface, #f8fafc)',
              border: '2px solid #10b981',
              borderRadius: '12px',
              boxShadow: '3px 3px 0px var(--border-color, #121212)',
              padding: '18px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="font-bebas" style={{ letterSpacing: '0.04em', color: '#10b981', fontSize: '1.15rem' }}>
                  QUICK WINS (HIGH IMPACT, LOW EFFORT)
                </span>
                <span style={{
                  fontFamily: 'Space Mono, monospace',
                  fontSize: '0.68rem',
                  fontWeight: 900,
                  padding: '2px 8px',
                  borderRadius: '4px',
                  background: '#B8F065',
                  color: '#0a0d14',
                  border: '1.5px solid var(--border-color, #121212)'
                }}>
                  SHIP IMMEDIATELY
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {features.filter(f => f.impact >= 2 && f.effort <= 3).length === 0 ? (
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary, #64748b)', fontStyle: 'italic', padding: '16px 0', textAlign: 'center' }}>
                    No features in this quadrant
                  </span>
                ) : features.filter(f => f.impact >= 2 && f.effort <= 3).map(f => (
                  <div key={f.id} style={{
                    background: 'var(--bg-card, #ffffff)',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1.5px solid var(--border-color, #121212)',
                    boxShadow: '2px 2px 0px var(--border-color, #121212)'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span className="font-bebas" style={{ fontSize: '1.05rem', letterSpacing: '0.03em', color: 'var(--text-main, #121212)' }}>{f.title}</span>
                      <span style={{ color: '#10b981', fontWeight: 900, fontFamily: 'Space Mono, monospace', fontSize: '0.84rem' }}>{f.rice_score}</span>
                    </div>
                    <span style={{ fontSize: '0.74rem', color: 'var(--text-secondary, #64748b)', fontFamily: 'Space Mono, monospace' }}>Effort: {f.effort}w • Reach: {f.reach}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Quadrant 2: Strategic Bets (High Impact, High Effort) */}
            <div style={{
              background: 'var(--bg-surface, #f8fafc)',
              border: '2px solid #3b82f6',
              borderRadius: '12px',
              boxShadow: '3px 3px 0px var(--border-color, #121212)',
              padding: '18px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="font-bebas" style={{ letterSpacing: '0.04em', color: '#3b82f6', fontSize: '1.15rem' }}>
                  STRATEGIC BETS (HIGH IMPACT, HIGH EFFORT)
                </span>
                <span style={{
                  fontFamily: 'Space Mono, monospace',
                  fontSize: '0.68rem',
                  fontWeight: 900,
                  padding: '2px 8px',
                  borderRadius: '4px',
                  background: '#60a5fa',
                  color: '#ffffff',
                  border: '1.5px solid var(--border-color, #121212)'
                }}>
                  SPRINT PRIORITY
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {features.filter(f => f.impact >= 2 && f.effort > 3).length === 0 ? (
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary, #64748b)', fontStyle: 'italic', padding: '16px 0', textAlign: 'center' }}>
                    No features in this quadrant
                  </span>
                ) : features.filter(f => f.impact >= 2 && f.effort > 3).map(f => (
                  <div key={f.id} style={{
                    background: 'var(--bg-card, #ffffff)',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1.5px solid var(--border-color, #121212)',
                    boxShadow: '2px 2px 0px var(--border-color, #121212)'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span className="font-bebas" style={{ fontSize: '1.05rem', letterSpacing: '0.03em', color: 'var(--text-main, #121212)' }}>{f.title}</span>
                      <span style={{ color: '#3b82f6', fontWeight: 900, fontFamily: 'Space Mono, monospace', fontSize: '0.84rem' }}>{f.rice_score}</span>
                    </div>
                    <span style={{ fontSize: '0.74rem', color: 'var(--text-secondary, #64748b)', fontFamily: 'Space Mono, monospace' }}>Effort: {f.effort}w • Reach: {f.reach}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Quadrant 3: Fill-ins (Low Impact, Low Effort) */}
            <div style={{
              background: 'var(--bg-surface, #f8fafc)',
              border: '2px solid #f59e0b',
              borderRadius: '12px',
              boxShadow: '3px 3px 0px var(--border-color, #121212)',
              padding: '18px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="font-bebas" style={{ letterSpacing: '0.04em', color: '#f59e0b', fontSize: '1.15rem' }}>
                  FILL-INS (LOW IMPACT, LOW EFFORT)
                </span>
                <span style={{
                  fontFamily: 'Space Mono, monospace',
                  fontSize: '0.68rem',
                  fontWeight: 900,
                  padding: '2px 8px',
                  borderRadius: '4px',
                  background: '#fcd34d',
                  color: '#0a0d14',
                  border: '1.5px solid var(--border-color, #121212)'
                }}>
                  BUFFER WORK
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {features.filter(f => f.impact < 2 && f.effort <= 3).length === 0 ? (
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary, #64748b)', fontStyle: 'italic', padding: '16px 0', textAlign: 'center' }}>
                    No features in this quadrant
                  </span>
                ) : features.filter(f => f.impact < 2 && f.effort <= 3).map(f => (
                  <div key={f.id} style={{
                    background: 'var(--bg-card, #ffffff)',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1.5px solid var(--border-color, #121212)',
                    boxShadow: '2px 2px 0px var(--border-color, #121212)'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span className="font-bebas" style={{ fontSize: '1.05rem', letterSpacing: '0.03em', color: 'var(--text-main, #121212)' }}>{f.title}</span>
                      <span style={{ color: '#f59e0b', fontWeight: 900, fontFamily: 'Space Mono, monospace', fontSize: '0.84rem' }}>{f.rice_score}</span>
                    </div>
                    <span style={{ fontSize: '0.74rem', color: 'var(--text-secondary, #64748b)', fontFamily: 'Space Mono, monospace' }}>Effort: {f.effort}w • Reach: {f.reach}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Quadrant 4: Reconsider (Low Impact, High Effort) */}
            <div style={{
              background: 'var(--bg-surface, #f8fafc)',
              border: '2px solid #ef4444',
              borderRadius: '12px',
              boxShadow: '3px 3px 0px var(--border-color, #121212)',
              padding: '18px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="font-bebas" style={{ letterSpacing: '0.04em', color: '#ef4444', fontSize: '1.15rem' }}>
                  RECONSIDER (LOW IMPACT, HIGH EFFORT)
                </span>
                <span style={{
                  fontFamily: 'Space Mono, monospace',
                  fontSize: '0.68rem',
                  fontWeight: 900,
                  padding: '2px 8px',
                  borderRadius: '4px',
                  background: '#ef4444',
                  color: '#ffffff',
                  border: '1.5px solid var(--border-color, #121212)'
                }}>
                  DEPRIORITIZE
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {features.filter(f => f.impact < 2 && f.effort > 3).length === 0 ? (
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary, #64748b)', fontStyle: 'italic', padding: '16px 0', textAlign: 'center' }}>
                    No features in this quadrant
                  </span>
                ) : features.filter(f => f.impact < 2 && f.effort > 3).map(f => (
                  <div key={f.id} style={{
                    background: 'var(--bg-card, #ffffff)',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1.5px solid var(--border-color, #121212)',
                    boxShadow: '2px 2px 0px var(--border-color, #121212)'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span className="font-bebas" style={{ fontSize: '1.05rem', letterSpacing: '0.03em', color: 'var(--text-main, #121212)' }}>{f.title}</span>
                      <span style={{ color: '#ef4444', fontWeight: 900, fontFamily: 'Space Mono, monospace', fontSize: '0.84rem' }}>{f.rice_score}</span>
                    </div>
                    <span style={{ fontSize: '0.74rem', color: 'var(--text-secondary, #64748b)', fontFamily: 'Space Mono, monospace' }}>Effort: {f.effort}w • Reach: {f.reach}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Feature Modal (Dual Mode: Manual & AI-Assisted) */}
      {isAddModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsAddModalOpen(false)}>
          <div 
            className="modal-content" 
            onClick={e => e.stopPropagation()} 
            style={{ 
              maxWidth: modalMode === 'ai' ? '760px' : '560px',
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto',
              borderRadius: '14px',
              border: '2.5px solid var(--border-color, #121212)',
              boxShadow: '6px 6px 0px var(--border-color, #121212)',
              background: 'var(--bg-card, #ffffff)',
              transition: 'all 200ms ease'
            }}
          >
            {/* Modal Header & Method Switcher */}
            <div style={{ 
              padding: '18px 22px', 
              borderBottom: '2px solid var(--border-color, #121212)', 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
              background: 'var(--bg-card, #ffffff)'
            }}>
              <div>
                <h3 className="font-bebas" style={{ fontSize: '1.45rem', letterSpacing: '0.04em', color: 'var(--text-main, #121212)', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {modalMode === 'ai' ? (
                    <>
                      <Sparkles size={18} color="#E85A37" />
                      <span>AI-ASSISTED FEATURE SYNTHESIS</span>
                    </>
                  ) : (
                    <>
                      <SlidersHorizontal size={18} color="#B8F065" />
                      <span>MANUAL FEATURE CREATION</span>
                    </>
                  )}
                </h3>
                <p style={{ fontSize: '0.76rem', color: 'var(--text-secondary, #64748b)', margin: '2px 0 0 0', fontFamily: 'Space Mono, monospace' }}>
                  {modalMode === 'ai' 
                    ? 'Ground RICE parameters in customer feedback using CrewAI Agent 3' 
                    : 'Manually specify title, scope, and RICE dimensions'}
                </p>
              </div>

              {/* Mode Toggle Pills */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <div style={{
                  display: 'flex',
                  background: 'var(--bg-surface, #f8fafc)',
                  border: '1.5px solid var(--border-color, #121212)',
                  padding: '3px',
                  borderRadius: '8px'
                }}>
                  <button
                    type="button"
                    onClick={() => setModalMode('ai')}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px',
                      padding: '5px 12px',
                      borderRadius: '6px',
                      fontSize: '0.78rem',
                      fontWeight: 800,
                      border: modalMode === 'ai' ? '1.5px solid var(--border-color, #121212)' : 'none',
                      cursor: 'pointer',
                      background: modalMode === 'ai' ? '#B8F065' : 'transparent',
                      color: modalMode === 'ai' ? '#0a0d14' : 'var(--text-secondary, #64748b)'
                    }}
                  >
                    <Sparkles size={12} />
                    <span className="font-bebas" style={{ letterSpacing: '0.03em' }}>AI-ASSISTED</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setModalMode('manual')}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px',
                      padding: '5px 12px',
                      borderRadius: '6px',
                      fontSize: '0.78rem',
                      fontWeight: 800,
                      border: modalMode === 'manual' ? '1.5px solid var(--border-color, #121212)' : 'none',
                      cursor: 'pointer',
                      background: modalMode === 'manual' ? '#E85A37' : 'transparent',
                      color: modalMode === 'manual' ? '#ffffff' : 'var(--text-secondary, #64748b)'
                    }}
                  >
                    <SlidersHorizontal size={12} />
                    <span className="font-bebas" style={{ letterSpacing: '0.03em' }}>MANUAL</span>
                  </button>
                </div>

                <button 
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  style={{
                    background: 'transparent',
                    border: '1.5px solid var(--border-color, #121212)',
                    borderRadius: '6px',
                    padding: '4px',
                    cursor: 'pointer',
                    color: 'var(--text-main, #121212)'
                  }}
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* ── METHOD 1: AI-ASSISTED CREATION ── */}
            {modalMode === 'ai' && (
              <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
                
                {/* Step 1: Select Evidence Source (Theme or Feedback) */}
                {!aiGeneratedData ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{
                      padding: '12px 14px',
                      borderRadius: '10px',
                      background: 'rgba(99, 102, 241, 0.08)',
                      border: '1px solid rgba(99, 102, 241, 0.25)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px'
                    }}>
                      <Bot size={20} color="#818cf8" style={{ flexShrink: 0 }} />
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                        Select an existing <strong>Problem Theme</strong> or <strong>Customer Request</strong>. 
                        CrewAI Agent 3 (Principal Feature Prioritisation Strategist) will analyze the actual customer feedback 
                        and estimate Reach, Impact, Confidence, and Effort with full reasoning.
                      </div>
                    </div>

                    {/* Source Selector 1: Themes from Themes & Clusters */}
                    <div>
                      <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-main)', display: 'block', marginBottom: '6px' }}>
                        Option A: Select from Problem Themes & Clusters
                      </label>
                      {themes.length > 0 ? (
                        <select
                          className="select-dropdown"
                          style={{ width: '100%', padding: '9px 12px', fontSize: '0.84rem' }}
                          value={selectedThemeId}
                          onChange={e => handleSelectTheme(e.target.value)}
                        >
                          <option value="">-- Choose an Extracted Theme --</option>
                          {themes.map(t => (
                            <option key={t.theme_id} value={t.theme_id}>
                              [{t.theme_id}] {t.title} ({t.category} • {t.severity.toUpperCase()})
                            </option>
                          ))}
                        </select>
                      ) : (
                        <div style={{ padding: '8px 12px', borderRadius: '8px', background: 'var(--bg-surface)', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          No themes extracted yet. Ingest feedback and run Theme Extraction, or select a raw ticket below.
                        </div>
                      )}
                    </div>

                    {/* Source Selector 2: Raw Customer Feedback Tickets */}
                    <div>
                      <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-main)', display: 'block', marginBottom: '6px' }}>
                        Option B: Or Select from Customer Feedback Backlog
                      </label>
                      {feedbacks.length > 0 ? (
                        <select
                          className="select-dropdown"
                          style={{ width: '100%', padding: '9px 12px', fontSize: '0.84rem' }}
                          value={selectedFeedbackId}
                          onChange={e => {
                            setSelectedFeedbackId(e.target.value);
                            setSelectedThemeId('');
                            setAiGeneratedData(null);
                          }}
                        >
                          <option value="">-- Choose a Specific Customer Ticket --</option>
                          {feedbacks.map(f => (
                            <option key={f.id} value={f.id}>
                              [{f.id}] {f.customerName || 'Customer'} ({f.category}) - "{f.feedbackText.slice(0, 60)}..."
                            </option>
                          ))}
                        </select>
                      ) : (
                        <div style={{ padding: '8px 12px', borderRadius: '8px', background: 'var(--bg-surface)', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          No feedback tickets in workspace yet. Ingest tickets via Customer Portal or CSV Importer.
                        </div>
                      )}
                    </div>

                    {/* Evidence Preview */}
                    {(selectedThemeId || selectedFeedbackId) && (
                      <div style={{
                        padding: '12px',
                        borderRadius: '8px',
                        background: 'var(--bg-surface)',
                        border: '1px solid var(--border-subtle)',
                        fontSize: '0.78rem'
                      }}>
                        <div style={{ fontWeight: 600, color: 'var(--text-main)', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <MessageSquareQuote size={14} color="var(--accent-primary)" />
                          <span>Customer Feedback Evidence to Analyze:</span>
                        </div>
                        {selectedThemeId && (
                          <div style={{ color: 'var(--text-secondary)' }}>
                            Selected Theme: <strong>{themes.find(t => t.theme_id === selectedThemeId)?.title}</strong>
                            <p style={{ margin: '4px 0 0 0', color: 'var(--text-muted)' }}>
                              {themes.find(t => t.theme_id === selectedThemeId)?.description}
                            </p>
                          </div>
                        )}
                        {selectedFeedbackId && (
                          <div style={{ color: 'var(--text-secondary)' }}>
                            Ticket [{selectedFeedbackId}]: "{feedbacks.find(f => f.id === selectedFeedbackId)?.feedbackText}"
                          </div>
                        )}
                      </div>
                    )}

                    {aiGenerationError && (
                      <div style={{ padding: '10px 14px', borderRadius: '8px', background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <AlertTriangle size={15} />
                        <span>{aiGenerationError}</span>
                      </div>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => setIsAddModalOpen(false)}>
                        Cancel
                      </button>
                      <button 
                        type="button" 
                        className="btn btn-primary btn-sm"
                        disabled={aiIsGenerating || (!selectedThemeId && !selectedFeedbackId && themes.length === 0 && feedbacks.length === 0)}
                        onClick={handleAIGenerateFeature}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                          color: '#ffffff',
                          border: 'none',
                          padding: '8px 16px',
                          fontWeight: 600
                        }}
                      >
                        {aiIsGenerating ? (
                          <>
                            <RefreshCw size={14} className="spin" />
                            <span>Analyzing Evidence with Agent 3...</span>
                          </>
                        ) : (
                          <>
                            <Sparkles size={14} />
                            <span>Analyze Evidence & Propose Feature</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Step 2: Review, Edit & Approve AI-Generated Feature */
                  <form onSubmit={handleCreateFeature} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    
                    {/* Agent Identification Badge */}
                    <div style={{
                      padding: '12px 14px',
                      borderRadius: '10px',
                      background: 'rgba(16, 185, 129, 0.08)',
                      border: '1px solid rgba(16, 185, 129, 0.25)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '8px'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <CheckCircle2 size={16} color="#10b981" />
                        <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-main)' }}>
                          Feature & RICE Parameters Synthesized by CrewAI Agent 3
                        </span>
                      </div>
                      <span className="pill pill-positive" style={{ fontSize: '0.68rem' }}>
                        Review & Edit Mode
                      </span>
                    </div>

                    {/* Title & Category Row */}
                    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '12px' }}>
                      <div>
                        <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                          Feature Title (Editable)
                        </label>
                        <input
                          type="text"
                          required
                          className="input-text"
                          value={newTitle}
                          onChange={e => setNewTitle(e.target.value)}
                          style={{ paddingLeft: '12px', width: '100%' }}
                        />
                      </div>

                      <div>
                        <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                          Category
                        </label>
                        <select
                          className="select-dropdown"
                          style={{ width: '100%', padding: '9px 12px' }}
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
                    </div>

                    {/* Description & Technical Context */}
                    <div>
                      <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                        Description & Technical Proposal (Editable)
                      </label>
                      <textarea
                        rows={2}
                        className="input-text"
                        value={newDesc}
                        onChange={e => setNewDesc(e.target.value)}
                        style={{ paddingLeft: '12px', resize: 'vertical', width: '100%' }}
                      />
                    </div>

                    {/* Problem Statement */}
                    {newProblemStatement && (
                      <div>
                        <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                          Target Problem Solved (Derived from Customer Tickets)
                        </label>
                        <textarea
                          rows={2}
                          className="input-text"
                          value={newProblemStatement}
                          onChange={e => setNewProblemStatement(e.target.value)}
                          style={{ paddingLeft: '12px', resize: 'vertical', width: '100%', background: 'var(--bg-surface)' }}
                        />
                      </div>
                    )}

                    {/* 4 RICE Parameter Cards with Evidence Reasoning */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                      
                      {/* 1. Reach Card */}
                      <div style={{ padding: '12px', borderRadius: '10px', background: 'var(--bg-card)', border: '1px solid var(--border-subtle)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                          <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-main)' }}>Reach (Users/mo)</span>
                          <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--accent-primary)' }}>{newReach.toLocaleString()}</span>
                        </div>
                        <input type="range" min="200" max="8000" step="100" className="rice-slider" value={newReach} onChange={e => setNewReach(Number(e.target.value))} />
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '6px', lineHeight: 1.35 }}>
                          {reachReasoning ? (
                            <span><strong>Evidence Reasoning:</strong> {reachReasoning}</span>
                          ) : (
                            <span>Estimated monthly customer accounts and active users impacted.</span>
                          )}
                        </div>
                        {needsManualEstimation.includes('reach') && (
                          <span className="pill pill-negative" style={{ fontSize: '0.65rem', marginTop: '4px', display: 'inline-block' }}>
                            Needs manual estimation
                          </span>
                        )}
                      </div>

                      {/* 2. Impact Card */}
                      <div style={{ padding: '12px', borderRadius: '10px', background: 'var(--bg-card)', border: '1px solid var(--border-subtle)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                          <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-main)' }}>Impact (0.5× - 5.0×)</span>
                          <span style={{ fontSize: '0.9rem', fontWeight: 700, color: '#10b981' }}>{newImpact}× ({newImpact >= 4 ? 'Massive' : newImpact >= 3 ? 'High' : 'Medium'})</span>
                        </div>
                        <input type="range" min="0.5" max="5.0" step="0.5" className="rice-slider" value={newImpact} onChange={e => setNewImpact(Number(e.target.value))} />
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '6px', lineHeight: 1.35 }}>
                          {impactReasoning ? (
                            <span><strong>Evidence Reasoning:</strong> {impactReasoning}</span>
                          ) : (
                            <span>Severity score evaluated from ticket sentiment and blockers.</span>
                          )}
                        </div>
                      </div>

                      {/* 3. Confidence Card */}
                      <div style={{ padding: '12px', borderRadius: '10px', background: 'var(--bg-card)', border: '1px solid var(--border-subtle)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                          <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-main)' }}>Confidence (%)</span>
                          <span style={{ fontSize: '0.9rem', fontWeight: 700, color: '#818cf8' }}>{Math.round(newConfidence * 100)}%</span>
                        </div>
                        <input type="range" min="0.4" max="1.0" step="0.05" className="rice-slider" value={newConfidence} onChange={e => setNewConfidence(Number(e.target.value))} />
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '6px', lineHeight: 1.35 }}>
                          {confidenceReasoning ? (
                            <span><strong>Evidence Reasoning:</strong> {confidenceReasoning}</span>
                          ) : (
                            <span>Confidence level backed by customer feedback volume and verbatim quotes.</span>
                          )}
                        </div>
                      </div>

                      {/* 4. Effort Card */}
                      <div style={{ padding: '12px', borderRadius: '10px', background: 'var(--bg-card)', border: '1px solid var(--border-subtle)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                          <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-main)' }}>Effort (Person-Weeks)</span>
                          <span style={{ fontSize: '0.9rem', fontWeight: 700, color: '#f59e0b' }}>{newEffort} wks</span>
                        </div>
                        <input type="range" min="1" max="8" step="1" className="rice-slider" value={newEffort} onChange={e => setNewEffort(Number(e.target.value))} />
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '6px', lineHeight: 1.35 }}>
                          {effortReasoning ? (
                            <span><strong>Evidence Reasoning:</strong> {effortReasoning}</span>
                          ) : (
                            <span>Estimated engineering, architectural design, and QA sprints.</span>
                          )}
                        </div>
                        {needsManualEstimation.includes('effort') && (
                          <span className="pill pill-negative" style={{ fontSize: '0.65rem', marginTop: '4px', display: 'inline-block' }}>
                            Needs manual estimation
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Supporting Customer Feedback Section */}
                    {supportingFeedback && supportingFeedback.length > 0 && (
                      <div style={{
                        padding: '12px 14px',
                        borderRadius: '10px',
                        background: 'var(--bg-surface)',
                        border: '1px solid var(--border-subtle)'
                      }}>
                        <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <MessageSquareQuote size={14} color="var(--accent-primary)" />
                          <span>Supporting Customer Feedback Evidence ({supportingFeedback.length} tickets cited):</span>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          {supportingFeedback.map((fb, idx) => (
                            <div key={idx} style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', background: 'var(--bg-card)', padding: '6px 10px', borderRadius: '6px', border: '1px solid var(--border-subtle)', lineHeight: 1.35 }}>
                              <strong style={{ color: 'var(--text-main)' }}>[{fb.id || `FB-${idx + 1}`}]</strong> {fb.customer_name || fb.customerName || 'Customer'} ({fb.customer_tier || fb.customerTier || 'Enterprise'}{fb.rating ? ` • ${fb.rating}★` : ''}):
                              <span style={{ fontStyle: 'italic', display: 'block', marginTop: '2px', color: 'var(--text-secondary)' }}>
                                "{fb.text || fb.feedback_text || fb.feedbackText}"
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Calculated RICE Score */}
                    <div style={{ 
                      padding: '14px 18px', 
                      background: 'rgba(16, 185, 129, 0.08)', 
                      borderRadius: '10px', 
                      border: '1px solid rgba(16, 185, 129, 0.3)',
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center' 
                    }}>
                      <div>
                        <span style={{ fontSize: '0.86rem', fontWeight: 700, color: 'var(--text-main)', display: 'block' }}>
                          Calculated Mathematical RICE Score:
                        </span>
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                          Formula: ({newReach} × {newImpact} × {Math.round(newConfidence * 100)}%) / {newEffort}
                        </span>
                      </div>
                      <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#10b981' }}>
                        {Math.round((newReach * newImpact * newConfidence) / Math.max(newEffort, 0.5)).toLocaleString()}
                      </span>
                    </div>

                    {/* Modal Footer (Requires User Confirmation to Save) */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => setAiGeneratedData(null)}
                        style={{ fontSize: '0.78rem' }}
                      >
                        ← Back to Evidence Selection
                      </button>

                      <div style={{ display: 'flex', gap: '10px' }}>
                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => setIsAddModalOpen(false)}>
                          Cancel
                        </button>
                        <button 
                          type="submit" 
                          className="btn btn-primary btn-sm"
                          style={{
                            background: '#10b981',
                            borderColor: '#059669',
                            color: '#ffffff',
                            fontWeight: 700,
                            padding: '8px 18px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px'
                          }}
                        >
                          <CheckCircle2 size={15} />
                          <span>Approve & Save Feature to Backlog</span>
                        </button>
                      </div>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* ── METHOD 2: MANUAL FEATURE CREATION ── */}
            {modalMode === 'manual' && (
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
                    style={{ paddingLeft: '12px', width: '100%' }}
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
                    style={{ paddingLeft: '12px', resize: 'vertical', width: '100%' }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Reach (Users/mo): {newReach.toLocaleString()}</label>
                    <input type="range" min="100" max="6000" step="100" className="rice-slider" value={newReach} onChange={e => setNewReach(Number(e.target.value))} />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Impact (1-5): {newImpact}×</label>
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
            )}
          </div>
        </div>
      )}
    </div>
  );
};
