import { useState, useEffect, useCallback } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { SettingsModal, DEFAULT_USER_PROFILE } from './components/SettingsModal';
import { DashboardOverviewPage } from './pages/DashboardOverviewPage';
import { ImportFeedbackPage } from './pages/ImportFeedbackPage';
import { CSVPreviewValidationPage } from './pages/CSVPreviewValidationPage';
import { FeedbackAnalysisPage } from './pages/FeedbackAnalysisPage';
import { SystemArchitecturePage } from './pages/SystemArchitecturePage';
import { LoginPage } from './pages/LoginPage';
import { UserPortalPage } from './pages/UserPortalPage';
import { 
  FeedbackRecord, 
  ImportHistoryRecord, 
  CSVRowPreview, 
} from './utils/copilotData';
import { UserProfile, AuthUser } from './types';
import { CheckCircle2 } from 'lucide-react';

interface DBStatusInfo {
  storage_mode: 'mongodb_atlas' | 'in_memory' | 'offline';
  database_name?: string;
  record_count?: number;
  message?: string;
}

export function App() {
  // Authentication & Active Workspace View State
  const [authUser, setAuthUser] = useState<AuthUser | null>(() => {
    try {
      const saved = localStorage.getItem('copilot_auth_session');
      if (saved) return JSON.parse(saved);
    } catch {
      // Fallback to null
    }
    return null;
  });

  const [workspaceMode, setWorkspaceMode] = useState<'admin' | 'user'>(() => {
    try {
      const saved = localStorage.getItem('copilot_auth_session');
      if (saved) {
        const u = JSON.parse(saved);
        return u.role === 'user' ? 'user' : 'admin';
      }
    } catch {
      // Fallback
    }
    return 'admin';
  });

  // Navigation & Screen States
  const [currentTab, setCurrentTab] = useState<string>('dashboard');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isBackendConnected, setIsBackendConnected] = useState<boolean>(false);
  const [dbStatus, setDbStatus] = useState<DBStatusInfo>({
    storage_mode: 'offline',
    database_name: undefined,
    record_count: 0,
    message: 'Checking backend connection...'
  });

  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [settingsTab, setSettingsTab] = useState<'profile' | 'appearance' | 'preferences'>('profile');
  const [toastMessage, setToastMessage] = useState<string | null>(null);


  // User Profile & Theme State (Persisted in localStorage)
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    try {
      const saved = localStorage.getItem('copilot_user_profile_v1');
      if (saved) {
        return { ...DEFAULT_USER_PROFILE, ...JSON.parse(saved) };
      }
    } catch {
      // Fallback
    }
    return DEFAULT_USER_PROFILE;
  });



  // Core Data Collections (Starts 100% empty - 0 records)
  const [feedbacks, setFeedbacks] = useState<FeedbackRecord[]>(() => {
    // Purge old mock data from previous sessions
    try {
      localStorage.removeItem('copilot_feedbacks_v2');
      const cached = localStorage.getItem('copilot_feedbacks_live_v1');
      if (cached) {
        return JSON.parse(cached);
      }
    } catch {
      // Fallback to empty
    }
    return [];
  });

  const [importHistory, setImportHistory] = useState<ImportHistoryRecord[]>(() => {
    try {
      localStorage.removeItem('copilot_import_history_v2');
      const cached = localStorage.getItem('copilot_import_history_live_v1');
      if (cached) {
        return JSON.parse(cached);
      }
    } catch {
      // Fallback to empty
    }
    return [];
  });

  // Preview & Validation State (Starts empty)
  const [previewState, setPreviewState] = useState<{
    fileName: string;
    rows: CSVRowPreview[];
    validCount: number;
    invalidCount: number;
    duplicateCount: number;
  }>({
    fileName: '',
    rows: [],
    validCount: 0,
    invalidCount: 0,
    duplicateCount: 0
  });

  // Sync state to localStorage for session safety
  useEffect(() => {
    localStorage.setItem('copilot_feedbacks_live_v1', JSON.stringify(feedbacks));
  }, [feedbacks]);

  useEffect(() => {
    localStorage.setItem('copilot_import_history_live_v1', JSON.stringify(importHistory));
  }, [importHistory]);

  // Show Toast Helper
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Check Backend & MongoDB status
  const checkStatusAndFetchData = useCallback(async () => {
    try {
      const res = await fetch('http://127.0.0.1:8000/api/v1/feedback/db-status', { signal: AbortSignal.timeout(2000) });
      if (res.ok) {
        const data = await res.json();
        setIsBackendConnected(true);
        setDbStatus({
          storage_mode: data.storage_mode || 'in_memory',
          database_name: data.database_name,
          record_count: data.record_count,
          message: data.message
        });

        // Also fetch any existing records from backend
        try {
          const fbRes = await fetch('http://127.0.0.1:8000/api/v1/feedback?limit=100', { signal: AbortSignal.timeout(2000) });
          if (fbRes.ok) {
            const fbList = await fbRes.json();
            if (Array.isArray(fbList) && fbList.length > 0) {
              const mapped: FeedbackRecord[] = fbList.map((item: any) => ({
                id: item.feedback_id || item.id,
                feedbackText: item.feedback_text || item.cleaned_text || '',
                cleanedText: item.cleaned_text,
                source: item.source || 'CSV Import',
                category: item.category || 'General',
                status: 'Processed',
                date: item.created_at ? new Date(item.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Recent',
                product: item.customer_tier ? `${item.customer_tier} Tier` : 'Web App',
                rating: item.rating || 4,
                sentiment: item.sentiment ? (item.sentiment.charAt(0).toUpperCase() + item.sentiment.slice(1)) : 'Neutral'
              }));
              setFeedbacks(mapped);
            }
          }
        } catch {
          // Keep current feedbacks
        }
      } else {
        setIsBackendConnected(false);
        setDbStatus({
          storage_mode: 'offline',
          message: 'Backend server is unreachable.'
        });
      }
    } catch {
      setIsBackendConnected(false);
      setDbStatus({
        storage_mode: 'offline',
        message: 'FastAPI backend is offline (check port 8000).'
      });
    }
  }, []);

  useEffect(() => {
    checkStatusAndFetchData();
    const interval = setInterval(checkStatusAndFetchData, 10000);
    return () => clearInterval(interval);
  }, [checkStatusAndFetchData]);

  // Synchronize Theme, Accent Palette, and Density with Document Root
  useEffect(() => {
    const root = document.documentElement;
    if (userProfile.theme === 'system') {
      const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
    } else {
      root.setAttribute('data-theme', userProfile.theme);
    }

    if (userProfile.accentColor) {
      root.style.setProperty('--accent-primary', userProfile.accentColor);
    }

    root.setAttribute('data-density', userProfile.compactDensity ? 'compact' : 'normal');
  }, [userProfile]);

  // Handle Saving Profile & Preferences
  const handleSaveProfile = (updated: UserProfile) => {
    setUserProfile(updated);
    localStorage.setItem('copilot_user_profile_v1', JSON.stringify(updated));
    showToast('Preferences & Profile saved successfully!');
  };

  // Handle Login Authentication
  const handleLogin = (user: AuthUser) => {
    setAuthUser(user);
    const targetMode = user.role === 'user' ? 'user' : 'admin';
    setWorkspaceMode(targetMode);
    localStorage.setItem('copilot_auth_session', JSON.stringify(user));

    setUserProfile(prev => ({
      ...prev,
      name: user.name,
      role: user.role === 'admin' ? 'Product Team Lead' : `${user.tier || 'Enterprise'} Customer`,
      avatarInitials: user.avatarInitials,
      avatarColor: user.avatarColor,
      organization: user.company || prev.organization
    }));

    showToast(`Welcome, ${user.name}! Accessing ${targetMode === 'admin' ? 'PM Admin Copilot' : 'Customer Feedback Portal'}.`);
  };

  // Handle Logout Authentication
  const handleLogout = () => {
    setAuthUser(null);
    localStorage.removeItem('copilot_auth_session');
    showToast('Signed out of session.');
  };



  // Start CSV Validation flow from Screen 2
  const handleStartValidation = (
    fileName: string, 
    rows: CSVRowPreview[], 
    validCount: number, 
    invalidCount: number, 
    duplicateCount: number
  ) => {
    setPreviewState({
      fileName,
      rows,
      validCount,
      invalidCount,
      duplicateCount
    });
    setCurrentTab('preview');
  };

  // Confirm Import from Screen 3
  const handleConfirmImport = (selectedRows: CSVRowPreview[]) => {
    if (selectedRows.length === 0) return;

    const newFeedbackItems: FeedbackRecord[] = selectedRows
      .filter(r => r.status === 'Valid')
      .map(r => ({
        id: r.id || `FB-${Math.floor(1000 + Math.random() * 9000)}`,
        feedbackText: r.feedbackText,
        cleanedText: r.cleanedText || r.feedbackText,
        source: (r.source as any) || 'Support Ticket',
        category: r.category || 'General Feedback',
        status: 'Processed',
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        product: r.product || 'Web App',
        rating: r.rating && r.rating !== '-' ? Number(r.rating) : 4,
        sentiment: 'Positive'
      }));

    // Update feedbacks collection
    setFeedbacks(prev => [...newFeedbackItems, ...prev]);

    // Add entry to Import History
    const newHistoryEntry: ImportHistoryRecord = {
      id: `IMP-${Math.floor(100 + Math.random() * 900)}`,
      fileName: previewState.fileName || 'custom_upload.csv',
      totalRecords: previewState.rows.length,
      processed: newFeedbackItems.length,
      failed: previewState.invalidCount,
      importedAt: new Date().toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }),
      status: 'Completed'
    };

    setImportHistory(prev => [newHistoryEntry, ...prev]);

    showToast(`Successfully imported & categorized ${newFeedbackItems.length} customer feedback records!`);
    setCurrentTab('feedback');
  };

  // Add Manual Feedback from Screen 2
  const handleAddManualFeedback = (item: FeedbackRecord) => {
    setFeedbacks(prev => [item, ...prev]);
    showToast('Feedback record saved and categorized into workspace!');
  };

  // Clear All Data (Purge both frontend and backend)
  const handleClearAllData = async () => {
    setFeedbacks([]);
    setImportHistory([]);
    setPreviewState({
      fileName: '',
      rows: [],
      validCount: 0,
      invalidCount: 0,
      duplicateCount: 0
    });
    localStorage.removeItem('copilot_feedbacks_live_v1');
    localStorage.removeItem('copilot_import_history_live_v1');

    try {
      await fetch('http://127.0.0.1:8000/api/v1/feedback/clear-all', { method: 'POST' });
    } catch {
      // Backend offline, cleared local
    }

    setIsSettingsOpen(false);
    showToast('All workspace data and records purged (0 items)!');
  };

  // 1. Unauthenticated Gateway -> Render Login Page
  if (!authUser) {
    return <LoginPage onLogin={handleLogin} />;
  }

  // 2. Customer / End-User Feedback Portal View
  if (workspaceMode === 'user') {
    return (
      <UserPortalPage
        currentUser={authUser}
        onLogout={handleLogout}
        onSwitchToAdmin={() => setWorkspaceMode('admin')}
        onSubmitFeedback={handleAddManualFeedback}
        allFeedbacks={feedbacks}
      />
    );
  }

  // 3. Product Manager Admin Copilot Workspace
  return (
    <div className="app-container" style={{ display: 'flex', minHeight: '100vh', width: '100%', background: 'var(--bg-app, #f8fafc)' }}>
      {/* ── Dark Navy Sidebar (Left) ── */}
      <Sidebar 
        currentTab={currentTab}
        setCurrentTab={(tab) => {
          setCurrentTab(tab);
          if (tab === 'analysis') {
            setCurrentTab('feedback');
          }
        }}
        onOpenSettings={() => {
          setSettingsTab('appearance');
          setIsSettingsOpen(true);
        }}
        onLogout={handleLogout}
      />

      {/* ── Main Content Area (Header + 5 Screens) ── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, height: '100vh', overflowY: 'auto' }}>
        {/* Top Crisp White Header */}
        <Header 
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onSearchSubmit={() => {
            if (searchQuery.trim()) {
              setCurrentTab('feedback');
            }
          }}
          isBackendConnected={isBackendConnected}
          dbMode={dbStatus.storage_mode}
          databaseName={dbStatus.database_name}
          onOpenSettings={(tab) => {
            setSettingsTab(tab || 'profile');
            setIsSettingsOpen(true);
          }}
          userProfile={userProfile}
          onSwitchToUserPortal={() => setWorkspaceMode('user')}
        />



        {/* Global Toast Notification */}
        {toastMessage && (
          <div style={{ 
            position: 'fixed', 
            top: '76px', 
            right: '32px', 
            zIndex: 90, 
            background: '#0f172a', 
            color: '#ffffff', 
            padding: '12px 20px', 
            borderRadius: '8px', 
            boxShadow: '0 10px 25px rgba(0,0,0,0.15)',
            fontSize: '0.86rem',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            animation: 'fadeIn 200ms ease'
          }}>
            <CheckCircle2 size={18} color="#10b981" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* ── Page Views (5 Screens) ── */}
        <main className="clean-content-area">
          {/* Screen 1: Dashboard Overview */}
          {currentTab === 'dashboard' && (
            <DashboardOverviewPage 
              feedbacks={feedbacks}
              onNavigate={(tab) => setCurrentTab(tab)}
            />
          )}

          {/* Screen 2: Customer Feedback Import */}
          {currentTab === 'import' && (
            <ImportFeedbackPage 
              importHistory={importHistory}
              onStartValidation={handleStartValidation}
              onAddManualFeedback={handleAddManualFeedback}
            />
          )}

          {/* Screen 3: CSV Preview & Validation */}
          {currentTab === 'preview' && (
            <CSVPreviewValidationPage 
              fileName={previewState.fileName}
              rows={previewState.rows}
              validCount={previewState.validCount}
              invalidCount={previewState.invalidCount}
              duplicateCount={previewState.duplicateCount}
              onBack={() => setCurrentTab('import')}
              onConfirmImport={handleConfirmImport}
            />
          )}

          {/* Screen 4: Processed Feedback & Categorization (Feedback / Analysis) */}
          {(currentTab === 'feedback' || currentTab === 'analysis') && (
            <FeedbackAnalysisPage 
              feedbacks={feedbacks}
              searchQuery={searchQuery}
            />
          )}

          {/* Screen 5: System Architecture & Requirements */}
          {currentTab === 'documentation' && (
            <SystemArchitecturePage 
              isBackendConnected={isBackendConnected}
            />
          )}
        </main>
      </div>

      {/* ── Modern Settings Modal (Profile Customization, Theme & Workspace) ── */}
      <SettingsModal 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        userProfile={userProfile}
        onSaveProfile={handleSaveProfile}
        onPurgeRecords={handleClearAllData}
        initialTab={settingsTab}
      />


    </div>
  );
}

export default App;
