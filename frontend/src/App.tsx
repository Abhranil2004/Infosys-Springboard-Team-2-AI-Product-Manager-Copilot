import { useState, useEffect, useCallback } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { SettingsModal, DEFAULT_USER_PROFILE } from './components/SettingsModal';
import { DashboardOverviewPage } from './pages/DashboardOverviewPage';
import { ImportFeedbackPage } from './pages/ImportFeedbackPage';
import { CSVPreviewValidationPage } from './pages/CSVPreviewValidationPage';
import { FeedbackAnalysisPage } from './pages/FeedbackAnalysisPage';
import { ThemesPage } from './pages/ThemesPage';
import { PrioritizationPage } from './pages/PrioritizationPage';
import { PRDStudioPage } from './pages/PRDStudioPage';
import { RoadmapPage } from './pages/RoadmapPage';
import { StrategyReportsPage } from './pages/StrategyReportsPage';
import { SystemArchitecturePage } from './pages/SystemArchitecturePage';
import { LoginPage } from './pages/LoginPage';
import { UserPortalPage } from './pages/UserPortalPage';
import { CopilotDrawer } from './components/CopilotDrawer';
import {
  FeedbackRecord,
  ImportHistoryRecord,
  CSVRowPreview,
} from './utils/copilotData';
import { UserProfile, AuthUser, ThemeItem, FeatureItem, PRDDocument, AppNotification } from './types';
import { api } from './services/api';
import { CheckCircle2, Bot, Sparkles } from 'lucide-react';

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
  const [settingsTab, setSettingsTab] = useState<'profile' | 'appearance' | 'preferences' | 'admins'>('profile');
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



  // Purge any old cache keys so NO fake demo data is ever persisted in localStorage
  try {
    const keysToRemove = [
      'copilot_feedbacks_live_v1',
      'copilot_real_feedbacks_v3',
      'copilot_clean_themes_v1',
      'copilot_clean_features_v1',
      'copilot_clean_prds_v1',
      'copilot_import_history_clean_v1',
      'copilot_import_history_v2',
      'copilot_import_history_v1',
      'copilot_clean_notifications_v1',
      'copilot_notifications_v1',
      'copilot_notifications'
    ];
    keysToRemove.forEach(k => localStorage.removeItem(k));
    Object.keys(localStorage).forEach(key => {
      if (
        key.startsWith('pm_copilot_') || 
        key.startsWith('copilot_real_') ||
        key.includes('notification')
      ) {
        localStorage.removeItem(key);
      }
    });
  } catch { }

  // Core Data Collections (Starts clean & empty — populated strictly from backend API)
  const [feedbacks, setFeedbacks] = useState<FeedbackRecord[]>([]);
  const [importHistory, setImportHistory] = useState<ImportHistoryRecord[]>([]);

  // Agent Health Status State (Default offline until verified by backend)
  const [agentStatuses, setAgentStatuses] = useState<{
    agent_1_prd: 'online' | 'offline' | 'checking';
    agent_2_stories: 'online' | 'offline' | 'checking';
    agent_3_prioritization: 'online' | 'offline' | 'checking';
    agent_4_copilot: 'online' | 'offline' | 'checking';
  }>({
    agent_1_prd: 'offline',
    agent_2_stories: 'offline',
    agent_3_prioritization: 'offline',
    agent_4_copilot: 'offline'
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

  // Core AI & Product Data States (Starts strictly empty - populated ONLY from live backend)
  const [themes, setThemes] = useState<ThemeItem[]>([]);
  const [features, setFeatures] = useState<FeatureItem[]>([]);
  const [prds, setPrds] = useState<PRDDocument[]>([]);
  const [isCopilotOpen, setIsCopilotOpen] = useState<boolean>(false);
  const [activePRDId, setActivePRDId] = useState<string>('');

  // Real-time Request Notifications State (Starts strictly empty — zero dummy records)
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  const addNotification = useCallback((notif: Omit<AppNotification, 'id' | 'timestamp' | 'read'>) => {
    const newNotif: AppNotification = {
      ...notif,
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: false
    };
    setNotifications(prev => [newNotif, ...prev]);
    setToastMessage(`🔔 New Request: ${newNotif.title}`);
    setTimeout(() => setToastMessage(null), 4500);
  }, []);

  const handleMarkNotificationRead = useCallback((id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  }, []);

  const handleMarkAllNotificationsRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }, []);

  const handleClearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  const handleSynthesizeToFeature = (theme: ThemeItem) => {
    const newFeature: FeatureItem = {
      id: `FEAT-${Math.floor(200 + Math.random() * 800)}`,
      title: theme.title,
      description: theme.description,
      category: theme.category,
      source_theme_id: theme.theme_id,
      reach: 2500,
      impact: theme.severity === 'critical' ? 5 : 3,
      confidence: 0.8,
      effort: 3,
      rice_score: Math.round((2500 * (theme.severity === 'critical' ? 5 : 3) * 0.8) / 3),
      status: 'backlog',
      horizon: 'next',
      target_quarter: 'Q2 2026',
      assigned_pm: authUser?.name || 'Product Team Lead',
      tags: ['AI-Synthesized', theme.category]
    };
    setFeatures(prev => {
      const updated = [newFeature, ...prev];
      api.saveFeatures(updated);
      return updated;
    });
    showToast(`Synthesized "${theme.title}" into Feature Backlog!`);
    setCurrentTab('prioritization');
  };

  const handleGeneratePRDFromTheme = (theme: ThemeItem) => {
    setActivePRDId('');
    showToast(`Opening PRD Studio for "${theme.title}"...`);
    setCurrentTab('prds');
  };

  // Sync state to localStorage for session safety
  useEffect(() => {
    localStorage.setItem('copilot_feedbacks_live_v1', JSON.stringify(feedbacks));
  }, [feedbacks]);

  useEffect(() => {
    localStorage.setItem('copilot_import_history_clean_v1', JSON.stringify(importHistory));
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

        // Fetch real-time health for all 4 AI agents
        try {
          const agRes = await fetch('http://127.0.0.1:8000/api/v1/agents/health', { signal: AbortSignal.timeout(2000) });
          if (agRes.ok) {
            const agData = await agRes.json();
            if (agData && agData.agents) {
              setAgentStatuses({
                agent_1_prd: agData.agents.agent_1_prd?.status === 'online' ? 'online' : 'offline',
                agent_2_stories: agData.agents.agent_2_stories?.status === 'online' ? 'online' : 'offline',
                agent_3_prioritization: agData.agents.agent_3_prioritization?.status === 'online' ? 'online' : 'offline',
                agent_4_copilot: agData.agents.agent_4_copilot?.status === 'online' ? 'online' : 'offline'
              });
            }
          } else {
            setAgentStatuses({
              agent_1_prd: 'offline',
              agent_2_stories: 'offline',
              agent_3_prioritization: 'offline',
              agent_4_copilot: 'offline'
            });
          }
        } catch {
          setAgentStatuses({
            agent_1_prd: 'offline',
            agent_2_stories: 'offline',
            agent_3_prioritization: 'offline',
            agent_4_copilot: 'offline'
          });
        }

        // Fetch real feedback records from backend
        try {
          const fbRes = await fetch('http://127.0.0.1:8000/api/v1/feedback?limit=100', { signal: AbortSignal.timeout(2000) });
          if (fbRes.ok) {
            const fbList = await fbRes.json();
            if (Array.isArray(fbList)) {
              if (fbList.length > 0) {
                const mapped: FeedbackRecord[] = fbList.map((item: any) => ({
                  id: item.feedback_id || item.id,
                  feedbackText: item.feedback_text || item.cleaned_text || '',
                  cleanedText: item.cleaned_text || item.feedback_text || '',
                  source: item.source || 'Support Ticket',
                  category: item.category || 'General Feedback',
                  status: (item.status as any) || 'Processed',
                  date: item.created_at ? new Date(item.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Mar 1, 2026',
                  product: item.customer_tier ? `${item.customer_tier} Tier` : 'Enterprise Tier',
                  rating: item.rating || 3,
                  sentiment: item.sentiment ? (item.sentiment.charAt(0).toUpperCase() + item.sentiment.slice(1).toLowerCase()) : 'Neutral',
                  customerName: item.customer_name || 'Customer'
                }));
                setFeedbacks(prev => {
                  const prevIds = new Set(prev.map(p => p.id));
                  const newlyAdded = mapped.filter(m => !prevIds.has(m.id));
                  if (prev.length > 0 && newlyAdded.length > 0) {
                    newlyAdded.forEach(newItem => {
                      const cust = newItem.customerName || 'Customer';
                      addNotification({
                        title: `New Request from ${cust}`,
                        message: newItem.feedbackText || 'Customer submitted a new request ticket.',
                        customerName: cust,
                        customerTier: (newItem as any).customerTier || 'Enterprise',
                        category: newItem.category,
                        type: 'feedback_request',
                        feedbackId: newItem.id
                      });
                    });
                  }
                  return mapped;
                });
              } else {
                setFeedbacks([]);
              }
            }
          }
        } catch {
          // Network error fetching feedback
        }

        // Fetch real AI synthesized themes from backend
        try {
          const thmRes = await fetch('http://127.0.0.1:8000/api/v1/ai/themes?workspace_id=default_ws', { signal: AbortSignal.timeout(2000) });
          if (thmRes.ok) {
            const thmList = await thmRes.json();
            if (Array.isArray(thmList)) {
              if (thmList.length > 0) {
                const mappedThemes: ThemeItem[] = thmList.map((t: any) => ({
                  theme_id: t.theme_id || t.id || `thm-${Math.random().toString(36).slice(2, 6)}`,
                  title: t.title,
                  description: t.description,
                  category: (t.category as any) || 'Feature Request',
                  severity: (t.severity ? t.severity.toLowerCase() : 'medium') as any,
                  feedback_count: t.feedback_count || (t.related_feedback_ids ? t.related_feedback_ids.length : 1),
                  sentiment_ratio: {
                    positive: t.sentiment_breakdown?.positive || 0,
                    neutral: t.sentiment_breakdown?.neutral || 0,
                    negative: t.sentiment_breakdown?.negative || 0
                  },
                  enterprise_count: t.affected_tiers?.filter((tier: string) => tier.toLowerCase().includes('enterprise')).length || 1,
                  representative_feedback: t.sample_feedback_ids || t.sample_quotes || [],
                  status: 'unreviewed',
                  suggested_action: t.suggested_action || '',
                  created_at: t.created_at || new Date().toISOString()
                }));
                setThemes(mappedThemes);
              } else {
                setThemes([]);
              }
            }
          }
        } catch {
          // Network error fetching themes
        }

        // Fetch real PRDs from backend
        try {
          const prdRes = await fetch('http://127.0.0.1:8000/api/v1/agents/prd?workspace_id=default_ws', { signal: AbortSignal.timeout(2000) });
          if (prdRes.ok) {
            const prdList = await prdRes.json();
            if (Array.isArray(prdList)) {
              setPrds(prdList);
            }
          }
        } catch { }

        // Fetch real prioritized features from backend
        try {
          const featRes = await fetch('http://127.0.0.1:8000/api/v1/agents/features?workspace_id=default_ws', { signal: AbortSignal.timeout(2000) });
          if (featRes.ok) {
            const featList = await featRes.json();
            if (Array.isArray(featList)) {
              setFeatures(featList);
            }
          }
        } catch { }

      } else {
        setIsBackendConnected(false);
        setAgentStatuses({
          agent_1_prd: 'offline',
          agent_2_stories: 'offline',
          agent_3_prioritization: 'offline',
          agent_4_copilot: 'offline'
        });
        setFeedbacks([]);
        setThemes([]);
        setFeatures([]);
        setPrds([]);
        setNotifications([]);
        setDbStatus({
          storage_mode: 'offline',
          message: 'Backend server is unreachable.'
        });
      }
    } catch {
      setIsBackendConnected(false);
      setAgentStatuses({
        agent_1_prd: 'offline',
        agent_2_stories: 'offline',
        agent_3_prioritization: 'offline',
        agent_4_copilot: 'offline'
      });
      setFeedbacks([]);
      setThemes([]);
      setFeatures([]);
      setPrds([]);
      setNotifications([]);
      setDbStatus({
        storage_mode: 'offline',
        message: 'FastAPI backend is offline (check port 8000).'
      });
    }
  }, [addNotification]);

  useEffect(() => {
    checkStatusAndFetchData();
    const interval = setInterval(checkStatusAndFetchData, 10000);
    return () => clearInterval(interval);
  }, [checkStatusAndFetchData]);

  // Synchronize Theme and Density with Document Root
  useEffect(() => {
    const root = document.documentElement;
    if (userProfile.theme === 'system') {
      const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
    } else {
      root.setAttribute('data-theme', userProfile.theme);
    }

    root.setAttribute('data-density', userProfile.compactDensity ? 'compact' : 'normal');
  }, [userProfile]);

  // Handle Saving Profile & Preferences
  const handleSaveProfile = (updated: UserProfile) => {
    setUserProfile(updated);
    localStorage.setItem('copilot_user_profile_v1', JSON.stringify(updated));
    if (authUser) {
      const parts = updated.name.trim().split(/\s+/);
      const initials = parts.map(p => p[0]).slice(0, 2).join('').toUpperCase() || authUser.avatarInitials;
      const newAuth: AuthUser = {
        ...authUser,
        name: updated.name,
        company: updated.organization,
        avatarInitials: initials,
        avatarColor: updated.avatarColor || authUser.avatarColor
      };
      setAuthUser(newAuth);
      localStorage.setItem('copilot_auth_session', JSON.stringify(newAuth));
    }
    showToast('Preferences & Profile saved successfully!');
  };

  // Quick 1-Click Dark / Light Mode Toggle
  const toggleTheme = useCallback(() => {
    setUserProfile(prev => {
      const isCurrentlyDark = 
        prev.theme === 'dark' || 
        (prev.theme === 'system' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
      const nextTheme: 'light' | 'dark' = isCurrentlyDark ? 'light' : 'dark';
      const updated = { ...prev, theme: nextTheme };
      try {
        localStorage.setItem('copilot_user_profile_v1', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  }, []);

  // Handle Login Authentication
  const handleLogin = (user: AuthUser) => {
    setAuthUser(user);
    localStorage.setItem('copilot_auth_session', JSON.stringify(user));

    setUserProfile(prev => ({
      ...prev,
      name: user.name,
      role: user.role === 'admin' ? 'Product Team Lead' : `${user.tier || 'Enterprise'} Customer`,
      avatarInitials: user.avatarInitials,
      avatarColor: user.avatarColor,
      organization: user.company || prev.organization
    }));

    showToast(`Welcome, ${user.name}! Accessing ${user.role === 'admin' ? 'PM Admin Copilot' : 'Customer Feedback Portal'}.`);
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
  const handleConfirmImport = async (selectedRows: CSVRowPreview[]) => {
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

    // Update feedbacks collection locally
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

    // Persist to MongoDB Atlas
    for (const item of newFeedbackItems) {
      try {
        await fetch('http://127.0.0.1:8000/api/v1/feedback', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            feedback_id: item.id,
            workspace_id: 'default_ws',
            customer_name: 'CSV Customer',
            customer_tier: 'Enterprise',
            source: item.source,
            rating: item.rating,
            feedback_text: item.feedbackText,
            category: item.category,
            sentiment: item.sentiment?.toLowerCase() || 'positive',
            timestamp: new Date().toISOString()
          })
        });
      } catch {
        // Continue
      }
    }
    checkStatusAndFetchData();

    // Add notification for bulk request ingestion
    addNotification({
      title: `Bulk Request Import: ${newFeedbackItems.length} records`,
      message: `Successfully ingested and categorized ${newFeedbackItems.length} customer request tickets into the workspace.`,
      category: 'Bulk CSV',
      type: 'feedback_request'
    });

    showToast(`Successfully imported & categorized ${newFeedbackItems.length} customer feedback records!`);
    setCurrentTab('feedback');
  };

  // Add Manual / User Portal Feedback
  const handleAddManualFeedback = async (item: FeedbackRecord) => {
    setFeedbacks(prev => [item, ...prev]);

    // Create live notification for incoming user request
    const customer = item.customerName || authUser?.name || 'Customer User';
    const tier = (item as any).customerTier || authUser?.tier || 'Enterprise';
    addNotification({
      title: `New Request from ${customer}`,
      message: item.feedbackText || 'Customer submitted a new request ticket.',
      customerName: customer,
      customerTier: tier,
      category: item.category,
      type: 'feedback_request',
      feedbackId: item.id
    });

    // Persist to MongoDB Atlas backend
    try {
      await fetch('http://127.0.0.1:8000/api/v1/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          feedback_id: item.id,
          workspace_id: 'default_ws',
          customer_name: item.customerName || (authUser?.name || 'Customer User'),
          customer_tier: authUser?.tier || 'Pro',
          source: item.source || 'User Portal',
          rating: item.rating || 4,
          feedback_text: item.feedbackText,
          category: item.category,
          sentiment: item.sentiment?.toLowerCase() || 'positive',
          timestamp: new Date().toISOString()
        })
      });
      checkStatusAndFetchData();
    } catch {
      // Local copy saved
    }
  };

  // Handle Feedback Status Update
  const handleUpdateFeedbackStatus = async (id: string, newStatus: FeedbackRecord['status']) => {
    setFeedbacks(prev => prev.map(f => f.id === id ? { ...f, status: newStatus } : f));
    showToast(`Feedback [${id}] status updated to '${newStatus}'!`);

    // Persist to MongoDB Atlas backend
    try {
      await fetch(`http://127.0.0.1:8000/api/v1/feedback/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus, workspace_id: 'default_ws' })
      });
    } catch {
      // Local copy updated
    }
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
    localStorage.removeItem('copilot_import_history_clean_v1');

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
    return (
      <LoginPage 
        onLogin={handleLogin} 
        currentTheme={userProfile.theme} 
        onToggleTheme={toggleTheme} 
      />
    );
  }

  // 2. Customer Portal View (Strictly for role === 'user')
  if (authUser.role === 'user') {
    return (
      <>
        <UserPortalPage
          currentUser={authUser}
          onLogout={handleLogout}
          onSubmitFeedback={handleAddManualFeedback}
          allFeedbacks={feedbacks}
          notifications={notifications}
          onMarkNotificationRead={handleMarkNotificationRead}
          onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
          onClearNotifications={handleClearNotifications}
          currentTheme={userProfile.theme}
          onToggleTheme={toggleTheme}
          onOpenSettings={() => {
            setSettingsTab('profile');
            setIsSettingsOpen(true);
          }}
        />
        <SettingsModal
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          userProfile={userProfile}
          onSaveProfile={handleSaveProfile}
          onPurgeRecords={handleClearAllData}
          initialTab={settingsTab}
          userRole="user"
        />
      </>
    );
  }

  // 3. Product Manager Admin Copilot Workspace (Strictly for role === 'admin')
  return (
    <div className="app-container" style={{ display: 'flex', minHeight: '100vh', width: '100%', background: 'var(--bg-app, #F7F2E7)' }}>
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
        onOpenCopilot={() => setIsCopilotOpen(true)}
      />

      {/* ── Main Content Area (Header + All Screens) ── */}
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
          onOpenCopilot={() => setIsCopilotOpen(true)}
          notifications={notifications}
          onMarkNotificationRead={handleMarkNotificationRead}
          onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
          onClearNotifications={handleClearNotifications}
          currentTheme={userProfile.theme}
          onToggleTheme={toggleTheme}
          onNavigateToFeedback={(feedbackId) => {
            if (feedbackId) {
              setSearchQuery(feedbackId);
            }
            setCurrentTab('feedback');
          }}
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

        {/* ── Page Views (Workspace Screens) ── */}
        <main className="clean-content-area">
          {/* Screen 1: Dashboard Overview */}
          {currentTab === 'dashboard' && (
            <DashboardOverviewPage
              feedbacks={feedbacks}
              onNavigate={(tab) => {
                if (tab === 'copilot') {
                  setIsCopilotOpen(true);
                } else {
                  setCurrentTab(tab);
                }
              }}
              isBackendConnected={isBackendConnected}
              onRetryConnection={checkStatusAndFetchData}
              agentStatuses={agentStatuses}
              onOpenCopilot={() => setIsCopilotOpen(true)}
            />
          )}

          {/* Screen 2: Customer Feedback Ingest */}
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
              onUpdateStatus={handleUpdateFeedbackStatus}
            />
          )}

          {/* Screen 5: AI Themes & Clustering (Module 4) */}
          {currentTab === 'themes' && (
            <ThemesPage
              themes={themes}
              setThemes={setThemes}
              onSynthesizeToFeature={handleSynthesizeToFeature}
              onGeneratePRDFromTheme={handleGeneratePRDFromTheme}
            />
          )}

          {/* Screen 6: Feature Prioritization & RICE Matrix (Modules 5 & 6) */}
          {currentTab === 'prioritization' && (
            <PrioritizationPage
              features={features}
              setFeatures={setFeatures}
              onNavigateToPRD={(featureId) => {
                setActivePRDId(featureId);
                setCurrentTab('prds');
              }}
              themes={themes}
              feedbacks={feedbacks}
            />
          )}

          {/* Screen 7: PRD Studio & Agile User Stories (Module 7) */}
          {currentTab === 'prds' && (
            <PRDStudioPage
              prds={prds}
              setPrds={setPrds}
              activePRDId={activePRDId}
            />
          )}

          {/* Screen 8: Strategic Roadmap Planning (Module 8) */}
          {currentTab === 'roadmap' && (
            <RoadmapPage
              features={features}
              setFeatures={setFeatures}
              onNavigateToPRD={(featureId) => {
                setActivePRDId(featureId);
                setCurrentTab('prds');
              }}
              onNavigateToStrategy={() => setCurrentTab('strategy')}
            />
          )}

          {/* Milestone 4: Executive Summaries & Product Strategy Reports */}
          {currentTab === 'strategy' && (
            <StrategyReportsPage
              onNavigateToRoadmap={() => setCurrentTab('roadmap')}
              onNavigateToPRD={(featureId) => {
                setActivePRDId(featureId);
                setCurrentTab('prds');
              }}
            />
          )}

          {/* Screen 9: System Architecture & Requirements */}
          {currentTab === 'documentation' && (
            <SystemArchitecturePage
              isBackendConnected={isBackendConnected}
            />
          )}
        </main>
      </div>

      {/* ── Conversational Product Copilot Drawer (Module 9) ── */}
      <CopilotDrawer
        isOpen={isCopilotOpen}
        onClose={() => setIsCopilotOpen(false)}
        feedbacks={feedbacks as any}
        isBackendConnected={isBackendConnected}
      />

      {/* ── Modern Settings Modal (Profile Customization, Theme & Workspace) ── */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        userProfile={userProfile}
        onSaveProfile={handleSaveProfile}
        onPurgeRecords={handleClearAllData}
        onNavigateToTab={(tab) => setCurrentTab(tab)}
        initialTab={settingsTab}
        userRole={authUser?.role || 'admin'}
      />

      {/* ── Floating 1-Click Agent 4 PM Assistant Launcher Button ── */}
      <button
        onClick={() => setIsCopilotOpen(prev => !prev)}
        style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          zIndex: 80,
          background: '#B8F065',
          color: '#0a0d14',
          border: '2.5px solid var(--border-color, #121212)',
          borderRadius: '50px',
          padding: '12px 20px',
          boxShadow: '4px 4px 0px var(--border-color, #121212)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          cursor: 'pointer',
          fontWeight: 800,
          fontFamily: "'Space Grotesk', sans-serif"
        }}
        title="Open Agent 4: Conversational Product Copilot Assistant"
      >
        <Bot size={20} color="#0a0d14" />
        <span className="font-bebas" style={{ fontSize: '1.05rem', letterSpacing: '0.04em' }}>
          AGENT 4: PM ASSISTANT
        </span>
        <Sparkles size={16} color="#0a0d14" />
      </button>


    </div>
  );
}

export default App;
