import React from 'react';
import { 
  LayoutDashboard, 
  MessageSquareQuote, 
  FolderInput, 
  BarChart2, 
  FileText, 
  Settings, 
  LogOut,
  Sparkles
} from 'lucide-react';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  onOpenSettings: () => void;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  setCurrentTab,
  onOpenSettings,
  onLogout
}) => {
  return (
    <aside className="navy-sidebar">
      {/* ── Brand Logo Header ── */}
      <div className="navy-brand">
        <div className="navy-logo-icon">
          <Sparkles size={22} color="#ffffff" />
        </div>
        <div className="navy-brand-title">
          AI Product Manager<br />Copilot
        </div>
      </div>

      {/* ── Main Navigation Items (5 items matching reference UI) ── */}
      <nav className="navy-nav">
        {/* 1. Dashboard */}
        <button
          className={`navy-nav-btn ${currentTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setCurrentTab('dashboard')}
        >
          <LayoutDashboard size={18} />
          <span>Dashboard</span>
        </button>

        {/* 2. Feedback */}
        <button
          className={`navy-nav-btn ${currentTab === 'feedback' ? 'active' : ''}`}
          onClick={() => setCurrentTab('feedback')}
        >
          <MessageSquareQuote size={18} />
          <span>Feedback</span>
        </button>

        {/* 3. Import Feedback */}
        <button
          className={`navy-nav-btn ${currentTab === 'import' || currentTab === 'preview' ? 'active' : ''}`}
          onClick={() => setCurrentTab('import')}
        >
          <FolderInput size={18} />
          <span>Import Feedback</span>
        </button>

        {/* 4. Analysis */}
        <button
          className={`navy-nav-btn ${currentTab === 'analysis' ? 'active' : ''}`}
          onClick={() => setCurrentTab('analysis')}
        >
          <BarChart2 size={18} />
          <span>Analysis</span>
        </button>

        {/* 5. Documentation (System Architecture & Requirements) */}
        <button
          className={`navy-nav-btn ${currentTab === 'documentation' ? 'active' : ''}`}
          onClick={() => setCurrentTab('documentation')}
        >
          <FileText size={18} />
          <span>Documentation</span>
        </button>
      </nav>

      {/* ── Bottom Section (Settings & Logout) ── */}
      <div className="navy-sidebar-bottom">
        <button 
          className="navy-nav-btn"
          onClick={onOpenSettings}
        >
          <Settings size={18} />
          <span>Settings</span>
        </button>

        <button 
          className="navy-nav-btn"
          onClick={onLogout}
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};
