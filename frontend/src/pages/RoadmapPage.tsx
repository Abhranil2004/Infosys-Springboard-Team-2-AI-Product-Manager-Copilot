import React, { useState, useEffect } from 'react';
import {
  User,
  ChevronRight,
  Sparkles,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Layers,
  Download,
  Plus,
  Zap,
  Briefcase
} from 'lucide-react';
import { FeatureItem, Horizon, MilestoneItem } from '../types';
import { api } from '../services/api';

interface RoadmapPageProps {
  features: FeatureItem[];
  setFeatures: React.Dispatch<React.SetStateAction<FeatureItem[]>>;
  onNavigateToPRD: (featureId: string) => void;
  onNavigateToStrategy?: () => void;
}

export const RoadmapPage: React.FC<RoadmapPageProps> = ({
  features,
  setFeatures,
  onNavigateToPRD,
  onNavigateToStrategy
}) => {
  const [viewMode, setViewMode] = useState<'horizons' | 'milestones' | 'dependencies'>('horizons');
  const [milestones, setMilestones] = useState<MilestoneItem[]>([]);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiTimeframe, setAiTimeframe] = useState('Next 12 Months (4 Quarters)');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Load existing milestones
  useEffect(() => {
    const loadMilestones = async () => {
      const local = api.getMilestones();
      if (local && local.length > 0) {
        setMilestones(local);
      }
      try {
        const fetched = await api.fetchMilestones();
        if (fetched && fetched.length > 0) {
          setMilestones(fetched);
        } else if (!local || local.length === 0) {
          // Initialize sensible default M1-M4 based on current features
          const initial = generateDefaultMilestones(features);
          setMilestones(initial);
          api.saveMilestones(initial);
        }
      } catch {
        if (!local || local.length === 0) {
          const initial = generateDefaultMilestones(features);
          setMilestones(initial);
        }
      }
    };
    loadMilestones();
  }, [features]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const generateDefaultMilestones = (feats: FeatureItem[]): MilestoneItem[] => {
    const fNames = feats.map(f => f.title);
    return [
      {
        id: 'MS-M1',
        milestone_id: 'M1',
        title: 'M1: Enterprise Foundation & Security Hardening',
        target_quarter: 'Q1 2027',
        target_date: '2027-03-31',
        horizon: 'now',
        status: 'in_progress',
        progress: 65,
        strategic_objective: 'Eliminate compliance churn and unblock enterprise Fortune 500 sales pipelines.',
        recommended_features: fNames.slice(0, 2),
        deliverables: [
          'Okta & Azure AD SAML 2.0 Single Sign-On',
          'Role-Based Access Control (RBAC) & Audit Logs',
          'SOC-2 Type II Compliance Evidence Automation'
        ],
        prerequisites: ['Infra migration to high-availability multi-region cluster'],
        risk_level: 'High',
        risk_mitigation: 'Engage external security penetration testing firm by Sprint 3.'
      },
      {
        id: 'MS-M2',
        milestone_id: 'M2',
        title: 'M2: Ingestion Scalability & Performance SLAs',
        target_quarter: 'Q2 2027',
        target_date: '2027-06-30',
        horizon: 'now',
        status: 'planned',
        progress: 25,
        strategic_objective: 'Accelerate data throughput to sub-second response times for datasets >100k rows.',
        recommended_features: fNames.slice(2, 4),
        deliverables: [
          'Asynchronous Background CSV/Excel Processing Worker Queue',
          'Redis Query Caching & Optimized Vector Indexing',
          'Automated Pipeline Latency & Health Telemetry'
        ],
        prerequisites: ['SAML SSO stable in production (M1)'],
        risk_level: 'Medium',
        risk_mitigation: 'Implement rate limiting and chunked upload fallback.'
      },
      {
        id: 'MS-M3',
        milestone_id: 'M3',
        title: 'M3: Cross-Tool Ecosystem & Integrations Hub',
        target_quarter: 'Q3 2027',
        target_date: '2027-09-30',
        horizon: 'next',
        status: 'planned',
        progress: 0,
        strategic_objective: 'Deepen daily workflow retention through seamless Jira, Slack, and Zendesk bi-directional syncing.',
        recommended_features: fNames.slice(4, 6),
        deliverables: [
          'Two-Way Jira Software Issue & Sprint Syncing Webhook',
          'Slack Bot Feedback Triage Notifications & Slash Commands',
          'Public REST & GraphQL Developer API v2'
        ],
        prerequisites: ['RBAC granular token scoping (M1)', 'High-throughput queue (M2)'],
        risk_level: 'Medium',
        risk_mitigation: 'Mock external third-party rate limits with sandbox testing suite.'
      },
      {
        id: 'MS-M4',
        milestone_id: 'M4',
        title: 'M4: Autonomous Copilot & Predictive Roadmapping',
        target_quarter: 'Q4 2027',
        target_date: '2027-12-31',
        horizon: 'later',
        status: 'planned',
        progress: 0,
        strategic_objective: 'Empower product teams to autonomously synthesize PRDs and predict market churn.',
        recommended_features: fNames.slice(6, 8),
        deliverables: [
          'Predictive Churn Risk Early Warning Copilot Alert',
          'AI Multi-Agent Automated Sprint Backlog Prioritizer',
          '1-Click Executive Board Strategy Dossier Generator'
        ],
        prerequisites: ['Integration telemetry data stream active (M3)'],
        risk_level: 'Low',
        risk_mitigation: 'Implement human-in-the-loop review for all auto-generated PRDs.'
      }
    ];
  };

  const handleGenerateAiMilestones = async () => {
    setIsGenerating(true);
    try {
      const res = await api.generateMilestones({
        timeframe: aiTimeframe,
        features: features.map(f => ({
          title: f.title,
          category: f.category,
          rice_score: f.rice_score,
          effort: f.effort,
          reach: f.reach
        }))
      });
      if (res && res.milestones && res.milestones.length > 0) {
        setMilestones(res.milestones);
        api.saveMilestones(res.milestones);
        setIsAiModalOpen(false);
        showToast(`Synthesized ${res.milestones.length} AI Milestone Recommendations via CrewAI!`);
      }
    } catch (err: any) {
      showToast(err.message || 'Milestone recommendation generation failed.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleUpdateMilestoneStatus = (id: string, newStatus: MilestoneItem['status']) => {
    const updated = milestones.map(m => {
      if (m.id === id) {
        let prog = m.progress;
        if (newStatus === 'achieved') prog = 100;
        else if (newStatus === 'in_progress' && prog === 0) prog = 25;
        return { ...m, status: newStatus, progress: prog };
      }
      return m;
    });
    setMilestones(updated);
    api.saveMilestones(updated);
    showToast(`Updated status for milestone [${id}]`);
  };

  const handleUpdateProgress = (id: string, newProgress: number) => {
    const updated = milestones.map(m => {
      if (m.id === id) {
        let st = m.status;
        if (newProgress === 100) st = 'achieved';
        else if (newProgress > 0 && st === 'planned') st = 'in_progress';
        return { ...m, progress: newProgress, status: st };
      }
      return m;
    });
    setMilestones(updated);
    api.saveMilestones(updated);
  };

  const handleAddDeliverable = (milestoneId: string) => {
    const text = window.prompt('Enter new deliverable or target capability:');
    if (!text || !text.trim()) return;
    const updated = milestones.map(m => {
      if (m.id === milestoneId) {
        return { ...m, deliverables: [...m.deliverables, text.trim()] };
      }
      return m;
    });
    setMilestones(updated);
    api.saveMilestones(updated);
    showToast('Deliverable added!');
  };

  const handleExportRoadmapJson = () => {
    const data = {
      workspace: 'default_ws',
      generated_at: new Date().toISOString(),
      milestones,
      features_count: features.length
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `product-roadmap-milestones-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    showToast('Exported Milestone Roadmap JSON!');
  };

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
      {/* Toast Alert */}
      {toastMessage && (
        <div
          style={{
            position: 'fixed',
            top: '76px',
            right: '32px',
            zIndex: 99,
            background: '#0f172a',
            color: '#ffffff',
            padding: '12px 20px',
            borderRadius: '8px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.25)',
            border: '2px solid #B8F065',
            fontSize: '0.86rem',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            animation: 'fadeIn 200ms ease'
          }}
        >
          <CheckCircle2 size={18} color="#B8F065" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ── Top Neo-Brutalist Cockpit Banner ── */}
      <div
        style={{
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
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px', flexWrap: 'wrap' }}>
            <span className="retro-sticker-orange" style={{ transform: 'rotate(-1deg)' }}>
              MILESTONE 4 · ROADMAP PLANNING
            </span>
            <span className="retro-sticker-yellow" style={{ transform: 'rotate(1deg)' }}>
              AI RECOMMENDATION ENGINE
            </span>
            <span
              style={{
                fontFamily: 'Space Mono, monospace',
                fontSize: '0.72rem',
                color: 'var(--text-secondary, #64748b)',
                fontWeight: 700
              }}
            >
              TOTAL {features.length} INITIATIVES · {milestones.length} MILESTONES
            </span>
          </div>

          <h1
            className="font-bebas"
            style={{
              fontSize: 'clamp(2.2rem, 3.8vw, 3.2rem)',
              letterSpacing: '0.04em',
              color: 'var(--text-main, #121212)',
              margin: '0 0 6px 0',
              lineHeight: 1
            }}
          >
            STRATEGIC ROADMAP & MILESTONES
          </h1>
          <p
            style={{
              margin: 0,
              fontSize: '0.88rem',
              color: 'var(--text-secondary, #4b5563)',
              maxWidth: '750px',
              lineHeight: 1.5,
              fontWeight: 500
            }}
          >
            Plan and sequence product delivery across Now/Next/Later horizons and quarterly milestones.
            Use CrewAI Roadmap Planner to recommend milestone targets, deliverables, and risk mitigation playbooks.
          </p>
        </div>

        {/* Action Controls & AI Generator */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          {onNavigateToStrategy && (
            <button
              type="button"
              onClick={onNavigateToStrategy}
              className="retro-btn-brutalist"
              style={{
                padding: '12px 18px',
                fontSize: '0.95rem',
                backgroundColor: '#ffcd29',
                color: '#000000',
                fontWeight: 800,
                boxShadow: '3px 3px 0px var(--border-color, #121212)',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
              title="Open Executive Strategy Studio"
            >
              <Briefcase size={16} />
              <span className="font-bebas">STRATEGY DOSSIER</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsAiModalOpen(true)}
            className="retro-btn-brutalist"
            style={{
              padding: '12px 20px',
              fontSize: '1rem',
              backgroundColor: '#B8F065',
              color: '#090d16',
              fontWeight: 800,
              boxShadow: '3px 3px 0px var(--border-color, #121212)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
            title="Generate AI Milestone Recommendations via CrewAI"
          >
            <Sparkles size={18} />
            <span className="font-bebas" style={{ letterSpacing: '0.04em' }}>
              ⚡ AI RECOMMEND MILESTONES
            </span>
          </button>

          <button
            type="button"
            onClick={handleExportRoadmapJson}
            className="retro-btn-brutalist"
            style={{
              padding: '12px 16px',
              fontSize: '0.9rem',
              backgroundColor: '#ffffff',
              color: '#121212',
              boxShadow: '3px 3px 0px var(--border-color, #121212)',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
            title="Export Roadmap Data as JSON"
          >
            <Download size={16} />
            <span className="font-bebas">EXPORT</span>
          </button>
        </div>
      </div>

      {/* ── Multi-View Switcher Bar ── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
          marginBottom: '20px',
          paddingBottom: '16px',
          borderBottom: '2.5px solid var(--border-color, #121212)'
        }}
      >
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            onClick={() => setViewMode('horizons')}
            className="retro-btn-brutalist"
            style={{
              padding: '9px 18px',
              fontSize: '0.95rem',
              background: viewMode === 'horizons' ? '#B8F065' : 'var(--bg-card, #ffffff)',
              color: viewMode === 'horizons' ? '#0a0d14' : 'var(--text-main, #121212)',
              boxShadow: viewMode === 'horizons' ? '3px 3px 0px var(--border-color, #121212)' : '1.5px 1.5px 0px var(--border-color, #121212)',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <Layers size={16} />
            <span className="font-bebas">1. HORIZONS BOARD (NOW/NEXT/LATER)</span>
          </button>

          <button
            onClick={() => setViewMode('milestones')}
            className="retro-btn-brutalist"
            style={{
              padding: '9px 18px',
              fontSize: '0.95rem',
              background: viewMode === 'milestones' ? '#B8F065' : 'var(--bg-card, #ffffff)',
              color: viewMode === 'milestones' ? '#0a0d14' : 'var(--text-main, #121212)',
              boxShadow: viewMode === 'milestones' ? '3px 3px 0px var(--border-color, #121212)' : '1.5px 1.5px 0px var(--border-color, #121212)',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <Calendar size={16} />
            <span className="font-bebas">2. MILESTONES & TIMELINE (M1–M4)</span>
          </button>

          <button
            onClick={() => setViewMode('dependencies')}
            className="retro-btn-brutalist"
            style={{
              padding: '9px 18px',
              fontSize: '0.95rem',
              background: viewMode === 'dependencies' ? '#B8F065' : 'var(--bg-card, #ffffff)',
              color: viewMode === 'dependencies' ? '#0a0d14' : 'var(--text-main, #121212)',
              boxShadow: viewMode === 'dependencies' ? '3px 3px 0px var(--border-color, #121212)' : '1.5px 1.5px 0px var(--border-color, #121212)',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <Zap size={16} />
            <span className="font-bebas">3. DEPENDENCY MATRIX</span>
          </button>
        </div>

        {/* Quick Tally Pills */}
        <div
          style={{
            display: 'flex',
            gap: '10px',
            alignItems: 'center',
            background: 'var(--bg-surface, #f8fafc)',
            border: '2px solid var(--border-color, #121212)',
            borderRadius: '10px',
            padding: '6px 14px',
            boxShadow: '2px 2px 0px var(--border-color, #121212)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#10b981' }}></span>
            <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '0.74rem', fontWeight: 800 }}>NOW: {nowCount}</span>
          </div>
          <span style={{ opacity: 0.3 }}>|</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#3b82f6' }}></span>
            <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '0.74rem', fontWeight: 800 }}>NEXT: {nextCount}</span>
          </div>
          <span style={{ opacity: 0.3 }}>|</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#f59e0b' }}></span>
            <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '0.74rem', fontWeight: 800 }}>LATER: {laterCount}</span>
          </div>
        </div>
      </div>

      {/* ── VIEW 1: HORIZONS KANBAN BOARD ── */}
      {viewMode === 'horizons' && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
            gap: '24px',
            alignItems: 'flex-start'
          }}
        >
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
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingBottom: '14px',
                    borderBottom: '2.5px solid var(--border-color, #121212)'
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <h3
                        className="font-bebas"
                        style={{
                          fontSize: '1.45rem',
                          letterSpacing: '0.04em',
                          color: 'var(--text-main, #121212)',
                          margin: 0
                        }}
                      >
                        {col.title}
                      </h3>
                      <span
                        style={{
                          fontFamily: 'Space Mono, monospace',
                          fontSize: '0.68rem',
                          fontWeight: 800,
                          padding: '2px 8px',
                          borderRadius: '4px',
                          background: col.stickerBg,
                          color: '#0a0d14',
                          border: '1.5px solid var(--border-color, #121212)'
                        }}
                      >
                        {col.badge}
                      </span>
                    </div>
                    <span
                      style={{
                        fontSize: '0.75rem',
                        color: 'var(--text-secondary, #64748b)',
                        display: 'block',
                        marginTop: '2px',
                        fontWeight: 500
                      }}
                    >
                      {col.subtitle}
                    </span>
                  </div>

                  <span
                    style={{
                      fontFamily: 'Space Mono, monospace',
                      fontWeight: 900,
                      fontSize: '0.8rem',
                      padding: '3px 10px',
                      borderRadius: '6px',
                      background: 'var(--bg-surface, #f8fafc)',
                      border: '1.5px solid var(--border-color, #121212)',
                      color: 'var(--text-main, #121212)'
                    }}
                  >
                    {colFeatures.length} ITEMS
                  </span>
                </div>

                {/* Cards List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {colFeatures.length === 0 ? (
                    <div
                      style={{
                        padding: '32px 16px',
                        textAlign: 'center',
                        background: 'var(--bg-surface, #f8fafc)',
                        border: '2px dashed var(--border-color, #121212)',
                        borderRadius: '10px',
                        color: 'var(--text-secondary, #64748b)',
                        fontSize: '0.82rem',
                        fontFamily: 'Space Mono, monospace'
                      }}
                    >
                      NO INITIATIVES IN THIS HORIZON
                    </div>
                  ) : (
                    colFeatures.map(feat => (
                      <div
                        key={feat.id}
                        style={{
                          background: 'var(--bg-card, #ffffff)',
                          border: '2px solid var(--border-color, #121212)',
                          borderRadius: '10px',
                          padding: '14px',
                          boxShadow: '2.5px 2.5px 0px var(--border-color, #121212)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '10px'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <span
                            style={{
                              fontFamily: 'Space Mono, monospace',
                              fontSize: '0.68rem',
                              fontWeight: 800,
                              padding: '2px 6px',
                              borderRadius: '4px',
                              background: '#f1f5f9',
                              border: '1px solid #cbd5e1'
                            }}
                          >
                            {feat.category}
                          </span>
                          <span
                            style={{
                              fontFamily: 'Space Mono, monospace',
                              fontSize: '0.72rem',
                              fontWeight: 800,
                              padding: '2px 8px',
                              borderRadius: '4px',
                              background: '#B8F065',
                              color: '#0a0d14',
                              border: '1px solid var(--border-color, #121212)'
                            }}
                          >
                            RICE: {feat.rice_score}
                          </span>
                        </div>

                        <div style={{ fontWeight: 800, fontSize: '0.94rem', color: 'var(--text-main, #121212)' }}>
                          {feat.title}
                        </div>

                        <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary, #64748b)', lineHeight: 1.4 }}>
                          {feat.description}
                        </p>

                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            paddingTop: '8px',
                            borderTop: '1.5px solid var(--border-color, #121212)'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.74rem', color: '#64748b' }}>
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
                            >
                              <span className="font-bebas">PRD</span>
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
                            >
                              <span className="font-bebas">MOVE</span>
                              <ChevronRight size={12} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── VIEW 2: MILESTONES & TIMELINE (M1–M4) ── */}
      {viewMode === 'milestones' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: '20px'
            }}
          >
            {milestones.map((ms, idx) => {
              const statusColors = {
                achieved: { bg: '#dcfce7', text: '#15803d', border: '#22c55e' },
                in_progress: { bg: '#fef3c7', text: '#b45309', border: '#f59e0b' },
                planned: { bg: '#e0f2fe', text: '#0369a1', border: '#0284c7' },
                at_risk: { bg: '#fee2e2', text: '#b91c1c', border: '#ef4444' }
              };
              const sc = statusColors[ms.status] || statusColors.planned;

              return (
                <div
                  key={ms.id || idx}
                  style={{
                    background: 'var(--bg-card, #ffffff)',
                    border: '2.5px solid var(--border-color, #121212)',
                    borderRadius: '12px',
                    padding: '20px',
                    boxShadow: '4px 4px 0px var(--border-color, #121212)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '14px'
                  }}
                >
                  {/* Milestone Card Header */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span
                        className="font-bebas"
                        style={{
                          fontSize: '1.4rem',
                          letterSpacing: '0.04em',
                          color: '#121212'
                        }}
                      >
                        {ms.milestone_id || `M${idx + 1}`}: {ms.target_quarter}
                      </span>
                    </div>

                    <select
                      value={ms.status}
                      onChange={e => handleUpdateMilestoneStatus(ms.id, e.target.value as any)}
                      style={{
                        padding: '3px 8px',
                        borderRadius: '6px',
                        border: `1.5px solid ${sc.border}`,
                        background: sc.bg,
                        color: sc.text,
                        fontWeight: 800,
                        fontSize: '0.72rem',
                        fontFamily: 'Space Mono, monospace',
                        cursor: 'pointer'
                      }}
                    >
                      <option value="planned">PLANNED</option>
                      <option value="in_progress">IN PROGRESS</option>
                      <option value="achieved">ACHIEVED</option>
                      <option value="at_risk">AT RISK</option>
                    </select>
                  </div>

                  <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: '#0f172a' }}>
                    {ms.title}
                  </h3>

                  <p style={{ margin: 0, fontSize: '0.84rem', color: '#475569', lineHeight: 1.45 }}>
                    {ms.strategic_objective}
                  </p>

                  {/* Progress Bar & Slider */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem', fontFamily: 'Space Mono, monospace', marginBottom: '4px' }}>
                      <span style={{ fontWeight: 700 }}>COMPLETION VELOCITY</span>
                      <span style={{ fontWeight: 800, color: '#16a34a' }}>{ms.progress}%</span>
                    </div>
                    <div
                      style={{
                        height: '10px',
                        borderRadius: '5px',
                        background: '#e2e8f0',
                        overflow: 'hidden',
                        border: '1.5px solid var(--border-color, #121212)'
                      }}
                    >
                      <div
                        style={{
                          height: '100%',
                          width: `${ms.progress}%`,
                          background: ms.progress === 100 ? '#10b981' : '#B8F065',
                          transition: 'width 0.3s ease'
                        }}
                      ></div>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={ms.progress}
                      onChange={e => handleUpdateProgress(ms.id, Number(e.target.value))}
                      style={{ width: '100%', marginTop: '6px' }}
                    />
                  </div>

                  {/* Key Deliverables Checklist */}
                  <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1.5px solid #cbd5e1' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span style={{ fontSize: '0.72rem', fontFamily: 'Space Mono, monospace', fontWeight: 800, color: '#334155' }}>
                        TARGET DELIVERABLES ({ms.deliverables?.length || 0}):
                      </span>
                      <button
                        onClick={() => handleAddDeliverable(ms.id)}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '3px',
                          fontSize: '0.72rem',
                          color: '#2563eb',
                          fontWeight: 700
                        }}
                      >
                        <Plus size={12} />
                        <span>Add</span>
                      </button>
                    </div>
                    <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '0.8rem', color: '#475569', lineHeight: 1.5 }}>
                      {(ms.deliverables || []).map((del, dIdx) => (
                        <li key={dIdx} style={{ marginBottom: '3px' }}>{del}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Risk & Mitigation Banner */}
                  <div
                    style={{
                      background: ms.risk_level === 'High' ? '#fff1f2' : ms.risk_level === 'Medium' ? '#fffbeb' : '#f0fdf4',
                      border: `1.5px solid ${ms.risk_level === 'High' ? '#f43f5e' : ms.risk_level === 'Medium' ? '#fbbf24' : '#4ade80'}`,
                      borderRadius: '8px',
                      padding: '10px 12px',
                      fontSize: '0.76rem',
                      lineHeight: 1.4
                    }}
                  >
                    <div style={{ fontWeight: 800, color: '#0f172a', marginBottom: '2px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <AlertTriangle size={13} color={ms.risk_level === 'High' ? '#e11d48' : '#d97706'} />
                      <span>RISK: {ms.risk_level} · MITIGATION</span>
                    </div>
                    <div style={{ color: '#334155' }}>
                      {ms.risk_mitigation}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── VIEW 3: DEPENDENCY MATRIX ── */}
      {viewMode === 'dependencies' && (
        <div
          style={{
            background: 'var(--bg-card, #ffffff)',
            border: '2.5px solid var(--border-color, #121212)',
            borderRadius: '14px',
            padding: '24px',
            boxShadow: '4px 4px 0px var(--border-color, #121212)',
            display: 'flex',
            flexDirection: 'column',
            gap: '18px'
          }}
        >
          <div>
            <h3 className="font-bebas" style={{ fontSize: '1.6rem', margin: 0, color: '#121212' }}>
              CROSS-MILESTONE DEPENDENCY MATRIX
            </h3>
            <p style={{ margin: '4px 0 0', fontSize: '0.86rem', color: '#64748b' }}>
              Trace architectural prerequisites, foundation unblockers, and sequencing constraints across quarterly releases.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {milestones.map((ms, idx) => (
              <div
                key={ms.id || idx}
                style={{
                  background: 'var(--bg-surface, #f8fafc)',
                  border: '2px solid var(--border-color, #121212)',
                  borderRadius: '10px',
                  padding: '16px 20px',
                  display: 'grid',
                  gridTemplateColumns: '180px 1fr 1fr',
                  gap: '20px',
                  alignItems: 'center'
                }}
              >
                <div>
                  <span
                    className="font-bebas"
                    style={{ fontSize: '1.3rem', color: '#121212', display: 'block' }}
                  >
                    {ms.milestone_id}: {ms.target_quarter}
                  </span>
                  <span
                    style={{
                      fontFamily: 'Space Mono, monospace',
                      fontSize: '0.72rem',
                      fontWeight: 800,
                      padding: '2px 6px',
                      borderRadius: '4px',
                      background: ms.horizon === 'now' ? '#B8F065' : ms.horizon === 'next' ? '#60a5fa' : '#fcd34d',
                      color: '#0a0d14'
                    }}
                  >
                    HORIZON: {ms.horizon.toUpperCase()}
                  </span>
                </div>

                <div>
                  <span style={{ fontSize: '0.72rem', fontFamily: 'Space Mono, monospace', color: '#64748b', fontWeight: 800, display: 'block', marginBottom: '4px' }}>
                    UNBLOCKS DELIVERABLES:
                  </span>
                  <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#0f172a' }}>
                    {ms.title}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#475569', marginTop: '2px' }}>
                    {ms.deliverables?.slice(0, 2).join(' · ')}
                  </div>
                </div>

                <div>
                  <span style={{ fontSize: '0.72rem', fontFamily: 'Space Mono, monospace', color: '#dc2626', fontWeight: 800, display: 'block', marginBottom: '4px' }}>
                    HARD PREREQUISITES:
                  </span>
                  <div style={{ fontSize: '0.82rem', color: '#7f1d1d', background: '#fef2f2', padding: '6px 10px', borderRadius: '6px', border: '1px solid #fecaca' }}>
                    {ms.prerequisites?.length > 0 ? ms.prerequisites.join('; ') : 'None (Base Foundation)'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── AI Milestone Recommendations Generator Modal ── */}
      {isAiModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.65)',
            zIndex: 100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
          }}
        >
          <div
            style={{
              background: 'var(--bg-card, #ffffff)',
              border: '3px solid var(--border-color, #121212)',
              borderRadius: '16px',
              padding: '28px',
              width: '100%',
              maxWidth: '540px',
              boxShadow: '6px 6px 0px var(--border-color, #121212)',
              display: 'flex',
              flexDirection: 'column',
              gap: '20px'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 className="font-bebas" style={{ fontSize: '1.8rem', margin: 0, color: 'var(--text-main, #121212)' }}>
                  AI MILESTONE RECOMMENDATIONS
                </h3>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary, #64748b)' }}>
                  CrewAI Strategic Roadmap Planner Agent
                </span>
              </div>
              <button
                onClick={() => setIsAiModalOpen(false)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  fontSize: '1.2rem',
                  fontWeight: 800,
                  cursor: 'pointer'
                }}
              >
                ✕
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 800, marginBottom: '6px' }}>
                  PLANNING TIMEFRAME HORIZON
                </label>
                <select
                  value={aiTimeframe}
                  onChange={e => setAiTimeframe(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '2px solid var(--border-color, #121212)',
                    fontSize: '0.88rem',
                    background: '#ffffff'
                  }}
                >
                  <option value="Next 12 Months (4 Quarters)">Next 12 Months (M1–M4 Quarters)</option>
                  <option value="Current Fiscal Year (H1 / H2)">Current Fiscal Year (H1 / H2)</option>
                  <option value="Next 6 Months (Immediate Sprints)">Next 6 Months (Immediate Sprints)</option>
                </select>
              </div>

              <div
                style={{
                  background: '#f8fafc',
                  border: '1.5px dashed var(--border-color, #121212)',
                  borderRadius: '8px',
                  padding: '12px 14px',
                  fontSize: '0.78rem',
                  color: '#475569',
                  lineHeight: 1.4
                }}
              >
                The Roadmap Planner Agent evaluates your prioritized RICE backlog features ({features.length} tracked items), identifies architectural dependencies, and sequences 4 quarterly milestones with risk mitigation playbooks.
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                className="retro-btn-brutalist"
                onClick={() => setIsAiModalOpen(false)}
                disabled={isGenerating}
                style={{
                  padding: '8px 16px',
                  fontSize: '0.9rem',
                  background: '#ffffff'
                }}
              >
                <span className="font-bebas">CANCEL</span>
              </button>

              <button
                type="button"
                className="retro-btn-brutalist"
                onClick={handleGenerateAiMilestones}
                disabled={isGenerating}
                style={{
                  padding: '8px 20px',
                  fontSize: '0.95rem',
                  background: '#B8F065',
                  color: '#0a0d14',
                  boxShadow: '2.5px 2.5px 0px var(--border-color, #121212)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <Sparkles size={16} />
                <span className="font-bebas">
                  {isGenerating ? 'EVALUATING & SEQUENCING...' : 'GENERATE & APPLY'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
