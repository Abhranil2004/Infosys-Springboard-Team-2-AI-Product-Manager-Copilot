import React from 'react';
import { AppLogo } from './AppLogo';
import { 
  LayoutDashboard, 
  FolderInput, 
  MessageSquareQuote, 
  Layers, 
  SlidersHorizontal, 
  FileText, 
  Map, 
  Briefcase,
  Bot, 
  Sparkles, 
  Settings, 
  LogOut 
} from 'lucide-react';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  onOpenSettings: () => void;
  onLogout: () => void;
  onOpenCopilot?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  setCurrentTab,
  onOpenSettings,
  onLogout,
  onOpenCopilot
}) => {
  return (
    <aside className="navy-sidebar">
      {/* ── Brand Logo Header (AI Product Studio Copilot) ── */}
      <div className="navy-brand" style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255, 255, 255, 0.1)' }}>
        <AppLogo size="md" textColor="#ffffff" />
      </div>

      {/* ── Grouped Product Management Workflow Navigation ── */}
      <nav className="navy-nav">
        
        {/* ── 1. Main Navigation ── */}
        <div className="navy-nav-section">
          <div className="navy-nav-section-title">Main Navigation</div>

          <button
            className={`navy-nav-btn ${currentTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setCurrentTab('dashboard')}
            title="Overview of feedback stats, sentiment ratios, and roadmap horizons"
          >
            <LayoutDashboard size={18} />
            <span>Dashboard</span>
          </button>

          <button
            className={`navy-nav-btn ${currentTab === 'import' || currentTab === 'preview' ? 'active' : ''}`}
            onClick={() => setCurrentTab('import')}
            title="Import customer feedback via CSV or manual entry"
          >
            <FolderInput size={18} />
            <span>Ingest Feedback</span>
          </button>

          <button
            className={`navy-nav-btn ${currentTab === 'feedback' || currentTab === 'analysis' ? 'active' : ''}`}
            onClick={() => setCurrentTab('feedback')}
            title="Customer feedback tickets with sentiment scoring and triage status"
          >
            <MessageSquareQuote size={18} />
            <span>Feedback Backlog</span>
          </button>
        </div>

        {/* ── 2. AI Analysis ── */}
        <div className="navy-nav-section">
          <div className="navy-nav-section-title">AI Analysis</div>

          <button
            className={`navy-nav-btn ${currentTab === 'themes' ? 'active' : ''}`}
            onClick={() => setCurrentTab('themes')}
            title="TF-IDF and multi-agent clustering of recurring problem themes"
          >
            <Layers size={18} />
            <span>Themes & Clusters</span>
          </button>

          <button
            className={`navy-nav-btn ${currentTab === 'prioritization' ? 'active' : ''}`}
            onClick={() => setCurrentTab('prioritization')}
            title="Mathematical RICE scoring: (Reach × Impact × Confidence) / Effort"
          >
            <SlidersHorizontal size={18} />
            <span>Prioritization (RICE)</span>
          </button>
        </div>

        {/* ── 3. Product Planning ── */}
        <div className="navy-nav-section">
          <div className="navy-nav-section-title">Product Planning</div>

          <button
            className={`navy-nav-btn ${currentTab === 'prds' ? 'active' : ''}`}
            onClick={() => setCurrentTab('prds')}
            title="Comprehensive PRDs with user personas, user stories, and Gherkin criteria"
          >
            <FileText size={18} />
            <span>PRD Studio & Stories</span>
          </button>

          <button
            className={`navy-nav-btn ${currentTab === 'roadmap' ? 'active' : ''}`}
            onClick={() => setCurrentTab('roadmap')}
            title="Strategic delivery phases: Now (Current Sprint), Next, and Later"
          >
            <Map size={18} />
            <span>Roadmap Planner</span>
          </button>

          <button
            className={`navy-nav-btn ${currentTab === 'strategy' ? 'active' : ''}`}
            onClick={() => setCurrentTab('strategy')}
            title="Executive summaries and comprehensive product strategy reports"
          >
            <Briefcase size={18} />
            <span>Strategy & Executive</span>
          </button>
        </div>

        {/* ── 4. AI Assistant ── */}
        {onOpenCopilot && (
          <div className="navy-nav-section">
            <div className="navy-nav-section-title">AI Assistant</div>

            <button
              className="navy-nav-btn"
              style={{
                background: 'rgba(37, 99, 235, 0.12)',
                border: '1px solid rgba(37, 99, 235, 0.3)',
                color: '#93c5fd'
              }}
              onClick={onOpenCopilot}
              title="Conversational AI Copilot grounded in customer feedback"
            >
              <Bot size={18} color="#93c5fd" />
              <span>AI Copilot Chat</span>
              <Sparkles size={14} color="#60a5fa" style={{ marginLeft: 'auto' }} />
            </button>
          </div>
        )}
      </nav>

      {/* ── Bottom Section (Settings & Logout) ── */}
      <div className="navy-sidebar-bottom">
        <button 
          className="navy-nav-btn"
          onClick={onOpenSettings}
          title="Profile, theme, and workspace preferences"
        >
          <Settings size={18} />
          <span>Settings</span>
        </button>

        <button 
          className="navy-nav-btn"
          onClick={onLogout}
          title="Sign out of workspace session"
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};
