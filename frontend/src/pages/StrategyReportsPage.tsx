import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Download,
  Copy,
  Printer,
  Trash2,
  CheckCircle2,
  TrendingUp,
  Target,
  ShieldAlert,
  BarChart3,
  Calendar,
  Layers,
  FileText,
  ArrowRight,
  Briefcase
} from 'lucide-react';
import { ProductStrategyReport } from '../types';
import { api } from '../services/api';

interface StrategyReportsPageProps {
  onNavigateToRoadmap?: () => void;
  onNavigateToPRD?: (featureId: string) => void;
}

export const StrategyReportsPage: React.FC<StrategyReportsPageProps> = ({
  onNavigateToRoadmap
}) => {
  const [reports, setReports] = useState<ProductStrategyReport[]>([]);
  const [selectedReportId, setSelectedReportId] = useState<string>('');
  const [activeSection, setActiveSection] = useState<
    'overview' | 'themes' | 'priorities' | 'milestones' | 'risks_kpis' | 'markdown'
  >('overview');

  // Generation Modal & States
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGenModalOpen, setIsGenModalOpen] = useState(false);
  const [genTimeframe, setGenTimeframe] = useState('Next 12 Months (M1-M4)');
  const [genStrategicFocus, setGenStrategicFocus] = useState('Enterprise Growth & Platform Reliability');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Load existing reports on mount
  useEffect(() => {
    const loadReports = async () => {
      const local = api.getStrategyReports();
      if (local && local.length > 0) {
        setReports(local);
        setSelectedReportId(local[0].id);
      }
      try {
        const fetched = await api.fetchStrategyReports();
        if (fetched && fetched.length > 0) {
          setReports(fetched);
          if (!selectedReportId) {
            setSelectedReportId(fetched[0].id);
          }
        }
      } catch {
        // Fallback to local
      }
    };
    loadReports();
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const activeReport = reports.find((r) => r.id === selectedReportId) || reports[0];

  // Generate new strategy report via backend AI crew
  const handleGenerateReport = async () => {
    setIsGenerating(true);
    try {
      const newReport = await api.generateStrategyReport({
        timeframe: genTimeframe,
        strategic_focus: genStrategicFocus,
      });
      setReports((prev) => [newReport, ...prev.filter((r) => r.id !== newReport.id)]);
      setSelectedReportId(newReport.id);
      setIsGenModalOpen(false);
      showToast('Executive Product Strategy Report synthesized successfully by CrewAI!');
    } catch (err: any) {
      showToast(err.message || 'Strategy report generation failed.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Actions
  const handleCopyMarkdown = () => {
    if (!activeReport) return;
    navigator.clipboard.writeText(activeReport.markdown_content || activeReport.executive_summary);
    showToast('Strategy Report Markdown copied to clipboard!');
  };

  const handleDownloadMarkdown = () => {
    if (!activeReport) return;
    const blob = new Blob([activeReport.markdown_content || activeReport.executive_summary], {
      type: 'text/markdown;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeReport.id}-strategy-report.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    showToast('Downloaded .md report successfully!');
  };

  const handleDownloadJSON = () => {
    if (!activeReport) return;
    const blob = new Blob([JSON.stringify(activeReport, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeReport.id}-strategy-report.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    showToast('Exported Strategy JSON successfully!');
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDeleteReport = async (reportId: string) => {
    if (!window.confirm('Are you sure you want to delete this strategy report?')) return;
    await api.deleteStrategyReport(reportId);
    const updated = reports.filter((r) => r.id !== reportId);
    setReports(updated);
    if (selectedReportId === reportId) {
      setSelectedReportId(updated[0]?.id || '');
    }
    showToast('Report deleted.');
  };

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
            animation: 'fadeIn 200ms ease',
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
          gap: '20px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px', flexWrap: 'wrap' }}>
            <span className="retro-sticker-orange" style={{ transform: 'rotate(-1deg)' }}>
              MILESTONE 4 · EXECUTIVE REPORTING
            </span>
            <span className="retro-sticker-yellow" style={{ transform: 'rotate(1deg)' }}>
              PRODUCT STRATEGY STUDIO
            </span>
            <span
              style={{
                fontFamily: 'Space Mono, monospace',
                fontSize: '0.72rem',
                color: 'var(--text-secondary, #64748b)',
                fontWeight: 700,
              }}
            >
              CREWAI SYNTHESIS ENGINE
            </span>
          </div>

          <h1
            className="font-bebas"
            style={{
              fontSize: 'clamp(2.2rem, 3.8vw, 3.2rem)',
              letterSpacing: '0.04em',
              color: 'var(--text-main, #121212)',
              margin: '0 0 6px 0',
              lineHeight: 1,
            }}
          >
            EXECUTIVE SUMMARIES & STRATEGY REPORTS
          </h1>
          <p
            style={{
              margin: 0,
              fontSize: '0.88rem',
              color: 'var(--text-secondary, #4b5563)',
              maxWidth: '820px',
              lineHeight: 1.5,
              fontWeight: 500,
            }}
          >
            Autonomous synthesis of customer feedback sentiment, opportunity themes, RICE-ranked feature priorities,
            phased milestone timelines, and executive board KPIs.
          </p>
        </div>

        {/* Action Button */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => setIsGenModalOpen(true)}
            className="retro-btn-brutalist"
            style={{
              padding: '12px 22px',
              fontSize: '1.05rem',
              backgroundColor: '#B8F065',
              color: '#090d16',
              fontWeight: 800,
              boxShadow: '3px 3px 0px var(--border-color, #121212)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <Sparkles size={18} />
            <span className="font-bebas" style={{ letterSpacing: '0.04em' }}>
              + GENERATE LIVE STRATEGY REPORT
            </span>
          </button>
        </div>
      </div>

      {/* Main Layout Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '290px 1fr', gap: '24px', alignItems: 'start' }}>
        {/* ── Left Sidebar: Report List & Selector ── */}
        <div
          style={{
            background: 'var(--bg-card, #ffffff)',
            border: '2.5px solid var(--border-color, #121212)',
            borderRadius: '12px',
            padding: '18px',
            boxShadow: '3px 3px 0px var(--border-color, #121212)',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingBottom: '10px',
              borderBottom: '2px solid var(--border-color, #121212)',
            }}
          >
            <span
              className="font-bebas"
              style={{ fontSize: '1.2rem', letterSpacing: '0.04em', color: 'var(--text-main, #121212)' }}
            >
              STRATEGY DOSSIERS ({reports.length})
            </span>
            <span
              style={{
                fontFamily: 'Space Mono, monospace',
                fontSize: '0.7rem',
                fontWeight: 700,
                color: 'var(--text-secondary, #64748b)',
              }}
            >
              BOARD LEVEL
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '680px', overflowY: 'auto' }}>
            {reports.length === 0 ? (
              <div
                style={{
                  padding: '30px 14px',
                  textAlign: 'center',
                  background: 'var(--bg-surface, #f8fafc)',
                  border: '1.5px dashed var(--border-color, #121212)',
                  borderRadius: '8px',
                }}
              >
                <Briefcase size={28} color="#64748b" style={{ margin: '0 auto 8px' }} />
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary, #64748b)', margin: '0 0 12px 0' }}>
                  No strategy reports generated yet.
                </p>
                <button
                  className="retro-btn-brutalist"
                  onClick={() => setIsGenModalOpen(true)}
                  style={{
                    padding: '6px 12px',
                    fontSize: '0.8rem',
                    background: '#B8F065',
                    color: '#0a0d14',
                    width: '100%',
                  }}
                >
                  <span className="font-bebas">Generate First Dossier</span>
                </button>
              </div>
            ) : (
              reports.map((rep) => {
                const isSelected = rep.id === selectedReportId;
                return (
                  <div
                    key={rep.id}
                    onClick={() => setSelectedReportId(rep.id)}
                    style={{
                      padding: '12px 14px',
                      borderRadius: '8px',
                      border: isSelected ? '2px solid var(--border-color, #121212)' : '1.5px solid #e2e8f0',
                      background: isSelected ? '#fff9e6' : 'var(--bg-surface, #f8fafc)',
                      boxShadow: isSelected ? '2.5px 2.5px 0px var(--border-color, #121212)' : 'none',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <span
                        style={{
                          fontFamily: 'Space Mono, monospace',
                          fontSize: '0.66rem',
                          fontWeight: 800,
                          padding: '1px 6px',
                          borderRadius: '3px',
                          background: isSelected ? '#ffcd29' : '#e2e8f0',
                          color: '#000000',
                        }}
                      >
                        {rep.timeframe || 'ANNUAL'}
                      </span>
                      <span style={{ fontSize: '0.68rem', color: '#64748b', fontFamily: 'Space Mono, monospace' }}>
                        {rep.generated_at ? new Date(rep.generated_at).toLocaleDateString() : 'Active'}
                      </span>
                    </div>
                    <div
                      style={{
                        fontWeight: 700,
                        fontSize: '0.84rem',
                        color: 'var(--text-main, #121212)',
                        lineHeight: 1.3,
                        marginBottom: '4px',
                      }}
                    >
                      {rep.title}
                    </div>
                    <div
                      style={{
                        fontSize: '0.72rem',
                        color: 'var(--text-secondary, #64748b)',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {rep.strategic_focus}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* ── Right Content: Selected Report Viewer ── */}
        {activeReport ? (
          <div
            style={{
              background: 'var(--bg-card, #ffffff)',
              border: '2.5px solid var(--border-color, #121212)',
              borderRadius: '14px',
              padding: '24px 28px',
              boxShadow: '4px 4px 0px var(--border-color, #121212)',
              display: 'flex',
              flexDirection: 'column',
              gap: '20px',
            }}
          >
            {/* Report Header Bar */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                flexWrap: 'wrap',
                gap: '16px',
                paddingBottom: '18px',
                borderBottom: '2.5px solid var(--border-color, #121212)',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px', flexWrap: 'wrap' }}>
                  <span
                    style={{
                      fontFamily: 'Space Mono, monospace',
                      fontSize: '0.72rem',
                      fontWeight: 800,
                      padding: '2px 8px',
                      borderRadius: '4px',
                      background: '#B8F065',
                      color: '#0a0d14',
                      border: '1.5px solid var(--border-color, #121212)',
                    }}
                  >
                    TIMEFRAME: {activeReport.timeframe}
                  </span>
                  <span
                    style={{
                      fontFamily: 'Space Mono, monospace',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: '4px',
                      background: '#e0f2fe',
                      color: '#0369a1',
                      border: '1.5px solid #0284c7',
                    }}
                  >
                    FOCUS: {activeReport.strategic_focus}
                  </span>
                  <span style={{ fontSize: '0.74rem', color: '#64748b', fontFamily: 'Space Mono, monospace' }}>
                    Generated: {new Date(activeReport.generated_at).toLocaleString()}
                  </span>
                </div>

                <h2
                  className="font-bebas"
                  style={{
                    fontSize: '1.9rem',
                    letterSpacing: '0.04em',
                    color: 'var(--text-main, #121212)',
                    margin: 0,
                    lineHeight: 1.1,
                  }}
                >
                  {activeReport.title}
                </h2>
              </div>

              {/* Action Buttons Toolbar */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={handleCopyMarkdown}
                  className="retro-btn-brutalist"
                  style={{
                    padding: '6px 12px',
                    fontSize: '0.78rem',
                    background: '#ffffff',
                    color: '#121212',
                    boxShadow: '2px 2px 0px var(--border-color, #121212)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px',
                  }}
                  title="Copy full Markdown report to clipboard"
                >
                  <Copy size={14} />
                  <span className="font-bebas">COPY .MD</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadMarkdown}
                  className="retro-btn-brutalist"
                  style={{
                    padding: '6px 12px',
                    fontSize: '0.78rem',
                    background: '#B8F065',
                    color: '#0a0d14',
                    boxShadow: '2px 2px 0px var(--border-color, #121212)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px',
                  }}
                  title="Download Markdown report file"
                >
                  <Download size={14} />
                  <span className="font-bebas">DOWNLOAD .MD</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadJSON}
                  className="retro-btn-brutalist"
                  style={{
                    padding: '6px 12px',
                    fontSize: '0.78rem',
                    background: '#ffffff',
                    color: '#121212',
                    boxShadow: '2px 2px 0px var(--border-color, #121212)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px',
                  }}
                  title="Export raw JSON schema"
                >
                  <FileText size={14} />
                  <span className="font-bebas">EXPORT JSON</span>
                </button>

                <button
                  type="button"
                  onClick={handlePrint}
                  className="retro-btn-brutalist"
                  style={{
                    padding: '6px 12px',
                    fontSize: '0.78rem',
                    background: '#ffffff',
                    color: '#121212',
                    boxShadow: '2px 2px 0px var(--border-color, #121212)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px',
                  }}
                  title="Open Print Dialog"
                >
                  <Printer size={14} />
                  <span className="font-bebas">PRINT</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleDeleteReport(activeReport.id)}
                  className="retro-btn-brutalist"
                  style={{
                    padding: '6px 10px',
                    fontSize: '0.78rem',
                    background: '#fee2e2',
                    color: '#b91c1c',
                    boxShadow: '2px 2px 0px var(--border-color, #121212)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                  title="Delete strategy dossier"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>

            {/* Section Tab Bar */}
            <div
              style={{
                display: 'flex',
                gap: '8px',
                borderBottom: '2px solid var(--border-color, #121212)',
                paddingBottom: '12px',
                flexWrap: 'wrap',
              }}
            >
              {[
                { id: 'overview', label: '1. EXECUTIVE SUMMARY & VOC', icon: Target },
                { id: 'themes', label: '2. OPPORTUNITY THEMES', icon: Layers },
                { id: 'priorities', label: '3. RICE ROADMAP PRIORITIES', icon: TrendingUp },
                { id: 'milestones', label: '4. MILESTONES (M1-M4)', icon: Calendar },
                { id: 'risks_kpis', label: '5. RISKS & BOARD KPIS', icon: ShieldAlert },
                { id: 'markdown', label: '6. RAW MARKDOWN', icon: FileText },
              ].map((tab) => {
                const Icon = tab.icon;
                const isActive = activeSection === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveSection(tab.id as any)}
                    className="retro-btn-brutalist"
                    style={{
                      padding: '8px 14px',
                      fontSize: '0.85rem',
                      background: isActive ? '#B8F065' : 'var(--bg-surface, #f8fafc)',
                      color: isActive ? '#0a0d14' : 'var(--text-main, #121212)',
                      boxShadow: isActive ? '2px 2px 0px var(--border-color, #121212)' : 'none',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <Icon size={14} />
                    <span className="font-bebas" style={{ letterSpacing: '0.04em' }}>
                      {tab.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Section 1: Executive Summary & VoC */}
            {activeSection === 'overview' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {/* Executive Summary Card */}
                <div
                  style={{
                    background: '#f8fafc',
                    border: '2px solid var(--border-color, #121212)',
                    borderRadius: '10px',
                    padding: '20px',
                    boxShadow: '2.5px 2.5px 0px var(--border-color, #121212)',
                  }}
                >
                  <div
                    className="font-bebas"
                    style={{ fontSize: '1.3rem', color: '#121212', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}
                  >
                    <Target size={18} color="#059669" />
                    EXECUTIVE STRATEGIC THESIS
                  </div>
                  <p style={{ margin: 0, fontSize: '0.94rem', lineHeight: 1.6, color: '#334155', whiteSpace: 'pre-line' }}>
                    {activeReport.executive_summary}
                  </p>
                </div>

                {/* VoC Sentiment Analysis Card */}
                {activeReport.voc_sentiment_analysis && (
                  <div
                    style={{
                      background: 'var(--bg-card, #ffffff)',
                      border: '2px solid var(--border-color, #121212)',
                      borderRadius: '10px',
                      padding: '20px',
                      boxShadow: '2.5px 2.5px 0px var(--border-color, #121212)',
                    }}
                  >
                    <div
                      className="font-bebas"
                      style={{ fontSize: '1.3rem', color: '#121212', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                      <BarChart3 size={18} color="#2563eb" />
                      VOICE OF CUSTOMER (VOC) SENTIMENT HEALTH
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px', marginBottom: '18px' }}>
                      <div
                        style={{
                          padding: '14px',
                          borderRadius: '8px',
                          background: '#f0fdf4',
                          border: '1.5px solid #86efac',
                        }}
                      >
                        <div style={{ fontSize: '0.72rem', color: '#166534', fontFamily: 'Space Mono, monospace', fontWeight: 700 }}>
                          POSITIVE SENTIMENT
                        </div>
                        <div className="font-bebas" style={{ fontSize: '1.8rem', color: '#15803d', margin: '4px 0 0' }}>
                          {activeReport.voc_sentiment_analysis.positive_pct}%
                        </div>
                      </div>

                      <div
                        style={{
                          padding: '14px',
                          borderRadius: '8px',
                          background: '#fefce8',
                          border: '1.5px solid #fde047',
                        }}
                      >
                        <div style={{ fontSize: '0.72rem', color: '#854d0e', fontFamily: 'Space Mono, monospace', fontWeight: 700 }}>
                          NEUTRAL RATIO
                        </div>
                        <div className="font-bebas" style={{ fontSize: '1.8rem', color: '#a16207', margin: '4px 0 0' }}>
                          {activeReport.voc_sentiment_analysis.neutral_pct}%
                        </div>
                      </div>

                      <div
                        style={{
                          padding: '14px',
                          borderRadius: '8px',
                          background: '#fef2f2',
                          border: '1.5px solid #fca5a5',
                        }}
                      >
                        <div style={{ fontSize: '0.72rem', color: '#991b1b', fontFamily: 'Space Mono, monospace', fontWeight: 700 }}>
                          NEGATIVE FRICTION
                        </div>
                        <div className="font-bebas" style={{ fontSize: '1.8rem', color: '#b91c1c', margin: '4px 0 0' }}>
                          {activeReport.voc_sentiment_analysis.negative_pct}%
                        </div>
                      </div>

                      <div
                        style={{
                          padding: '14px',
                          borderRadius: '8px',
                          background: '#eff6ff',
                          border: '1.5px solid #93c5fd',
                        }}
                      >
                        <div style={{ fontSize: '0.72rem', color: '#1e40af', fontFamily: 'Space Mono, monospace', fontWeight: 700 }}>
                          NPS PROXY SCORE
                        </div>
                        <div className="font-bebas" style={{ fontSize: '1.8rem', color: '#1d4ed8', margin: '4px 0 0' }}>
                          +{activeReport.voc_sentiment_analysis.nps_proxy}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '14px' }}>
                      <div
                        style={{
                          padding: '12px 16px',
                          borderRadius: '8px',
                          background: '#fef2f2',
                          border: '1.5px solid #f87171',
                        }}
                      >
                        <span style={{ fontSize: '0.74rem', fontWeight: 800, color: '#991b1b', fontFamily: 'Space Mono, monospace' }}>
                          PRIMARY CHURN & COMPLAINT DRIVER:
                        </span>
                        <p style={{ margin: '4px 0 0', fontSize: '0.86rem', color: '#7f1d1d', fontWeight: 600 }}>
                          {activeReport.voc_sentiment_analysis.top_complaint_driver}
                        </p>
                      </div>

                      <div
                        style={{
                          padding: '12px 16px',
                          borderRadius: '8px',
                          background: '#f0fdf4',
                          border: '1.5px solid #4ade80',
                        }}
                      >
                        <span style={{ fontSize: '0.74rem', fontWeight: 800, color: '#166534', fontFamily: 'Space Mono, monospace' }}>
                          PRIMARY ADVOCACY & SATISFACTION DRIVER:
                        </span>
                        <p style={{ margin: '4px 0 0', fontSize: '0.86rem', color: '#14532d', fontWeight: 600 }}>
                          {activeReport.voc_sentiment_analysis.top_satisfaction_driver}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Section 2: Opportunity Themes */}
            {activeSection === 'themes' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary, #64748b)' }}>
                  Synthesis of recurring customer pain clusters mapped to business impact and recommended strategic plays:
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {(activeReport.opportunity_themes || []).map((theme, idx) => (
                    <div
                      key={idx}
                      style={{
                        background: 'var(--bg-surface, #f8fafc)',
                        border: '2px solid var(--border-color, #121212)',
                        borderRadius: '10px',
                        padding: '18px 20px',
                        boxShadow: '2px 2px 0px var(--border-color, #121212)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '10px',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span
                            style={{
                              fontFamily: 'Space Mono, monospace',
                              fontSize: '0.72rem',
                              fontWeight: 800,
                              padding: '2px 8px',
                              borderRadius: '4px',
                              background: '#ffcd29',
                              color: '#000000',
                              border: '1.5px solid var(--border-color, #121212)',
                            }}
                          >
                            THEME #{idx + 1}
                          </span>
                          <h4 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: '#121212' }}>
                            {theme.theme}
                          </h4>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span
                            style={{
                              fontFamily: 'Space Mono, monospace',
                              fontSize: '0.72rem',
                              padding: '2px 8px',
                              borderRadius: '4px',
                              background: '#e0f2fe',
                              color: '#0369a1',
                              fontWeight: 700,
                            }}
                          >
                            {theme.feedback_count} Customer Mentions
                          </span>
                          <span
                            style={{
                              fontFamily: 'Space Mono, monospace',
                              fontSize: '0.72rem',
                              padding: '2px 8px',
                              borderRadius: '4px',
                              background: '#fef2f2',
                              color: '#b91c1c',
                              fontWeight: 700,
                            }}
                          >
                            ARR Impact: {theme.arr_at_risk_or_upsell}
                          </span>
                        </div>
                      </div>

                      <div
                        style={{
                          background: '#ffffff',
                          border: '1px solid #cbd5e1',
                          borderRadius: '6px',
                          padding: '10px 14px',
                          fontSize: '0.86rem',
                          color: '#334155',
                          lineHeight: 1.5,
                        }}
                      >
                        <strong style={{ color: '#0f172a' }}>Strategic Play: </strong>
                        {theme.recommended_action}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Section 3: RICE Roadmap Priorities */}
            {activeSection === 'priorities' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary, #64748b)' }}>
                  Mathematical RICE score ranking sequenced to maximize customer value and enterprise conversion velocity:
                </div>

                <div
                  style={{
                    border: '2px solid var(--border-color, #121212)',
                    borderRadius: '10px',
                    overflow: 'hidden',
                    boxShadow: '3px 3px 0px var(--border-color, #121212)',
                  }}
                >
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.86rem' }}>
                    <thead>
                      <tr style={{ background: '#0f172a', color: '#ffffff', fontFamily: 'Space Mono, monospace', fontSize: '0.75rem' }}>
                        <th style={{ padding: '12px 14px' }}>RANK</th>
                        <th style={{ padding: '12px 14px' }}>FEATURE INITIATIVE</th>
                        <th style={{ padding: '12px 14px' }}>RICE SCORE</th>
                        <th style={{ padding: '12px 14px' }}>TARGET MILESTONE</th>
                        <th style={{ padding: '12px 14px' }}>STRATEGIC RATIONALE</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(activeReport.rice_priorities || []).map((feat, i) => (
                        <tr
                          key={i}
                          style={{
                            borderBottom: '1px solid #e2e8f0',
                            background: i % 2 === 0 ? '#ffffff' : '#f8fafc',
                          }}
                        >
                          <td style={{ padding: '12px 14px', fontFamily: 'Space Mono, monospace', fontWeight: 800 }}>
                            #{feat.rank || i + 1}
                          </td>
                          <td style={{ padding: '12px 14px', fontWeight: 700, color: '#0f172a' }}>
                            {feat.feature_name}
                          </td>
                          <td style={{ padding: '12px 14px' }}>
                            <span
                              style={{
                                fontFamily: 'Space Mono, monospace',
                                fontWeight: 800,
                                padding: '2px 8px',
                                borderRadius: '4px',
                                background: '#B8F065',
                                color: '#0a0d14',
                                border: '1.5px solid var(--border-color, #121212)',
                              }}
                            >
                              {feat.rice_score}
                            </span>
                          </td>
                          <td style={{ padding: '12px 14px', fontFamily: 'Space Mono, monospace', fontWeight: 700, color: '#2563eb' }}>
                            {feat.target_milestone}
                          </td>
                          <td style={{ padding: '12px 14px', color: '#475569', fontSize: '0.82rem' }}>
                            {feat.rationale}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Section 4: Milestones Schedule (M1-M4) */}
            {activeSection === 'milestones' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
                  <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary, #64748b)' }}>
                    Quarterly milestone schedule sequenced by dependency gravity and engineering capacity:
                  </div>
                  {onNavigateToRoadmap && (
                    <button
                      className="retro-btn-brutalist"
                      onClick={onNavigateToRoadmap}
                      style={{
                        padding: '6px 14px',
                        fontSize: '0.8rem',
                        background: '#ffffff',
                        color: '#121212',
                        boxShadow: '2px 2px 0px var(--border-color, #121212)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                      }}
                    >
                      <span className="font-bebas">OPEN ROADMAP PLANNER</span>
                      <ArrowRight size={14} />
                    </button>
                  )}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
                  {(activeReport.milestone_schedule || []).map((ms, idx) => (
                    <div
                      key={idx}
                      style={{
                        background: 'var(--bg-surface, #f8fafc)',
                        border: '2px solid var(--border-color, #121212)',
                        borderRadius: '10px',
                        padding: '18px',
                        boxShadow: '3px 3px 0px var(--border-color, #121212)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '12px',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span
                          className="font-bebas"
                          style={{
                            fontSize: '1.2rem',
                            letterSpacing: '0.04em',
                            color: '#121212',
                          }}
                        >
                          {ms.milestone_id}: {ms.quarter}
                        </span>
                        <span
                          style={{
                            fontFamily: 'Space Mono, monospace',
                            fontSize: '0.68rem',
                            fontWeight: 800,
                            padding: '2px 8px',
                            borderRadius: '4px',
                            background: ms.risk_level === 'High' ? '#fee2e2' : ms.risk_level === 'Medium' ? '#fef3c7' : '#dcfce7',
                            color: ms.risk_level === 'High' ? '#991b1b' : ms.risk_level === 'Medium' ? '#92400e' : '#166534',
                            border: '1px solid #121212',
                          }}
                        >
                          RISK: {ms.risk_level}
                        </span>
                      </div>

                      <div style={{ fontWeight: 800, fontSize: '0.98rem', color: '#0f172a' }}>
                        {ms.title}
                      </div>

                      <div>
                        <div style={{ fontSize: '0.72rem', fontFamily: 'Space Mono, monospace', color: '#64748b', fontWeight: 700, marginBottom: '6px' }}>
                          PRIMARY DELIVERABLES:
                        </div>
                        <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '0.82rem', color: '#334155', lineHeight: 1.5 }}>
                          {(ms.primary_deliverables || []).map((del, dIdx) => (
                            <li key={dIdx}>{del}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Section 5: Risks & Board KPIs */}
            {activeSection === 'risks_kpis' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
                {/* Risk Playbook */}
                <div>
                  <div
                    className="font-bebas"
                    style={{ fontSize: '1.3rem', color: '#121212', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}
                  >
                    <ShieldAlert size={18} color="#dc2626" />
                    STRATEGIC RISKS, TRADE-OFFS & CONTINGENCY PLAYBOOK
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {(activeReport.risks_and_tradeoffs || []).map((riskItem, rIdx) => (
                      <div
                        key={rIdx}
                        style={{
                          background: '#fff7ed',
                          border: '1.5px solid #fdba74',
                          borderRadius: '8px',
                          padding: '14px 16px',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                          <span style={{ fontWeight: 800, fontSize: '0.9rem', color: '#9a3412' }}>
                            {riskItem.risk}
                          </span>
                          <span
                            style={{
                              fontFamily: 'Space Mono, monospace',
                              fontSize: '0.68rem',
                              fontWeight: 800,
                              padding: '2px 8px',
                              borderRadius: '4px',
                              background: '#ffedd5',
                              color: '#c2410c',
                              border: '1px solid #ea580c',
                            }}
                          >
                            SEVERITY: {riskItem.severity}
                          </span>
                        </div>
                        <p style={{ margin: '4px 0 6px', fontSize: '0.84rem', color: '#431407', lineHeight: 1.4 }}>
                          <strong>Mitigation: </strong>{riskItem.mitigation_strategy}
                        </p>
                        <div style={{ fontSize: '0.74rem', color: '#7c2d12', fontFamily: 'Space Mono, monospace' }}>
                          Owner: <strong>{riskItem.contingency_owner}</strong>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Board KPIs */}
                <div>
                  <div
                    className="font-bebas"
                    style={{ fontSize: '1.3rem', color: '#121212', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}
                  >
                    <BarChart3 size={18} color="#2563eb" />
                    EXECUTIVE BOARD KPI TARGETS & BASELINES
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '14px' }}>
                    {(activeReport.kpi_targets || []).map((kpi, kIdx) => (
                      <div
                        key={kIdx}
                        style={{
                          background: 'var(--bg-surface, #f8fafc)',
                          border: '2px solid var(--border-color, #121212)',
                          borderRadius: '8px',
                          padding: '16px',
                          boxShadow: '2px 2px 0px var(--border-color, #121212)',
                        }}
                      >
                        <div style={{ fontSize: '0.74rem', fontFamily: 'Space Mono, monospace', color: '#64748b', fontWeight: 700 }}>
                          {kpi.timeframe}
                        </div>
                        <div style={{ fontWeight: 800, fontSize: '0.96rem', color: '#0f172a', margin: '4px 0 10px' }}>
                          {kpi.metric}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                            Base: <strong>{kpi.baseline}</strong>
                          </span>
                          <ArrowRight size={14} color="#10b981" />
                          <span
                            style={{
                              fontFamily: 'Space Mono, monospace',
                              fontSize: '0.82rem',
                              fontWeight: 800,
                              padding: '2px 8px',
                              borderRadius: '4px',
                              background: '#B8F065',
                              color: '#0a0d14',
                              border: '1px solid var(--border-color, #121212)',
                            }}
                          >
                            Target: {kpi.target}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Section 6: Raw Markdown */}
            {activeSection === 'markdown' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary, #64748b)' }}>
                    Exportable GitHub-Flavored Markdown for stakeholder distribution:
                  </span>
                  <button
                    className="retro-btn-brutalist"
                    onClick={handleCopyMarkdown}
                    style={{
                      padding: '4px 10px',
                      fontSize: '0.76rem',
                      background: '#ffffff',
                      boxShadow: '1.5px 1.5px 0px var(--border-color, #121212)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    <Copy size={12} />
                    <span className="font-bebas">Copy Text</span>
                  </button>
                </div>

                <pre
                  style={{
                    margin: 0,
                    padding: '20px',
                    background: '#090d16',
                    color: '#e2e8f0',
                    border: '2px solid var(--border-color, #121212)',
                    borderRadius: '8px',
                    fontFamily: 'Space Mono, monospace',
                    fontSize: '0.78rem',
                    lineHeight: 1.6,
                    maxHeight: '520px',
                    overflowY: 'auto',
                    whiteSpace: 'pre-wrap',
                  }}
                >
                  {activeReport.markdown_content}
                </pre>
              </div>
            )}
          </div>
        ) : null}
      </div>

      {/* ── Generate Strategy Report Modal ── */}
      {isGenModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.65)',
            zIndex: 100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
        >
          <div
            style={{
              background: 'var(--bg-card, #ffffff)',
              border: '3px solid var(--border-color, #121212)',
              borderRadius: '16px',
              padding: '28px',
              width: '100%',
              maxWidth: '560px',
              boxShadow: '6px 6px 0px var(--border-color, #121212)',
              display: 'flex',
              flexDirection: 'column',
              gap: '20px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 className="font-bebas" style={{ fontSize: '1.8rem', margin: 0, color: 'var(--text-main, #121212)' }}>
                  SYNTHESIZE STRATEGY DOSSIER
                </h3>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary, #64748b)' }}>
                  CrewAI Executive Strategy & VoC Synthesis Agent
                </span>
              </div>
              <button
                onClick={() => setIsGenModalOpen(false)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  fontSize: '1.2rem',
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                ✕
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 800, marginBottom: '6px' }}>
                  PLANNING TIMEFRAME
                </label>
                <select
                  value={genTimeframe}
                  onChange={(e) => setGenTimeframe(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '2px solid var(--border-color, #121212)',
                    fontSize: '0.88rem',
                    background: '#ffffff',
                  }}
                >
                  <option value="Next 12 Months (M1-M4)">Next 12 Months (M1-M4 Quarters)</option>
                  <option value="FY27 Annual Product Roadmap">FY27 Annual Product Roadmap</option>
                  <option value="H1 Immediate Acceleration (Q1-Q2)">H1 Immediate Acceleration (Q1-Q2)</option>
                  <option value="H2 Strategic Expansion (Q3-Q4)">H2 Strategic Expansion (Q3-Q4)</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 800, marginBottom: '6px' }}>
                  EXECUTIVE STRATEGIC FOCUS
                </label>
                <select
                  value={genStrategicFocus}
                  onChange={(e) => setGenStrategicFocus(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '2px solid var(--border-color, #121212)',
                    fontSize: '0.88rem',
                    background: '#ffffff',
                  }}
                >
                  <option value="Enterprise Growth & Platform Reliability">Enterprise Growth & Platform Reliability</option>
                  <option value="Mobile & Self-Serve User Conversion">Mobile & Self-Serve User Conversion</option>
                  <option value="Enterprise Compliance, SAML SSO & Security">Enterprise Compliance, SAML SSO & Security</option>
                  <option value="Autonomous AI Workflows & Friction Removal">Autonomous AI Workflows & Friction Removal</option>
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
                  lineHeight: 1.4,
                }}
              >
                The Executive Strategy Agent analyzes real customer tickets, calculates VoC sentiment, prioritizes backlog initiatives using RICE, sequences quarterly milestones, and drafts board KPIs.
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                className="retro-btn-brutalist"
                onClick={() => setIsGenModalOpen(false)}
                disabled={isGenerating}
                style={{
                  padding: '8px 16px',
                  fontSize: '0.9rem',
                  background: '#ffffff',
                }}
              >
                <span className="font-bebas">CANCEL</span>
              </button>

              <button
                type="button"
                className="retro-btn-brutalist"
                onClick={handleGenerateReport}
                disabled={isGenerating}
                style={{
                  padding: '8px 20px',
                  fontSize: '0.95rem',
                  background: '#B8F065',
                  color: '#0a0d14',
                  boxShadow: '2.5px 2.5px 0px var(--border-color, #121212)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <Sparkles size={16} />
                <span className="font-bebas">
                  {isGenerating ? 'SYNTHESIZING REPORT...' : 'START SYNTHESIS'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
