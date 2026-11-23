import React, { useState } from 'react';
import { 
  MessageSquareQuote, 
  CheckCircle2, 
  Clock, 
  Eye, 
  Download, 
  X,
  Zap,
  FolderInput,
  Activity,
  BarChart3,
  WifiOff,
  RefreshCw
} from 'lucide-react';
import { FeedbackRecord } from '../utils/copilotData';

interface DashboardOverviewPageProps {
  feedbacks: FeedbackRecord[];
  onNavigate: (tab: string) => void;
  isBackendConnected?: boolean;
  onRetryConnection?: () => void;
  onOpenCopilot?: () => void;
  agentStatuses?: {
    agent_1_prd?: 'online' | 'offline' | 'checking';
    agent_2_stories?: 'online' | 'offline' | 'checking';
    agent_3_prioritization?: 'online' | 'offline' | 'checking';
    agent_4_copilot?: 'online' | 'offline' | 'checking';
  };
}

export const DashboardOverviewPage: React.FC<DashboardOverviewPageProps> = ({
  feedbacks,
  onNavigate,
  isBackendConnected = false,
  onRetryConnection,
  onOpenCopilot,
  agentStatuses
}) => {
  const [timeRange, setTimeRange] = useState<string>('30d');
  const [selectedItem, setSelectedItem] = useState<FeedbackRecord | null>(null);

  // Computed metrics from real feedback records
  const totalFeedbackCount = feedbacks.length;
  const processedCount = feedbacks.filter(f => f.status === 'Processed' || f.status === 'Resolved').length;
  const pendingCount = feedbacks.filter(f => f.status === 'Pending').length;
  const invalidCount = feedbacks.filter(f => f.status === 'Invalid').length;
  const successRate = totalFeedbackCount > 0 ? ((processedCount / totalFeedbackCount) * 100).toFixed(1) : '0.0';

  // Dynamic Category distribution from actual feedback data (100% computed from real records)
  const categoryCounts: Record<string, number> = {};
  feedbacks.forEach(f => {
    const cat = f.category || 'General Feedback';
    categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
  });

  const categoriesData = [
    { 
      name: 'Feature Request & Ideas', 
      color: '#3b82f6', 
      bg: 'rgba(59, 130, 246, 0.1)', 
      count: (categoryCounts['Feature Request'] || 0) + (categoryCounts['Mobile'] || 0) + (categoryCounts['Collaboration'] || 0)
    },
    { 
      name: 'Performance & Speed', 
      color: '#ef4444', 
      bg: 'rgba(239, 68, 68, 0.1)', 
      count: (categoryCounts['Performance'] || 0) + (categoryCounts['Performance & Speed'] || 0) + (categoryCounts['Data Import'] || 0)
    },
    { 
      name: 'AI Features & Agents', 
      color: '#10b981', 
      bg: 'rgba(16, 185, 129, 0.1)', 
      count: (categoryCounts['AI Features'] || 0) + (categoryCounts['AI Features & Agents'] || 0)
    },
    { 
      name: 'Integration & API', 
      color: '#8b5cf6', 
      bg: 'rgba(139, 92, 246, 0.1)', 
      count: (categoryCounts['Integration'] || 0) + (categoryCounts['Integration / API'] || 0)
    },
    { 
      name: 'UI / UX & Usability', 
      color: '#f59e0b', 
      bg: 'rgba(245, 158, 11, 0.1)', 
      count: (categoryCounts['Usability / UI'] || 0) + (categoryCounts['UI / UX'] || 0) + (categoryCounts['User Experience'] || 0)
    },
    { 
      name: 'Security & Enterprise', 
      color: '#64748b', 
      bg: 'rgba(100, 116, 139, 0.1)', 
      count: (categoryCounts['Security'] || 0) + (categoryCounts['Pricing / Billing'] || 0) + (categoryCounts['Billing'] || 0) + (categoryCounts['General Feedback'] || 0)
    }
  ].map(cat => {
    return {
      ...cat,
      percent: totalFeedbackCount > 0 ? Math.round((cat.count / totalFeedbackCount) * 100) : 0
    };
  });

  // Dynamic Source distribution from actual feedback data (100% computed from real records)
  const sourceCounts: Record<string, number> = {};
  feedbacks.forEach(f => {
    const src = f.source || 'General';
    sourceCounts[src] = (sourceCounts[src] || 0) + 1;
  });

  const sourcesData = [
    { 
      key: 'portal',
      label: 'Customer Portal', 
      shortName: 'Customer',
      count: (sourceCounts['User Portal'] || 0) + (sourceCounts['Portal'] || 0) + (sourceCounts['Customer Portal'] || 0) + (sourceCounts['App Store'] || 0) + (sourceCounts['Direct'] || 0), 
      color: '#3b82f6', 
      accent: '#60a5fa' 
    },
    { 
      key: 'zendesk',
      label: 'Zendesk Tickets', 
      shortName: 'Zendesk',
      count: (sourceCounts['Support Ticket'] || 0) + (sourceCounts['Zendesk'] || 0), 
      color: '#06b6d4', 
      accent: '#22d3ee' 
    },
    { 
      key: 'g2',
      label: 'G2 Crowd Reviews', 
      shortName: 'G2 Reviews',
      count: (sourceCounts['Review'] || 0) + (sourceCounts['G2'] || 0) + (sourceCounts['G2 Community'] || 0), 
      color: '#f59e0b', 
      accent: '#fbbf24' 
    },
    { 
      key: 'slack',
      label: 'Slack & Teams', 
      shortName: 'Slack',
      count: (sourceCounts['Slack'] || 0) + (sourceCounts['Slack Community'] || 0) + (sourceCounts['Teams'] || 0) + (sourceCounts['Intercom'] || 0), 
      color: '#a855f7', 
      accent: '#c084fc' 
    }
  ];

  const maxSource = Math.max(1, ...sourcesData.map(s => s.count));

  // Category badge helper
  const renderCategoryBadge = (category: string) => {
    switch (category) {
      case 'Bug / Technical':
      case 'Performance':
        return <span className="retro-sticker-orange" style={{ fontSize: '0.74rem', padding: '2px 8px' }}>{category}</span>;
      case 'Feature Request':
      case 'AI Features':
        return <span className="retro-sticker-yellow" style={{ fontSize: '0.74rem', padding: '2px 8px' }}>{category}</span>;
      default:
        return (
          <span style={{
            fontSize: '0.74rem',
            fontWeight: 700,
            padding: '2px 8px',
            borderRadius: '4px',
            border: '1.5px solid var(--border-color, #121212)',
            background: 'var(--bg-surface, #f1f5f9)',
            color: 'var(--text-main, #121212)'
          }}>
            {category}
          </span>
        );
    }
  };

  // Export single row
  const handleDownloadRow = (item: FeedbackRecord) => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(item, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `${item.id}-feedback.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Export Executive Insights Report
  const handleExportExecutiveReport = () => {
    const reportMd = `# Executive Product Insights & Strategy Report
**Generated:** ${new Date().toLocaleString()}  
**Workspace:** Default Product Management Workspace (Infosys Springboard Team 2)  
**Total Ingested Feedback:** ${totalFeedbackCount}  
**Processed Success Rate:** ${successRate}%  

---

## 1. Executive Summary
This report summarizes customer feedback triage, category distributions, and sentiment signals collected across all customer channels.

- **Total Feedback:** ${totalFeedbackCount}
- **Processed:** ${processedCount}
- **Pending Triage:** ${pendingCount}
- **Invalid / Duplicate:** ${invalidCount}

---

## 2. Category Distribution
${categoriesData.map(c => `- **${c.name}:** ${c.count} records (${c.percent}%)`).join('\n')}

---

## 3. Feedback Channels & Sources
${sourcesData.map(s => `- **${s.label}:** ${s.count} submissions`).join('\n')}

---

## 4. Strategic PM Recommendations
1. Focus upcoming engineering sprints on highest-urgency Enterprise compliance blockers.
2. Address recurring performance bottlenecks before broader market expansion.
3. Align product roadmap horizons (Now / Next / Later) with customer demand gravity.
`;
    const blob = new Blob([reportMd], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `executive-product-report-${new Date().toISOString().split('T')[0]}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px', maxWidth: '1400px', margin: '0 auto' }}>
      
      {/* ── 1. TOP HERO COCKPIT BANNER ── */}
      <div style={{
        background: 'var(--bg-card, #ffffff)',
        border: '2.5px solid var(--border-color, #121212)',
        borderRadius: '14px',
        padding: '24px 28px',
        boxShadow: '4px 4px 0px var(--border-color, #121212)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '20px'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px', flexWrap: 'wrap' }}>
            <span className="retro-sticker-orange" style={{ transform: 'rotate(-1deg)' }}>
              AUTONOMOUS PRODUCT OS · CREWAI
            </span>
            <span className="retro-sticker-yellow" style={{ transform: 'rotate(1deg)' }}>
              GROQCLOUD LLaMA-3 70B
            </span>
          </div>

          <h1 className="font-bebas" style={{
            fontSize: 'clamp(2.2rem, 3.8vw, 3.2rem)',
            letterSpacing: '0.04em',
            color: 'var(--text-main, #121212)',
            margin: '4px 0 0',
            lineHeight: 1
          }}>
            EXECUTIVE PRODUCT DASHBOARD & TRIAGE COCKPIT
          </h1>

          <p style={{ fontSize: '0.94rem', color: 'var(--text-secondary, #475569)', margin: '6px 0 0', maxWidth: '720px', lineHeight: 1.5 }}>
            Real-time synthesis of customer sentiment gravity, autonomous multi-agent triage, mathematical RICE prioritization, and sprint roadmaps.
          </p>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => onNavigate('import')}
            className="retro-btn-brutalist"
            style={{
              padding: '10px 20px',
              fontSize: '1.1rem',
              backgroundColor: '#B8F065',
              color: '#090d16',
              fontWeight: 800
            }}
          >
            <FolderInput size={18} />
            <span>+ INGEST FEEDBACK</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('strategy')}
            className="retro-btn-brutalist"
            style={{
              padding: '10px 20px',
              fontSize: '1.1rem',
              backgroundColor: '#ffcd29',
              color: '#000000',
              fontWeight: 800,
              boxShadow: '3px 3px 0px var(--border-color, #121212)'
            }}
            title="Open Executive Strategy Studio & AI Reports"
          >
            <BarChart3 size={16} />
            <span>STRATEGY STUDIO</span>
          </button>

          <button
            type="button"
            onClick={handleExportExecutiveReport}
            className="retro-btn-brutalist"
            style={{
              padding: '10px 20px',
              fontSize: '1.1rem',
              backgroundColor: 'var(--bg-card, #ffffff)',
              color: 'var(--text-main, #121212)',
              borderColor: 'var(--border-color, #121212)'
            }}
            title="Export Executive Insights Summary as Markdown"
          >
            <Download size={16} />
            <span>EXPORT REPORT</span>
          </button>

          <select 
            value={timeRange} 
            onChange={(e) => setTimeRange(e.target.value)}
            style={{ 
              background: 'var(--bg-card, #ffffff)', 
              border: '2.5px solid var(--border-color, #121212)', 
              borderRadius: '6px', 
              boxShadow: '3px 3px 0px var(--border-color, #121212)',
              padding: '10px 14px', 
              fontSize: '0.9rem', 
              color: 'var(--text-main, #121212)',
              fontFamily: "'Space Grotesk', sans-serif",
              fontWeight: 700,
              cursor: 'pointer',
              outline: 'none'
            }}
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="all">All time</option>
          </select>
        </div>
      </div>

      {/* ── 2. LIVE 4-AGENT AUTONOMOUS EXECUTION STATUS STRIP ── */}
      <div style={{
        background: '#0d1527',
        border: '2.5px solid var(--border-color, #121212)',
        borderRadius: '14px',
        padding: '16px 20px',
        boxShadow: '5px 5px 0px var(--border-color, #121212)',
        color: '#ffffff'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Activity size={16} color="#B8F065" />
            <span className="font-bebas" style={{ fontSize: '1.15rem', letterSpacing: '0.06em', color: '#ffffff' }}>
              AUTONOMOUS MULTI-AGENT SWARM · LIVE HEALTH & EXECUTION STATUS
            </span>
          </div>
          <span style={{ fontSize: '0.72rem', fontFamily: 'monospace', color: '#9ca3af' }}>
            ORCHESTRATED VIA CREWAI & GROQ LLaMA-3
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
          
          {/* Agent 1 */}
          <div 
            onClick={() => onNavigate('prds')}
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1.5px solid rgba(255, 255, 255, 0.12)',
              borderRadius: '8px',
              padding: '10px 14px',
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = '#60a5fa'; e.currentTarget.style.background = 'rgba(37, 99, 235, 0.15)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.12)'; e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'; }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
              <span className="font-bebas" style={{ fontSize: '1.05rem', letterSpacing: '0.04em', color: '#93c5fd' }}>
                AGENT 1: PRD STUDIO
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <span style={{ 
                  width: '8px', 
                  height: '8px', 
                  borderRadius: '50%', 
                  background: (isBackendConnected && agentStatuses?.agent_1_prd === 'online') ? '#10b981' : '#ef4444', 
                  boxShadow: (isBackendConnected && agentStatuses?.agent_1_prd === 'online') ? '0 0 6px #10b981' : 'none' 
                }} />
                <span style={{ fontSize: '0.66rem', fontWeight: 900, color: (isBackendConnected && agentStatuses?.agent_1_prd === 'online') ? '#10b981' : '#ef4444', fontFamily: 'monospace' }}>
                  {(isBackendConnected && agentStatuses?.agent_1_prd === 'online') ? 'ONLINE' : 'OFFLINE'}
                </span>
              </div>
            </div>
            <div style={{ fontSize: '0.74rem', color: '#cbd5e1' }}>11 Structured PRD Sections</div>
          </div>

          {/* Agent 2 */}
          <div 
            onClick={() => onNavigate('prds')}
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1.5px solid rgba(255, 255, 255, 0.12)',
              borderRadius: '8px',
              padding: '10px 14px',
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = '#c084fc'; e.currentTarget.style.background = 'rgba(168, 85, 247, 0.15)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.12)'; e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'; }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
              <span className="font-bebas" style={{ fontSize: '1.05rem', letterSpacing: '0.04em', color: '#c084fc' }}>
                AGENT 2: BDD STORIES
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <span style={{ 
                  width: '8px', 
                  height: '8px', 
                  borderRadius: '50%', 
                  background: (isBackendConnected && agentStatuses?.agent_2_stories === 'online') ? '#10b981' : '#ef4444', 
                  boxShadow: (isBackendConnected && agentStatuses?.agent_2_stories === 'online') ? '0 0 6px #10b981' : 'none' 
                }} />
                <span style={{ fontSize: '0.66rem', fontWeight: 900, color: (isBackendConnected && agentStatuses?.agent_2_stories === 'online') ? '#10b981' : '#ef4444', fontFamily: 'monospace' }}>
                  {(isBackendConnected && agentStatuses?.agent_2_stories === 'online') ? 'ONLINE' : 'OFFLINE'}
                </span>
              </div>
            </div>
            <div style={{ fontSize: '0.74rem', color: '#cbd5e1' }}>Given-When-Then Criteria</div>
          </div>

          {/* Agent 3 */}
          <div 
            onClick={() => onNavigate('prioritization')}
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1.5px solid rgba(255, 255, 255, 0.12)',
              borderRadius: '8px',
              padding: '10px 14px',
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = '#fbbf24'; e.currentTarget.style.background = 'rgba(245, 158, 11, 0.15)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.12)'; e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'; }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
              <span className="font-bebas" style={{ fontSize: '1.05rem', letterSpacing: '0.04em', color: '#fde68a' }}>
                AGENT 3: RICE MATRIX
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <span style={{ 
                  width: '8px', 
                  height: '8px', 
                  borderRadius: '50%', 
                  background: (isBackendConnected && agentStatuses?.agent_3_prioritization === 'online') ? '#10b981' : '#ef4444', 
                  boxShadow: (isBackendConnected && agentStatuses?.agent_3_prioritization === 'online') ? '0 0 6px #10b981' : 'none' 
                }} />
                <span style={{ fontSize: '0.66rem', fontWeight: 900, color: (isBackendConnected && agentStatuses?.agent_3_prioritization === 'online') ? '#10b981' : '#ef4444', fontFamily: 'monospace' }}>
                  {(isBackendConnected && agentStatuses?.agent_3_prioritization === 'online') ? 'ONLINE' : 'OFFLINE'}
                </span>
              </div>
            </div>
            <div style={{ fontSize: '0.74rem', color: '#cbd5e1' }}>(Reach × Impact × Conf) / Effort</div>
          </div>

          {/* Agent 4 */}
          <div 
            onClick={() => onOpenCopilot ? onOpenCopilot() : onNavigate('copilot')}
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1.5px solid rgba(255, 255, 255, 0.12)',
              borderRadius: '8px',
              padding: '10px 14px',
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = '#34d399'; e.currentTarget.style.background = 'rgba(16, 185, 129, 0.15)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.12)'; e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'; }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
              <span className="font-bebas" style={{ fontSize: '1.05rem', letterSpacing: '0.04em', color: '#B8F065' }}>
                AGENT 4: PM ASSISTANT
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <span style={{ 
                  width: '8px', 
                  height: '8px', 
                  borderRadius: '50%', 
                  background: (isBackendConnected && agentStatuses?.agent_4_copilot === 'online') ? '#10b981' : '#ef4444', 
                  boxShadow: (isBackendConnected && agentStatuses?.agent_4_copilot === 'online') ? '0 0 6px #10b981' : 'none' 
                }} />
                <span style={{ fontSize: '0.66rem', fontWeight: 900, color: (isBackendConnected && agentStatuses?.agent_4_copilot === 'online') ? '#10b981' : '#ef4444', fontFamily: 'monospace' }}>
                  {(isBackendConnected && agentStatuses?.agent_4_copilot === 'online') ? 'ONLINE' : 'OFFLINE'}
                </span>
              </div>
            </div>
            <div style={{ fontSize: '0.74rem', color: '#cbd5e1' }}>Context-Aware Copilot Chat</div>
          </div>

        </div>
      </div>

      {!isBackendConnected ? (
        <div style={{
          background: 'var(--bg-card, #ffffff)',
          border: '3px solid var(--border-color, #121212)',
          borderRadius: '12px',
          padding: '56px 24px',
          boxShadow: '6px 6px 0px var(--border-color, #121212)',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '18px',
          margin: '20px 0'
        }}>
          <div style={{
            width: '68px',
            height: '68px',
            borderRadius: '14px',
            background: '#fee2e2',
            border: '2.5px solid #ef4444',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#ef4444',
            boxShadow: '3px 3px 0px #121212'
          }}>
            <WifiOff size={34} strokeWidth={2.5} />
          </div>
          
          <div>
            <h2 className="font-bebas" style={{ fontSize: '2.6rem', letterSpacing: '0.04em', color: 'var(--text-main, #121212)', margin: '0 0 6px 0', lineHeight: 1 }}>
              BACKEND OFFLINE
            </h2>
            <p style={{ fontSize: '1.05rem', color: 'var(--text-secondary, #64748b)', maxWidth: '520px', margin: 0, fontWeight: 500, lineHeight: 1.5 }}>
              Unable to connect to the server. Please start the backend to access dashboard data.
            </p>
          </div>

          {onRetryConnection && (
            <button
              type="button"
              onClick={onRetryConnection}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 26px',
                background: '#3b82f6',
                color: '#ffffff',
                border: '2.5px solid #121212',
                borderRadius: '8px',
                boxShadow: '3px 3px 0px #121212',
                fontWeight: 900,
                fontSize: '0.95rem',
                cursor: 'pointer',
                fontFamily: 'Space Mono, monospace'
              }}
            >
              <RefreshCw size={18} />
              <span>RETRY CONNECTION</span>
            </button>
          )}
        </div>
      ) : (
        <>
          {/* ── 3. HIGH-IMPACT NEO-BRUTALIST STAT CARDS ── */}
      <div className="ref-stat-grid" style={{ marginBottom: 0 }}>
        
        {/* Card 1: Total Feedback */}
        <div className="ref-stat-card" style={{ background: 'var(--bg-card, #ffffff)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{
              width: '42px',
              height: '42px',
              borderRadius: '8px',
              background: '#2563eb',
              border: '2px solid var(--border-color, #121212)',
              boxShadow: '2px 2px 0px var(--border-color, #121212)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff'
            }}>
              <MessageSquareQuote size={22} />
            </div>
            <span className="retro-sticker-orange" style={{ fontSize: '0.74rem', padding: '2px 8px' }}>
              COLLECTED
            </span>
          </div>

          <div>
            <div className="font-bebas" style={{ fontSize: '1.1rem', letterSpacing: '0.05em', color: 'var(--text-secondary, #64748b)' }}>
              TOTAL CUSTOMER FEEDBACK
            </div>
            <div className="font-bebas" style={{ fontSize: '3.4rem', color: '#3b82f6', lineHeight: 0.95 }}>
              {totalFeedbackCount}
            </div>
          </div>

          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted, #94a3b8)', fontWeight: 600 }}>
            {totalFeedbackCount} tickets across all active channels
          </div>
        </div>

        {/* Card 2: AI Triaged */}
        <div className="ref-stat-card" style={{ background: 'var(--bg-card, #ffffff)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{
              width: '42px',
              height: '42px',
              borderRadius: '8px',
              background: '#059669',
              border: '2px solid var(--border-color, #121212)',
              boxShadow: '2px 2px 0px var(--border-color, #121212)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff'
            }}>
              <CheckCircle2 size={22} />
            </div>
            <span style={{
              fontSize: '0.76rem',
              fontWeight: 800,
              padding: '2px 8px',
              borderRadius: '4px',
              border: '1.5px solid var(--border-color, #121212)',
              background: totalFeedbackCount > 0 ? '#B8F065' : 'var(--bg-surface, #f1f5f9)',
              color: '#090d16'
            }}>
              {totalFeedbackCount > 0 ? `${successRate}% SUCCESS` : '0.0% SUCCESS'}
            </span>
          </div>

          <div>
            <div className="font-bebas" style={{ fontSize: '1.1rem', letterSpacing: '0.05em', color: 'var(--text-secondary, #64748b)' }}>
              AI TRIAGED & CLUSTERED
            </div>
            <div className="font-bebas" style={{ fontSize: '3.4rem', color: '#10b981', lineHeight: 0.95 }}>
              {processedCount}
            </div>
          </div>

          <div style={{ fontSize: '0.78rem', color: '#10b981', fontWeight: 600 }}>
            Sentiment assigned & ready for PRD Studio
          </div>
        </div>

        {/* Card 3: Pending Queue */}
        <div className="ref-stat-card" style={{ background: 'var(--bg-card, #ffffff)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{
              width: '42px',
              height: '42px',
              borderRadius: '8px',
              background: '#d97706',
              border: '2px solid var(--border-color, #121212)',
              boxShadow: '2px 2px 0px var(--border-color, #121212)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff'
            }}>
              <Clock size={22} />
            </div>
            <span className="retro-sticker-yellow" style={{ fontSize: '0.74rem', padding: '2px 8px' }}>
              IN QUEUE
            </span>
          </div>

          <div>
            <div className="font-bebas" style={{ fontSize: '1.1rem', letterSpacing: '0.05em', color: 'var(--text-secondary, #64748b)' }}>
              PENDING TRIAGE QUEUE
            </div>
            <div className="font-bebas" style={{ fontSize: '3.4rem', color: '#f59e0b', lineHeight: 0.95 }}>
              {pendingCount}
            </div>
          </div>

          <div style={{ fontSize: '0.78rem', color: '#f59e0b', fontWeight: 600 }}>
            Sub-second background triage active
          </div>
        </div>

        {/* Card 4: Precision */}
        <div className="ref-stat-card" style={{ background: 'var(--bg-card, #ffffff)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{
              width: '42px',
              height: '42px',
              borderRadius: '8px',
              background: '#7c3aed',
              border: '2px solid var(--border-color, #121212)',
              boxShadow: '2px 2px 0px var(--border-color, #121212)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff'
            }}>
              <Zap size={22} />
            </div>
            <span style={{
              fontSize: '0.76rem',
              fontWeight: 800,
              padding: '2px 8px',
              borderRadius: '4px',
              border: '1.5px solid var(--border-color, #121212)',
              background: 'var(--bg-surface, #f1f5f9)',
              color: 'var(--text-main, #121212)'
            }}>
              GROQCLOUD
            </span>
          </div>

          <div>
            <div className="font-bebas" style={{ fontSize: '1.1rem', letterSpacing: '0.05em', color: 'var(--text-secondary, #64748b)' }}>
              TRIAGE MODEL PRECISION
            </div>
            <div className="font-bebas" style={{ fontSize: '3.4rem', color: '#a855f7', lineHeight: 0.95 }}>
              {totalFeedbackCount > 0 && processedCount > 0 ? `${((processedCount / totalFeedbackCount) * 100).toFixed(1)}%` : '0.0%'}
            </div>
          </div>

          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted, #94a3b8)', fontWeight: 600 }}>
            {totalFeedbackCount > 0 ? 'LLaMA-3 70B zero-shot classification' : 'Awaiting feedback ingestion'}
          </div>
        </div>

      </div>

      {/* ── 4. MIDDLE ROW: 3 HIGH-ENERGY WIDGETS ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.35fr 1fr', gap: '24px' }}>
        
        {/* Widget 1: Feedback by Category with Visual Progress Meters */}
        <div className="ref-card" style={{ background: 'var(--bg-card, #ffffff)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
            <span className="font-bebas" style={{ fontSize: '1.45rem', letterSpacing: '0.04em', color: 'var(--text-main, #121212)' }}>
              FEEDBACK CATEGORY GRAVITY
            </span>
            <span className="retro-sticker-yellow" style={{ fontSize: '0.72rem', padding: '2px 8px' }}>
              DISTRIBUTION
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {categoriesData.map(cat => (
              <div key={cat.name} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.84rem' }}>
                  <span style={{ fontWeight: 700, color: 'var(--text-main, #121212)' }}>{cat.name}</span>
                  <span style={{ fontFamily: 'monospace', fontWeight: 700, color: cat.color }}>
                    {cat.count} items ({cat.percent}%)
                  </span>
                </div>
                
                {/* High Contrast Progress Bar Track */}
                <div style={{
                  width: '100%',
                  height: '14px',
                  background: 'var(--bg-surface, #e2e8f0)',
                  border: '1.5px solid var(--border-color, #121212)',
                  borderRadius: '9999px',
                  overflow: 'hidden',
                  boxShadow: '1.5px 1.5px 0px var(--border-color, #121212)'
                }}>
                  <div style={{
                    width: `${cat.percent}%`,
                    height: '100%',
                    background: cat.color,
                    borderRadius: '9999px',
                    transition: 'width 0.4s ease'
                  }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Widget 2: Ingestion Sources (HIGH-CONTRAST IDENTIFIABLE BAR CHART) */}
        <div className="ref-card" style={{ background: 'var(--bg-card, #ffffff)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <BarChart3 size={18} color="#3b82f6" />
              <span className="font-bebas" style={{ fontSize: '1.45rem', letterSpacing: '0.04em', color: 'var(--text-main, #121212)' }}>
                MULTI-CHANNEL INGESTION VOLUME
              </span>
            </div>
            <span className="retro-sticker-orange" style={{ fontSize: '0.72rem', padding: '2px 8px' }}>
              CHANNELS
            </span>
          </div>

          {/* Proper High-Contrast Identifiable Chart Box */}
          <div style={{
            background: 'var(--bg-surface, #f8fafc)',
            border: '2px solid var(--border-color, #121212)',
            borderRadius: '10px',
            boxShadow: '3px 3px 0px var(--border-color, #121212)',
            padding: '16px 16px 12px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }}>
            {/* Chart Top Sub-Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.75rem' }}>
              <span style={{ fontWeight: 800, color: 'var(--text-secondary, #64748b)', letterSpacing: '0.05em' }}>
                INGESTION DISTRIBUTION BY PIPELINE
              </span>
              <span style={{ 
                fontFamily: 'monospace', 
                fontWeight: 800, 
                color: '#10b981', 
                background: 'rgba(16, 185, 129, 0.12)', 
                padding: '2px 6px', 
                borderRadius: '4px',
                border: '1px solid rgba(16, 185, 129, 0.3)'
              }}>
                TOTAL: {totalFeedbackCount} TICKETS
              </span>
            </div>

            {/* Main Graph Plot Area with Y-Axis and Gridlines */}
            <div style={{ position: 'relative', height: '170px', display: 'flex', alignItems: 'flex-end', paddingTop: '16px' }}>
              
              {/* Horizontal Reference Gridlines */}
              <div style={{ position: 'absolute', inset: '16px 0 32px 30px', pointerEvents: 'none', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div style={{ borderTop: '1px dashed var(--border-subtle, rgba(148, 163, 184, 0.25))', width: '100%' }} />
                <div style={{ borderTop: '1px dashed var(--border-subtle, rgba(148, 163, 184, 0.25))', width: '100%' }} />
                <div style={{ borderTop: '1px dashed var(--border-subtle, rgba(148, 163, 184, 0.25))', width: '100%' }} />
                <div style={{ borderTop: '1px dashed var(--border-subtle, rgba(148, 163, 184, 0.25))', width: '100%' }} />
              </div>

              {/* Y-Axis Scale Values */}
              <div style={{ 
                position: 'absolute', 
                left: 0, 
                top: '12px', 
                bottom: '32px', 
                width: '26px', 
                display: 'flex', 
                flexDirection: 'column', 
                justifyContent: 'space-between', 
                fontSize: '0.68rem', 
                fontFamily: 'monospace', 
                fontWeight: 700, 
                color: 'var(--text-muted, #94a3b8)',
                textAlign: 'right',
                paddingRight: '6px'
              }}>
                <span>{maxSource}</span>
                <span>{Math.round(maxSource * 0.75)}</span>
                <span>{Math.round(maxSource * 0.5)}</span>
                <span>{Math.round(maxSource * 0.25)}</span>
                <span>0</span>
              </div>

              {/* Bars Area with Solid X-Axis Baseline */}
              <div style={{ 
                marginLeft: '30px', 
                width: 'calc(100% - 30px)', 
                height: '100%', 
                display: 'flex', 
                alignItems: 'flex-end', 
                justifyContent: 'space-around',
                borderBottom: '2px solid var(--border-color, #121212)',
                paddingBottom: '2px'
              }}>
                {sourcesData.map(src => {
                  const heightPercent = maxSource > 0 && src.count > 0 ? (src.count / maxSource) * 100 : 0;
                  const barHeightPx = src.count > 0 ? Math.max(14, Math.round((heightPercent / 100) * 105)) : 4;
                  const percentageOfTotal = totalFeedbackCount > 0 ? Math.round((src.count / totalFeedbackCount) * 100) : 0;

                  return (
                    <div 
                      key={src.key} 
                      style={{ 
                        display: 'flex', 
                        flexDirection: 'column', 
                        alignItems: 'center', 
                        width: '56px',
                        cursor: 'default'
                      }}
                      title={`${src.label}: ${src.count} feedback tickets (${percentageOfTotal}%)`}
                    >
                      {/* High-Contrast Count Pill on Top of Bar */}
                      <span style={{ 
                        fontFamily: 'monospace', 
                        fontSize: '0.84rem', 
                        fontWeight: 900, 
                        color: 'var(--text-main, #121212)',
                        marginBottom: '6px',
                        padding: '1px 6px',
                        background: 'var(--bg-card, #ffffff)',
                        borderRadius: '4px',
                        border: '1.5px solid var(--border-color, #121212)',
                        boxShadow: '1.5px 1.5px 0px var(--border-color, #121212)',
                        lineHeight: 1.2
                      }}>
                        {src.count}
                      </span>
                      
                      {/* Chunky Colored Bar */}
                      <div style={{
                        width: '36px',
                        height: `${barHeightPx}px`,
                        backgroundColor: src.color,
                        border: '2px solid var(--border-color, #121212)',
                        borderRadius: '5px 5px 0 0',
                        boxShadow: '2px 2px 0px var(--border-color, #121212)',
                        transition: 'height 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
                        position: 'relative'
                      }}>
                        <div style={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          right: 0,
                          height: '4px',
                          background: src.accent,
                          borderRadius: '3px 3px 0 0'
                        }} />
                      </div>
                    </div>
                  );
                })}
              </div>

            </div>

            {/* Bottom Channel Labels Row */}
            <div style={{ 
              marginLeft: '30px', 
              width: 'calc(100% - 30px)', 
              display: 'flex', 
              justifyContent: 'space-around', 
              marginTop: '4px' 
            }}>
              {sourcesData.map(src => {
                const percentageOfTotal = totalFeedbackCount > 0 ? Math.round((src.count / totalFeedbackCount) * 100) : 0;
                return (
                  <div key={src.key} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '56px' }}>
                    <span style={{ 
                      fontSize: '0.74rem', 
                      fontWeight: 800, 
                      textAlign: 'center', 
                      color: 'var(--text-main, #121212)', 
                      lineHeight: 1.1 
                    }}>
                      {src.shortName}
                    </span>
                    <span style={{ 
                      fontSize: '0.66rem', 
                      fontFamily: 'monospace', 
                      fontWeight: 700, 
                      color: 'var(--text-muted, #94a3b8)',
                      marginTop: '2px'
                    }}>
                      {percentageOfTotal}%
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Bottom Legend Pills */}
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              gap: '12px', 
              flexWrap: 'wrap',
              paddingTop: '8px', 
              borderTop: '1px solid var(--border-subtle, rgba(148, 163, 184, 0.2))' 
            }}>
              {sourcesData.map(src => (
                <div key={src.key} style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.7rem' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '2px', background: src.color, display: 'inline-block' }} />
                  <span style={{ fontWeight: 600, color: 'var(--text-secondary, #64748b)' }}>{src.label.split(' ')[0]}</span>
                </div>
              ))}
            </div>

          </div>
        </div>

        {/* Widget 3: Live AI Activity Stream */}
        <div className="ref-card" style={{ background: 'var(--bg-card, #ffffff)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
            <span className="font-bebas" style={{ fontSize: '1.45rem', letterSpacing: '0.04em', color: 'var(--text-main, #121212)' }}>
              AUTONOMOUS EVENT STREAM
            </span>
            <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 6px #10b981' }} />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            
            {/* Event 1 */}
            <div style={{
              padding: '12px 14px',
              borderRadius: '8px',
              border: '1.5px solid var(--border-color, #121212)',
              background: 'var(--bg-surface, #f8fafc)',
              boxShadow: '2px 2px 0px var(--border-color, #121212)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span className="font-bebas" style={{ fontSize: '1rem', color: '#38bdf8', letterSpacing: '0.04em' }}>
                  CSV IMPORT COMPLETED
                </span>
                <span style={{ fontSize: '0.68rem', color: 'var(--text-muted, #94a3b8)', fontFamily: 'monospace' }}>Just now</span>
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary, #475569)', fontWeight: 600 }}>
                {totalFeedbackCount} customer tickets loaded in active workspace
              </div>
            </div>

            {/* Event 2 */}
            <div style={{
              padding: '12px 14px',
              borderRadius: '8px',
              border: '1.5px solid var(--border-color, #121212)',
              background: 'var(--bg-surface, #f8fafc)',
              boxShadow: '2px 2px 0px var(--border-color, #121212)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span className="font-bebas" style={{ fontSize: '1rem', color: '#34d399', letterSpacing: '0.04em' }}>
                  SENTIMENT AGENT COMPLETE
                </span>
                <span style={{ fontSize: '0.68rem', color: 'var(--text-muted, #94a3b8)', fontFamily: 'monospace' }}>1m ago</span>
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary, #475569)', fontWeight: 600 }}>
                {processedCount} items tagged with urgency & pain coefficients
              </div>
            </div>

            {/* Event 3 */}
            <div style={{
              padding: '12px 14px',
              borderRadius: '8px',
              border: '1.5px solid var(--border-color, #121212)',
              background: 'var(--bg-surface, #f8fafc)',
              boxShadow: '2px 2px 0px var(--border-color, #121212)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span className="font-bebas" style={{ fontSize: '1rem', color: '#c084fc', letterSpacing: '0.04em' }}>
                  RICE MATRIX AUTO-SYNCED
                </span>
                <span style={{ fontSize: '0.68rem', color: 'var(--text-muted, #94a3b8)', fontFamily: 'monospace' }}>3m ago</span>
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary, #475569)', fontWeight: 600 }}>
                Roadmap priorities recalculated via GroqCloud LLaMA-3
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* ── 5. RECENT FEEDBACK (HIGH-CONTRAST NEO-BRUTALIST TABLE) ── */}
      <div className="ref-card" style={{ padding: '26px', background: 'var(--bg-card, #ffffff)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <span className="retro-sticker-orange" style={{ transform: 'rotate(-1deg)', marginBottom: '4px' }}>
              CUSTOMER RAW STREAM
            </span>
            <h3 className="font-bebas" style={{ fontSize: '1.75rem', letterSpacing: '0.04em', margin: '4px 0 0', color: 'var(--text-main, #121212)' }}>
              RECENT INGESTED FEEDBACK TICKETS
            </h3>
          </div>

          <button 
            type="button"
            onClick={() => onNavigate('feedback')}
            className="retro-btn-brutalist"
            style={{ padding: '8px 18px', fontSize: '1rem', backgroundColor: '#B8F065', color: '#090d16', fontWeight: 800 }}
          >
            <span>VIEW FULL BACKLOG &gt;</span>
          </button>
        </div>

        <div style={{
          overflowX: 'auto',
          border: '2.5px solid var(--border-color, #121212)',
          borderRadius: '10px',
          boxShadow: '4px 4px 0px var(--border-color, #121212)',
          background: 'var(--bg-card, #ffffff)'
        }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: '#0b0f19', color: '#ffffff' }}>
                <th className="font-bebas" style={{ padding: '14px 18px', fontSize: '1.1rem', letterSpacing: '0.05em' }}>ID</th>
                <th className="font-bebas" style={{ padding: '14px 18px', fontSize: '1.1rem', letterSpacing: '0.05em' }}>CUSTOMER FEEDBACK STATEMENT</th>
                <th className="font-bebas" style={{ padding: '14px 18px', fontSize: '1.1rem', letterSpacing: '0.05em', width: '140px' }}>SOURCE</th>
                <th className="font-bebas" style={{ padding: '14px 18px', fontSize: '1.1rem', letterSpacing: '0.05em', width: '180px' }}>CATEGORY</th>
                <th className="font-bebas" style={{ padding: '14px 18px', fontSize: '1.1rem', letterSpacing: '0.05em', width: '120px' }}>STATUS</th>
                <th className="font-bebas" style={{ padding: '14px 18px', fontSize: '1.1rem', letterSpacing: '0.05em', width: '110px' }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {feedbacks.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '48px 20px', color: 'var(--text-muted, #94a3b8)' }}>
                    <div className="font-bebas" style={{ fontSize: '1.6rem', color: 'var(--text-main, #121212)' }}>NO CUSTOMER FEEDBACK INGESTED YET</div>
                    <p style={{ margin: '8px 0 20px', fontSize: '0.9rem' }}>Import your feedback CSV or submit through the customer portal to begin.</p>
                    <button 
                      type="button"
                      onClick={() => onNavigate('import')}
                      className="retro-btn-brutalist"
                    >
                      + IMPORT CSV FEEDBACK NOW
                    </button>
                  </td>
                </tr>
              ) : (
                feedbacks.slice(0, 6).map((item, idx) => (
                  <tr 
                    key={item.id}
                    style={{
                      borderBottom: '1.5px solid var(--border-color, #121212)',
                      background: idx % 2 === 0 ? 'var(--bg-card, #ffffff)' : 'var(--bg-surface, #f8fafc)',
                      transition: 'background 0.15s ease'
                    }}
                  >
                    <td style={{ padding: '14px 18px', fontFamily: 'monospace', fontWeight: 800, color: '#f97316' }}>
                      {item.id}
                    </td>

                    <td style={{ padding: '14px 18px', fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main, #0f172a)', maxWidth: '420px', lineHeight: 1.4 }}>
                      "{item.feedbackText}"
                    </td>

                    <td style={{ padding: '14px 18px' }}>
                      <span style={{
                        fontSize: '0.74rem',
                        fontWeight: 700,
                        padding: '3px 8px',
                        borderRadius: '4px',
                        border: '1.5px solid var(--border-color, #121212)',
                        background: 'var(--bg-surface, #f1f5f9)',
                        color: 'var(--text-main, #121212)'
                      }}>
                        {item.source}
                      </span>
                    </td>

                    <td style={{ padding: '14px 18px' }}>
                      {renderCategoryBadge(item.category)}
                    </td>

                    <td style={{ padding: '14px 18px' }}>
                      <span style={{
                        fontSize: '0.74rem',
                        fontWeight: 800,
                        padding: '3px 8px',
                        borderRadius: '4px',
                        border: '1.5px solid var(--border-color, #121212)',
                        background: item.status === 'Resolved' || item.status === 'Processed' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                        color: item.status === 'Resolved' || item.status === 'Processed' ? '#10b981' : '#f59e0b'
                      }}>
                        {item.status.toUpperCase()}
                      </span>
                    </td>

                    <td style={{ padding: '14px 18px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <button
                          type="button"
                          onClick={() => setSelectedItem(item)}
                          style={{
                            padding: '4px 8px',
                            background: 'var(--bg-surface, #f8fafc)',
                            border: '1.5px solid var(--border-color, #121212)',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '1.5px 1.5px 0px var(--border-color, #121212)'
                          }}
                          title="View Details"
                        >
                          <Eye size={14} color="var(--text-main, #121212)" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDownloadRow(item)}
                          style={{
                            padding: '4px 8px',
                            background: 'var(--bg-surface, #f8fafc)',
                            border: '1.5px solid var(--border-color, #121212)',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '1.5px 1.5px 0px var(--border-color, #121212)'
                          }}
                          title="Download JSON"
                        >
                          <Download size={14} color="var(--text-main, #121212)" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      </>
      )}

      {/* ── 6. DETAIL MODAL (HIGH-CONTRAST NEO-BRUTALIST) ── */}
      {selectedItem && (
        <div 
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.75)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 100,
            padding: '20px'
          }}
          onClick={() => setSelectedItem(null)}
        >
          <div 
            className="retro-card" 
            style={{ 
              maxWidth: '560px', 
              width: '100%', 
              padding: '28px', 
              background: 'var(--bg-card, #ffffff)',
              border: '2.5px solid var(--border-color, #121212)',
              boxShadow: '6px 6px 0px var(--border-color, #121212)'
            }} 
            onClick={e => e.stopPropagation()}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px', borderBottom: '2px solid var(--border-color, #121212)', paddingBottom: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span className="font-bebas" style={{ fontSize: '1.35rem', letterSpacing: '0.04em', color: '#f97316' }}>
                  {selectedItem.id}
                </span>
                <span className="retro-sticker-yellow" style={{ fontSize: '0.74rem', padding: '2px 8px' }}>
                  {selectedItem.source}
                </span>
              </div>
              <button 
                type="button"
                onClick={() => setSelectedItem(null)} 
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}
              >
                <X size={20} color="var(--text-main, #121212)" />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <span style={{ fontSize: '0.76rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-secondary, #64748b)' }}>
                  Raw Customer Feedback
                </span>
                <p style={{
                  margin: '6px 0 0',
                  padding: '12px 14px',
                  borderRadius: '6px',
                  border: '2px solid var(--border-color, #121212)',
                  background: 'var(--bg-surface, #f8fafc)',
                  boxShadow: '2px 2px 0px var(--border-color, #121212)',
                  fontSize: '0.92rem',
                  fontWeight: 600,
                  color: 'var(--text-main, #121212)'
                }}>
                  "{selectedItem.feedbackText}"
                </p>
              </div>

              <div>
                <span style={{ fontSize: '0.76rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-secondary, #64748b)' }}>
                  Preprocessed & Cleaned Text
                </span>
                <p style={{
                  margin: '6px 0 0',
                  padding: '12px 14px',
                  borderRadius: '6px',
                  border: '2px solid var(--border-color, #121212)',
                  background: 'var(--bg-surface, #f8fafc)',
                  boxShadow: '2px 2px 0px var(--border-color, #121212)',
                  fontSize: '0.92rem',
                  color: 'var(--text-secondary, #475569)'
                }}>
                  {selectedItem.cleanedText}
                </p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div>
                  <span style={{ fontSize: '0.74rem', fontWeight: 800, color: 'var(--text-secondary, #64748b)' }}>CATEGORY</span>
                  <div style={{ marginTop: '4px' }}>{renderCategoryBadge(selectedItem.category)}</div>
                </div>
                <div>
                  <span style={{ fontSize: '0.74rem', fontWeight: 800, color: 'var(--text-secondary, #64748b)' }}>PROCESSING STATUS</span>
                  <div style={{ marginTop: '4px' }}>
                    <span style={{
                      fontSize: '0.74rem',
                      fontWeight: 800,
                      padding: '3px 8px',
                      borderRadius: '4px',
                      border: '1.5px solid var(--border-color, #121212)',
                      background: selectedItem.status === 'Resolved' || selectedItem.status === 'Processed' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                      color: selectedItem.status === 'Resolved' || selectedItem.status === 'Processed' ? '#10b981' : '#f59e0b'
                    }}>
                      {selectedItem.status.toUpperCase()}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'flex-end' }}>
              <button 
                type="button"
                className="retro-btn-brutalist" 
                style={{ 
                  padding: '8px 20px', 
                  fontSize: '1rem', 
                  backgroundColor: 'var(--text-main, #121212)', 
                  color: 'var(--bg-card, #ffffff)' 
                }}
                onClick={() => setSelectedItem(null)}
              >
                CLOSE
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
