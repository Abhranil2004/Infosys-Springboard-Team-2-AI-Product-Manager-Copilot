import React, { useState, useEffect } from 'react';
import { 
  X, 
  User, 
  Palette, 
  Sliders, 
  Sun, 
  Moon, 
  Laptop, 
  Check, 
  RotateCcw, 
  CheckCircle2, 
  Sparkles, 
  Layers, 
  Trash2,
  ShieldCheck,
  UserPlus,
  Users,
  ShieldAlert,
  Ban,
  UserMinus
} from 'lucide-react';
import { UserProfile } from '../types';

export const AVATAR_PALETTES = [
  { id: 'blue', name: 'Royal Blue', gradient: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)', hex: '#2563eb' },
  { id: 'indigo', name: 'Electric Indigo', gradient: 'linear-gradient(135deg, #6366f1 0%, #4338ca 100%)', hex: '#6366f1' },
  { id: 'purple', name: 'Royal Violet', gradient: 'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)', hex: '#8b5cf6' },
  { id: 'emerald', name: 'Emerald Green', gradient: 'linear-gradient(135deg, #059669 0%, #047857 100%)', hex: '#059669' },
  { id: 'rose', name: 'Crimson Rose', gradient: 'linear-gradient(135deg, #e11d48 0%, #be123c 100%)', hex: '#e11d48' },
  { id: 'amber', name: 'Sunset Amber', gradient: 'linear-gradient(135deg, #d97706 0%, #b45309 100%)', hex: '#d97706' },
];

export const DEFAULT_USER_PROFILE: UserProfile = {
  name: 'Team 2',
  role: 'Product Team',
  email: 'team2.copilot@infosys.com',
  organization: 'Infosys Springboard',
  bio: 'AI Product Manager Copilot team delivering real-time customer feedback categorization and PRD synthesis.',
  avatarInitials: 'T2',
  avatarColor: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
  theme: 'light',
  compactDensity: false,
  enableNotifications: true,
};

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile;
  onSaveProfile: (updatedProfile: UserProfile) => void;
  onPurgeRecords?: () => void;
  onNavigateToTab?: (tab: string) => void;
  initialTab?: 'profile' | 'appearance' | 'preferences' | 'admins';
  userRole?: 'admin' | 'user';
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  userProfile,
  onSaveProfile,
  onPurgeRecords,
  onNavigateToTab,
  initialTab = 'profile',
  userRole = 'admin'
}) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'appearance' | 'preferences' | 'admins'>(initialTab);
  const [formData, setFormData] = useState<UserProfile>(userProfile);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);
  const [confirmPurge, setConfirmPurge] = useState<boolean>(false);

  // Admin Provisioning State
  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminCompany, setAdminCompany] = useState('Infosys Springboard Team 2');
  const [adminMsg, setAdminMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isAdminSubmitting, setIsAdminSubmitting] = useState(false);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [auditStats, setAuditStats] = useState<{ total_users: number; admin_count: number; customer_count: number; banned_count: number; total_logins: number } | null>(null);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);

  // Fetch users directory when admins tab is viewed
  const fetchUsers = async () => {
    setIsLoadingUsers(true);
    try {
      const res = await fetch('http://127.0.0.1:8000/api/v1/auth/users');
      if (res.ok) {
        const data = await res.json();
        setUsersList(data.users || []);
        if (data.stats) {
          setAuditStats(data.stats);
        }
      }
    } catch {
      // Backend offline
    } finally {
      setIsLoadingUsers(false);
    }
  };

  useEffect(() => {
    if (isOpen && activeTab === 'admins') {
      fetchUsers();
    }
  }, [isOpen, activeTab]);

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminMsg(null);

    if (!adminName.trim() || !adminEmail.trim() || !adminPassword.trim()) {
      setAdminMsg({ type: 'error', text: 'Please fill in all required fields.' });
      return;
    }

    if (adminPassword.length < 4) {
      setAdminMsg({ type: 'error', text: 'Admin password must be at least 4 characters long.' });
      return;
    }

    setIsAdminSubmitting(true);
    try {
      const res = await fetch('http://127.0.0.1:8000/api/v1/auth/create-admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: adminName.trim(),
          email: adminEmail.trim().toLowerCase(),
          password: adminPassword.trim(),
          company: adminCompany.trim() || 'Infosys Springboard Team 2'
        })
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setAdminMsg({ type: 'success', text: `Success: Admin account created for ${adminName} (${adminEmail})!` });
        setAdminName('');
        setAdminEmail('');
        setAdminPassword('');
        fetchUsers();
      } else {
        setAdminMsg({ type: 'error', text: data.detail || 'Failed to create admin account.' });
      }
    } catch {
      setAdminMsg({ type: 'error', text: 'Error connecting to backend server.' });
    } finally {
      setIsAdminSubmitting(false);
    }
  };

  const handlePromoteUser = async (email: string) => {
    try {
      const res = await fetch('http://127.0.0.1:8000/api/v1/auth/promote-admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setAdminMsg({ type: 'success', text: `User ${email} has been promoted to Admin!` });
        fetchUsers();
      } else {
        setAdminMsg({ type: 'error', text: data.detail || 'Promotion failed.' });
      }
    } catch {
      setAdminMsg({ type: 'error', text: 'Backend offline: Cannot promote user.' });
    }
  };

  const handleDemoteUser = async (email: string) => {
    try {
      const res = await fetch('http://127.0.0.1:8000/api/v1/auth/demote-admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setAdminMsg({ type: 'success', text: `Admin privilege removed for ${email}. User is now a Customer User.` });
        fetchUsers();
      } else {
        setAdminMsg({ type: 'error', text: data.detail || 'Action failed.' });
      }
    } catch {
      setAdminMsg({ type: 'error', text: 'Backend offline: Cannot change admin role.' });
    }
  };

  const handleBanUser = async (email: string) => {
    try {
      const res = await fetch('http://127.0.0.1:8000/api/v1/auth/ban-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setAdminMsg({ type: 'success', text: `Account ${email} has been suspended/banned.` });
        fetchUsers();
      } else {
        setAdminMsg({ type: 'error', text: data.detail || 'Ban action failed.' });
      }
    } catch {
      setAdminMsg({ type: 'error', text: 'Backend offline: Cannot ban user.' });
    }
  };

  const handleUnbanUser = async (email: string) => {
    try {
      const res = await fetch('http://127.0.0.1:8000/api/v1/auth/unban-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setAdminMsg({ type: 'success', text: `Account ${email} has been unbanned and restored.` });
        fetchUsers();
      } else {
        setAdminMsg({ type: 'error', text: data.detail || 'Unban action failed.' });
      }
    } catch {
      setAdminMsg({ type: 'error', text: 'Backend offline: Cannot unban user.' });
    }
  };

  const handleDeleteUser = async (email: string) => {
    if (!window.confirm(`Are you sure you want to permanently delete user ${email}? This cannot be undone.`)) {
      return;
    }
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/v1/auth/users/${encodeURIComponent(email)}`, {
        method: 'DELETE'
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setAdminMsg({ type: 'success', text: `User ${email} has been deleted from directory.` });
        fetchUsers();
      } else {
        setAdminMsg({ type: 'error', text: data.detail || 'Deletion failed.' });
      }
    } catch {
      setAdminMsg({ type: 'error', text: 'Backend offline: Cannot delete user.' });
    }
  };

  // Sync formData if userProfile changes
  React.useEffect(() => {
    setFormData(userProfile);
  }, [userProfile]);

  React.useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  if (!isOpen) return null;

  // Auto-generate initials when user changes Name
  const handleNameChange = (name: string) => {
    const parts = name.trim().split(/\s+/);
    let initials = '';
    if (parts.length >= 2) {
      initials = (parts[0][0] + parts[1][0]).toUpperCase();
    } else if (parts.length === 1 && parts[0].length > 0) {
      initials = parts[0].slice(0, 2).toUpperCase();
    } else {
      initials = 'T2';
    }
    setFormData(prev => ({
      ...prev,
      name,
      avatarInitials: initials
    }));
  };

  const handleSave = () => {
    onSaveProfile(formData);
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
      onClose();
    }, 600);
  };

  const handleReset = () => {
    setFormData(DEFAULT_USER_PROFILE);
    onSaveProfile(DEFAULT_USER_PROFILE);
  };

  return (
    <div 
      className="modal-backdrop" 
      onClick={onClose} 
      style={{ 
        zIndex: 1000, 
        backdropFilter: 'blur(4px)',
        backgroundColor: 'rgba(0, 0, 0, 0.65)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px'
      }}
    >
      <div 
        style={{ 
          maxWidth: '740px', 
          width: '95%', 
          padding: 0, 
          maxHeight: '90vh', 
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          background: 'var(--bg-card, #ffffff)',
          border: '3px solid var(--border-color, #121212)',
          borderRadius: '12px',
          boxShadow: '8px 8px 0px var(--border-color, #121212)',
          position: 'relative'
        }} 
        onClick={e => e.stopPropagation()}
      >
        {/* ── Modal Header ── */}
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between', 
          padding: '16px 22px', 
          borderBottom: '3px solid var(--border-color, #121212)',
          background: 'var(--bg-card, #ffffff)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ 
              width: '42px', 
              height: '42px', 
              borderRadius: '6px', 
              background: '#B8F065', 
              border: '2.5px solid var(--border-color, #121212)', 
              boxShadow: '2.5px 2.5px 0px var(--border-color, #121212)',
              color: '#121212', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center' 
            }}>
              <Sliders size={22} strokeWidth={2.5} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <h3 className="font-bebas" style={{ fontSize: '1.65rem', letterSpacing: '0.04em', margin: 0, color: 'var(--text-main, #121212)', lineHeight: 1 }}>
                  SETTINGS &amp; PREFERENCES
                </h3>
                <span className="retro-sticker-orange" style={{ fontSize: '0.65rem', padding: '1px 8px' }}>
                  WORKSPACE CONFIG
                </span>
              </div>
              <p style={{ fontSize: '0.74rem', color: 'var(--text-secondary, #64748b)', margin: '4px 0 0', fontFamily: 'Space Mono, monospace' }}>
                Configure PM profile, visual themes, and AI copilot system defaults
              </p>
            </div>
          </div>
          <button 
            className="retro-btn-brutalist"
            onClick={onClose} 
            style={{ 
              padding: '6px 8px',
              background: 'var(--bg-card, #ffffff)',
              color: 'var(--text-main, #121212)'
            }}
            title="Close Settings (Esc)"
          >
            <X size={18} strokeWidth={2.5} />
          </button>
        </div>

        {/* ── Navigation Tabs ── */}
        <div style={{ 
          display: 'flex', 
          gap: '10px', 
          padding: '12px 22px', 
          borderBottom: '2.5px solid var(--border-color, #121212)',
          background: 'var(--bg-surface, #f8fafc)',
          flexWrap: 'wrap'
        }}>
          <button
            onClick={() => setActiveTab('profile')}
            style={{
              padding: '8px 16px',
              border: '2px solid var(--border-color, #121212)',
              borderRadius: '6px',
              background: activeTab === 'profile' ? '#E85A37' : 'var(--bg-card, #ffffff)',
              color: activeTab === 'profile' ? '#ffffff' : 'var(--text-main, #121212)',
              fontWeight: 800,
              fontSize: '0.82rem',
              fontFamily: 'Space Mono, monospace',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              boxShadow: activeTab === 'profile' ? 'none' : '2.5px 2.5px 0px var(--border-color, #121212)',
              transform: activeTab === 'profile' ? 'translate(2px, 2px)' : 'none',
              transition: 'all 120ms ease'
            }}
          >
            <User size={16} strokeWidth={2.5} />
            <span>PROFILE</span>
          </button>

          <button
            onClick={() => setActiveTab('appearance')}
            style={{
              padding: '8px 16px',
              border: '2px solid var(--border-color, #121212)',
              borderRadius: '6px',
              background: activeTab === 'appearance' ? '#E85A37' : 'var(--bg-card, #ffffff)',
              color: activeTab === 'appearance' ? '#ffffff' : 'var(--text-main, #121212)',
              fontWeight: 800,
              fontSize: '0.82rem',
              fontFamily: 'Space Mono, monospace',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              boxShadow: activeTab === 'appearance' ? 'none' : '2.5px 2.5px 0px var(--border-color, #121212)',
              transform: activeTab === 'appearance' ? 'translate(2px, 2px)' : 'none',
              transition: 'all 120ms ease'
            }}
          >
            <Palette size={16} strokeWidth={2.5} />
            <span>APPEARANCE &amp; THEME</span>
          </button>

          <button
            onClick={() => setActiveTab('preferences')}
            style={{
              padding: '8px 16px',
              border: '2px solid var(--border-color, #121212)',
              borderRadius: '6px',
              background: activeTab === 'preferences' ? '#E85A37' : 'var(--bg-card, #ffffff)',
              color: activeTab === 'preferences' ? '#ffffff' : 'var(--text-main, #121212)',
              fontWeight: 800,
              fontSize: '0.82rem',
              fontFamily: 'Space Mono, monospace',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              boxShadow: activeTab === 'preferences' ? 'none' : '2.5px 2.5px 0px var(--border-color, #121212)',
              transform: activeTab === 'preferences' ? 'translate(2px, 2px)' : 'none',
              transition: 'all 120ms ease'
            }}
          >
            <Layers size={16} strokeWidth={2.5} />
            <span>WORKSPACE</span>
          </button>

          {userRole === 'admin' && (
            <button
              onClick={() => setActiveTab('admins')}
              style={{
                padding: '8px 16px',
                border: '2px solid var(--border-color, #121212)',
                borderRadius: '6px',
                background: activeTab === 'admins' ? '#2563eb' : 'var(--bg-card, #ffffff)',
                color: activeTab === 'admins' ? '#ffffff' : 'var(--text-main, #121212)',
                fontWeight: 800,
                fontSize: '0.82rem',
                fontFamily: 'Space Mono, monospace',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: activeTab === 'admins' ? 'none' : '2.5px 2.5px 0px var(--border-color, #121212)',
                transform: activeTab === 'admins' ? 'translate(2px, 2px)' : 'none',
                transition: 'all 120ms ease'
              }}
            >
              <ShieldCheck size={16} strokeWidth={2.5} />
              <span>TEAM &amp; ADMINS</span>
            </button>
          )}
        </div>

        {/* ── Tab Content Area ── */}
        <div style={{ padding: '22px', overflowY: 'auto', flex: 1, maxHeight: '60vh', background: 'var(--bg-card, #ffffff)' }}>

          {/* TAB 1: USER PROFILE */}
          {activeTab === 'profile' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Profile Card Preview */}
              <div style={{
                background: 'var(--bg-surface, #f8fafc)',
                border: '2.5px solid var(--border-color, #121212)',
                borderRadius: '8px',
                padding: '16px 20px',
                display: 'flex',
                alignItems: 'center',
                gap: '18px',
                boxShadow: '4px 4px 0px var(--border-color, #121212)'
              }}>
                <div style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '50%',
                  background: formData.avatarColor,
                  color: '#ffffff',
                  fontSize: '1.4rem',
                  fontWeight: 900,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '2.5px solid var(--border-color, #121212)',
                  boxShadow: '2.5px 2.5px 0px var(--border-color, #121212)',
                  flexShrink: 0
                }}>
                  {formData.avatarInitials || 'T2'}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <h4 className="font-bebas" style={{ margin: 0, fontSize: '1.4rem', letterSpacing: '0.03em', color: 'var(--text-main, #121212)' }}>
                      {formData.name || 'Your Name'}
                    </h4>
                    <span style={{ 
                      fontSize: '0.7rem', 
                      background: '#B8F065', 
                      color: '#121212',
                      padding: '2px 8px',
                      borderRadius: '4px',
                      fontWeight: 800,
                      border: '1.5px solid var(--border-color, #121212)',
                      fontFamily: 'Space Mono, monospace'
                    }}>
                      {formData.role || 'Role'}
                    </span>
                  </div>
                  <p style={{ margin: '4px 0 0', fontSize: '0.8rem', color: 'var(--text-secondary, #64748b)', fontFamily: 'Space Mono, monospace' }}>
                    {formData.email} · {formData.organization}
                  </p>
                  <p style={{ margin: '6px 0 0', fontSize: '0.78rem', color: 'var(--text-main, #121212)', fontStyle: 'italic' }}>
                    "{formData.bio || 'AI Product Manager'}"
                  </p>
                </div>
              </div>

              {/* Form Fields Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: 800, color: 'var(--text-main, #121212)', marginBottom: '6px', fontFamily: 'Space Mono, monospace' }}>
                    FULL NAME / IDENTIFIER
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={e => handleNameChange(e.target.value)}
                    placeholder="e.g. Abhranil Mukherjee / Team 2"
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      fontSize: '0.86rem',
                      borderRadius: '6px',
                      border: '2px solid var(--border-color, #121212)',
                      background: 'var(--bg-input, #ffffff)',
                      color: 'var(--text-main, #121212)',
                      outline: 'none',
                      boxShadow: '2px 2px 0px var(--border-color, #121212)'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: 800, color: 'var(--text-main, #121212)', marginBottom: '6px', fontFamily: 'Space Mono, monospace' }}>
                    ROLE / TITLE
                  </label>
                  <input
                    type="text"
                    value={formData.role}
                    onChange={e => setFormData(prev => ({ ...prev, role: e.target.value }))}
                    placeholder="e.g. Lead Product Manager"
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      fontSize: '0.86rem',
                      borderRadius: '6px',
                      border: '2px solid var(--border-color, #121212)',
                      background: 'var(--bg-input, #ffffff)',
                      color: 'var(--text-main, #121212)',
                      outline: 'none',
                      boxShadow: '2px 2px 0px var(--border-color, #121212)'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: 800, color: 'var(--text-main, #121212)', marginBottom: '6px', fontFamily: 'Space Mono, monospace' }}>
                    EMAIL ADDRESS
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={e => setFormData(prev => ({ ...prev, email: e.target.value }))}
                    placeholder="e.g. pm@company.com"
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      fontSize: '0.86rem',
                      borderRadius: '6px',
                      border: '2px solid var(--border-color, #121212)',
                      background: 'var(--bg-input, #ffffff)',
                      color: 'var(--text-main, #121212)',
                      outline: 'none',
                      boxShadow: '2px 2px 0px var(--border-color, #121212)'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: 800, color: 'var(--text-main, #121212)', marginBottom: '6px', fontFamily: 'Space Mono, monospace' }}>
                    ORGANIZATION / SQUAD
                  </label>
                  <input
                    type="text"
                    value={formData.organization}
                    onChange={e => setFormData(prev => ({ ...prev, organization: e.target.value }))}
                    placeholder="e.g. Infosys Springboard - Team 2"
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      fontSize: '0.86rem',
                      borderRadius: '6px',
                      border: '2px solid var(--border-color, #121212)',
                      background: 'var(--bg-input, #ffffff)',
                      color: 'var(--text-main, #121212)',
                      outline: 'none',
                      boxShadow: '2px 2px 0px var(--border-color, #121212)'
                    }}
                  />
                </div>
              </div>

              {/* Avatar Style & Initials */}
              <div>
                <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: 800, color: 'var(--text-main, #121212)', marginBottom: '8px', fontFamily: 'Space Mono, monospace' }}>
                  AVATAR INITIALS &amp; COLOR PALETTE
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
                  <div style={{ width: '90px' }}>
                    <input
                      type="text"
                      maxLength={3}
                      value={formData.avatarInitials}
                      onChange={e => setFormData(prev => ({ ...prev, avatarInitials: e.target.value.toUpperCase() }))}
                      placeholder="T2"
                      title="Custom avatar initials (up to 3 characters)"
                      style={{
                        width: '100%',
                        padding: '8px 10px',
                        fontSize: '0.9rem',
                        fontWeight: 900,
                        textAlign: 'center',
                        borderRadius: '6px',
                        border: '2px solid var(--border-color, #121212)',
                        background: 'var(--bg-input, #ffffff)',
                        color: 'var(--text-main, #121212)',
                        outline: 'none',
                        boxShadow: '2px 2px 0px var(--border-color, #121212)',
                        fontFamily: 'Space Mono, monospace'
                      }}
                    />
                  </div>

                  {/* Gradient Palettes */}
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                    {AVATAR_PALETTES.map(p => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, avatarColor: p.gradient }))}
                        title={p.name}
                        style={{
                          width: '36px',
                          height: '36px',
                          borderRadius: '50%',
                          background: p.gradient,
                          border: formData.avatarColor === p.gradient ? '3px solid var(--border-color, #121212)' : '2px solid var(--border-color, #121212)',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#ffffff',
                          boxShadow: formData.avatarColor === p.gradient ? '2px 2px 0px var(--border-color, #121212)' : 'none',
                          transition: 'all 120ms ease',
                          transform: formData.avatarColor === p.gradient ? 'scale(1.15)' : 'scale(1)'
                        }}
                      >
                        {formData.avatarColor === p.gradient && <Check size={16} strokeWidth={3} />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bio & Focus Area */}
              <div>
                <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: 800, color: 'var(--text-main, #121212)', marginBottom: '6px', fontFamily: 'Space Mono, monospace' }}>
                  BIO / PRODUCT FOCUS
                </label>
                <textarea
                  rows={2}
                  value={formData.bio}
                  onChange={e => setFormData(prev => ({ ...prev, bio: e.target.value }))}
                  placeholder="Tell the team about your product focus, responsibilities, or copilot goals..."
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    fontSize: '0.84rem',
                    borderRadius: '6px',
                    border: '2px solid var(--border-color, #121212)',
                    background: 'var(--bg-input, #ffffff)',
                    color: 'var(--text-main, #121212)',
                    outline: 'none',
                    resize: 'vertical',
                    boxShadow: '2px 2px 0px var(--border-color, #121212)'
                  }}
                />
              </div>
            </div>
          )}

          {/* TAB 2: APPEARANCE & THEME */}
          {activeTab === 'appearance' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: 900, color: 'var(--text-main, #121212)', fontFamily: 'Space Mono, monospace' }}>
                    THEME MODE SELECTION
                  </label>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary, #64748b)', fontFamily: 'Space Mono, monospace' }}>
                    NEO-BRUTALIST COLOR THEMES
                  </span>
                </div>
                
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
                  
                  {/* Light Theme Card */}
                  <div
                    onClick={() => {
                      const updated = { ...formData, theme: 'light' as const };
                      setFormData(updated);
                      onSaveProfile(updated);
                    }}
                    style={{
                      border: '2.5px solid var(--border-color, #121212)',
                      background: formData.theme === 'light' ? '#B8F065' : 'var(--bg-card, #ffffff)',
                      color: formData.theme === 'light' ? '#0a0d14' : 'var(--text-main, #121212)',
                      borderRadius: '8px',
                      padding: '16px',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '10px',
                      transition: 'all 150ms ease',
                      boxShadow: formData.theme === 'light' ? '4px 4px 0px var(--border-color, #121212)' : '2px 2px 0px var(--border-color, #121212)',
                      transform: formData.theme === 'light' ? 'translate(-2px, -2px)' : 'none'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ 
                          width: '32px', 
                          height: '32px', 
                          borderRadius: '6px', 
                          background: formData.theme === 'light' ? '#ffffff' : 'var(--bg-surface, #f8fafc)', 
                          border: '2px solid var(--border-color, #121212)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}>
                          <Sun size={18} color="#f59e0b" strokeWidth={2.5} />
                        </div>
                        <span className="font-bebas" style={{ 
                          fontSize: '1.25rem', 
                          letterSpacing: '0.04em',
                          color: formData.theme === 'light' ? '#0a0d14' : 'var(--text-main, #121212)'
                        }}>
                          LIGHT MODE
                        </span>
                      </div>
                      {formData.theme === 'light' && (
                        <div style={{ background: '#121212', color: '#B8F065', borderRadius: '50%', padding: '2px', display: 'flex' }}>
                          <CheckCircle2 size={18} />
                        </div>
                      )}
                    </div>
                    <p style={{ 
                      margin: 0, 
                      fontSize: '0.74rem', 
                      color: formData.theme === 'light' ? '#1f2937' : 'var(--text-secondary, #64748b)', 
                      fontWeight: 600,
                      lineHeight: 1.45
                    }}>
                      Editorial high-contrast white &amp; cream canvas with bold brutalist black borders.
                    </p>
                  </div>

                  {/* Dark Theme Card */}
                  <div
                    onClick={() => {
                      const updated = { ...formData, theme: 'dark' as const };
                      setFormData(updated);
                      onSaveProfile(updated);
                    }}
                    style={{
                      border: '2.5px solid var(--border-color, #121212)',
                      background: formData.theme === 'dark' ? '#0f172a' : 'var(--bg-card, #ffffff)',
                      color: formData.theme === 'dark' ? '#f8fafc' : 'var(--text-main, #121212)',
                      borderRadius: '8px',
                      padding: '16px',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '10px',
                      transition: 'all 150ms ease',
                      boxShadow: formData.theme === 'dark' ? '4px 4px 0px var(--border-color, #121212)' : '2px 2px 0px var(--border-color, #121212)',
                      transform: formData.theme === 'dark' ? 'translate(-2px, -2px)' : 'none'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ 
                          width: '32px', 
                          height: '32px', 
                          borderRadius: '6px', 
                          background: formData.theme === 'dark' ? '#1e293b' : 'var(--bg-surface, #f8fafc)', 
                          border: '2px solid var(--border-color, #121212)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}>
                          <Moon size={18} color="#818cf8" strokeWidth={2.5} />
                        </div>
                        <span className="font-bebas" style={{ 
                          fontSize: '1.25rem', 
                          letterSpacing: '0.04em',
                          color: formData.theme === 'dark' ? '#f8fafc' : 'var(--text-main, #121212)'
                        }}>
                          DARK MODE
                        </span>
                      </div>
                      {formData.theme === 'dark' && (
                        <div style={{ background: '#B8F065', color: '#121212', borderRadius: '50%', padding: '2px', display: 'flex' }}>
                          <CheckCircle2 size={18} />
                        </div>
                      )}
                    </div>
                    <p style={{ 
                      margin: 0, 
                      fontSize: '0.74rem', 
                      color: formData.theme === 'dark' ? '#cbd5e1' : 'var(--text-secondary, #64748b)', 
                      fontWeight: 600,
                      lineHeight: 1.45
                    }}>
                      Sleek midnight obsidian with high-energy neon green accents and crisp readable text.
                    </p>
                  </div>

                  {/* System Sync Card */}
                  <div
                    onClick={() => {
                      const updated = { ...formData, theme: 'system' as const };
                      setFormData(updated);
                      onSaveProfile(updated);
                    }}
                    style={{
                      border: '2.5px solid var(--border-color, #121212)',
                      background: formData.theme === 'system' ? '#38bdf8' : 'var(--bg-card, #ffffff)',
                      color: formData.theme === 'system' ? '#0a0d14' : 'var(--text-main, #121212)',
                      borderRadius: '8px',
                      padding: '16px',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '10px',
                      transition: 'all 150ms ease',
                      boxShadow: formData.theme === 'system' ? '4px 4px 0px var(--border-color, #121212)' : '2px 2px 0px var(--border-color, #121212)',
                      transform: formData.theme === 'system' ? 'translate(-2px, -2px)' : 'none'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ 
                          width: '32px', 
                          height: '32px', 
                          borderRadius: '6px', 
                          background: formData.theme === 'system' ? '#ffffff' : 'var(--bg-surface, #f8fafc)', 
                          border: '2px solid var(--border-color, #121212)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}>
                          <Laptop size={18} color="#0284c7" strokeWidth={2.5} />
                        </div>
                        <span className="font-bebas" style={{ 
                          fontSize: '1.25rem', 
                          letterSpacing: '0.04em',
                          color: formData.theme === 'system' ? '#0a0d14' : 'var(--text-main, #121212)'
                        }}>
                          SYSTEM SYNC
                        </span>
                      </div>
                      {formData.theme === 'system' && (
                        <div style={{ background: '#121212', color: '#38bdf8', borderRadius: '50%', padding: '2px', display: 'flex' }}>
                          <CheckCircle2 size={18} />
                        </div>
                      )}
                    </div>
                    <p style={{ 
                      margin: 0, 
                      fontSize: '0.74rem', 
                      color: formData.theme === 'system' ? '#0f172a' : 'var(--text-secondary, #64748b)', 
                      fontWeight: 600,
                      lineHeight: 1.45
                    }}>
                      Dynamically detects OS dark/light preferences to match your operating environment.
                    </p>
                  </div>

                </div>
              </div>

              {/* Density and Notifications */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', borderTop: '2.5px solid var(--border-color, #121212)', paddingTop: '18px' }}>
                <label style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'space-between', 
                  cursor: 'pointer',
                  padding: '14px 16px',
                  border: '2px solid var(--border-color, #121212)',
                  borderRadius: '8px',
                  background: 'var(--bg-surface, #f8fafc)',
                  boxShadow: '3px 3px 0px var(--border-color, #121212)'
                }}>
                  <div>
                    <span style={{ fontSize: '0.84rem', fontWeight: 800, color: 'var(--text-main, #121212)', fontFamily: 'Space Mono, monospace' }}>
                      COMPACT TABLE &amp; CARD DENSITY
                    </span>
                    <p style={{ margin: '3px 0 0', fontSize: '0.74rem', color: 'var(--text-secondary, #64748b)' }}>
                      Reduces vertical padding across feedback tables and metrics for high-density monitors
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={formData.compactDensity}
                    onChange={e => {
                      const updated = { ...formData, compactDensity: e.target.checked };
                      setFormData(updated);
                      onSaveProfile(updated);
                    }}
                    style={{ width: '20px', height: '20px', accentColor: '#121212', cursor: 'pointer' }}
                  />
                </label>

                <label style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'space-between', 
                  cursor: 'pointer',
                  padding: '14px 16px',
                  border: '2px solid var(--border-color, #121212)',
                  borderRadius: '8px',
                  background: 'var(--bg-surface, #f8fafc)',
                  boxShadow: '3px 3px 0px var(--border-color, #121212)'
                }}>
                  <div>
                    <span style={{ fontSize: '0.84rem', fontWeight: 800, color: 'var(--text-main, #121212)', fontFamily: 'Space Mono, monospace' }}>
                      IN-APP NOTIFICATIONS &amp; TOAST ALERTS
                    </span>
                    <p style={{ margin: '3px 0 0', fontSize: '0.74rem', color: 'var(--text-secondary, #64748b)' }}>
                      Show real-time toast confirmations upon feedback import, PRD generation, and data refreshes
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={formData.enableNotifications}
                    onChange={e => setFormData(prev => ({ ...prev, enableNotifications: e.target.checked }))}
                    style={{ width: '20px', height: '20px', accentColor: '#121212', cursor: 'pointer' }}
                  />
                </label>
              </div>

            </div>
          )}

          {/* TAB 3: WORKSPACE & COPILOT PREFERENCES */}
          {activeTab === 'preferences' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <div style={{
                background: '#B8F065',
                border: '2.5px solid var(--border-color, #121212)',
                borderRadius: '8px',
                padding: '14px 18px',
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                boxShadow: '4px 4px 0px var(--border-color, #121212)',
                color: '#121212'
              }}>
                <Sparkles size={24} strokeWidth={2.5} />
                <div>
                  <h4 className="font-bebas" style={{ margin: 0, fontSize: '1.25rem', letterSpacing: '0.04em' }}>
                    COPILOT INTELLIGENT ENGINE SETTINGS
                  </h4>
                  <p style={{ margin: '2px 0 0', fontSize: '0.74rem', fontFamily: 'Space Mono, monospace', fontWeight: 600 }}>
                    Tune feedback classification thresholds, RICE weightings, and AI provider defaults
                  </p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '14px' }}>
                <div style={{ 
                  background: 'var(--bg-surface, #f8fafc)', 
                  padding: '14px 16px', 
                  borderRadius: '8px', 
                  border: '2px solid var(--border-color, #121212)',
                  boxShadow: '3px 3px 0px var(--border-color, #121212)'
                }}>
                  <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: 800, color: 'var(--text-main, #121212)', marginBottom: '4px', fontFamily: 'Space Mono, monospace' }}>
                    DEFAULT LLM ENGINE (VIA .ENV)
                  </label>
                  <p style={{ fontSize: '0.74rem', color: 'var(--text-secondary, #64748b)', margin: '0 0 10px' }}>
                    Configured in server .env (Groq LLaMA 3.3, Gemini 1.5, or Claude)
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-main, #121212)', fontFamily: 'Space Mono, monospace' }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }} />
                    <span>Active: Groq / Heuristic LangChain Hybrid</span>
                  </div>
                </div>

                <div style={{ 
                  background: 'var(--bg-surface, #f8fafc)', 
                  padding: '14px 16px', 
                  borderRadius: '8px', 
                  border: '2px solid var(--border-color, #121212)',
                  boxShadow: '3px 3px 0px var(--border-color, #121212)'
                }}>
                  <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: 800, color: 'var(--text-main, #121212)', marginBottom: '4px', fontFamily: 'Space Mono, monospace' }}>
                    FEEDBACK SENTIMENT SENSITIVITY
                  </label>
                  <p style={{ fontSize: '0.74rem', color: 'var(--text-secondary, #64748b)', margin: '0 0 10px' }}>
                    Auto-categorizes sentiment polarity on CSV imports
                  </p>
                  <select style={{
                    width: '100%',
                    padding: '8px 10px',
                    fontSize: '0.82rem',
                    borderRadius: '6px',
                    border: '2px solid var(--border-color, #121212)',
                    background: 'var(--bg-input, #ffffff)',
                    color: 'var(--text-main, #121212)',
                    fontFamily: 'Space Mono, monospace',
                    fontWeight: 700
                  }}>
                    <option value="balanced">Balanced (Recommended)</option>
                    <option value="strict">Strict (Prioritize Critical Issues)</option>
                    <option value="lenient">Lenient (Broad Feature Ideas)</option>
                  </select>
                </div>
              </div>

              <div style={{ 
                background: 'var(--bg-surface, #f8fafc)', 
                padding: '14px 16px', 
                borderRadius: '8px', 
                border: '2px solid var(--border-color, #121212)',
                boxShadow: '3px 3px 0px var(--border-color, #121212)'
              }}>
                <h5 className="font-bebas" style={{ margin: '0 0 6px', fontSize: '1.15rem', letterSpacing: '0.03em', color: 'var(--text-main, #121212)' }}>
                  PRIORITIZATION ALGORITHM (RICE)
                </h5>
                <p style={{ margin: '0 0 10px', fontSize: '0.76rem', color: 'var(--text-secondary, #64748b)' }}>
                  Formula: <code style={{ color: '#E85A37', fontWeight: 800, fontFamily: 'Space Mono, monospace' }}>RICE = (Reach × Impact × Confidence) / Effort</code>
                </p>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '0.74rem', background: 'var(--bg-card, #ffffff)', border: '1.5px solid var(--border-color, #121212)', padding: '3px 8px', borderRadius: '4px', color: 'var(--text-main, #121212)', fontFamily: 'Space Mono, monospace', fontWeight: 700 }}>
                    Default Reach: Monthly Active Users
                  </span>
                  <span style={{ fontSize: '0.74rem', background: 'var(--bg-card, #ffffff)', border: '1.5px solid var(--border-color, #121212)', padding: '3px 8px', borderRadius: '4px', color: 'var(--text-main, #121212)', fontFamily: 'Space Mono, monospace', fontWeight: 700 }}>
                    Impact Scale: 0.5 to 5.0
                  </span>
                </div>
              </div>

              {/* Developer & Technical Architecture Specs */}
              {onNavigateToTab && (
                <div style={{ 
                  background: 'var(--bg-surface, #f8fafc)', 
                  padding: '14px 16px', 
                  borderRadius: '8px', 
                  border: '2px solid var(--border-color, #121212)',
                  boxShadow: '3px 3px 0px var(--border-color, #121212)',
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'space-between',
                  gap: '12px'
                }}>
                  <div>
                    <h5 className="font-bebas" style={{ margin: '0 0 4px', fontSize: '1.15rem', letterSpacing: '0.03em', color: 'var(--text-main, #121212)' }}>
                      SYSTEM ARCHITECTURE &amp; TECHNICAL SPECS
                    </h5>
                    <p style={{ margin: 0, fontSize: '0.74rem', color: 'var(--text-secondary, #64748b)' }}>
                      Developer documentation, REST API contract endpoints, and subsystem schema
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigateToTab('documentation');
                      onClose();
                    }}
                    className="retro-btn-brutalist"
                    style={{ fontSize: '0.76rem', padding: '6px 14px', background: 'var(--bg-card, #ffffff)', whiteSpace: 'nowrap' }}
                  >
                    VIEW SPECS
                  </button>
                </div>
              )}

              {/* Workspace Data Maintenance */}
              {onPurgeRecords && (
                <div style={{ 
                  background: 'var(--bg-surface, #f8fafc)', 
                  padding: '14px 16px', 
                  borderRadius: '8px', 
                  border: '2px solid var(--border-color, #121212)',
                  boxShadow: '3px 3px 0px var(--border-color, #121212)',
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'space-between',
                  gap: '12px'
                }}>
                  <div>
                    <h5 className="font-bebas" style={{ margin: '0 0 4px', fontSize: '1.15rem', letterSpacing: '0.03em', color: '#dc2626' }}>
                      RESET WORKSPACE DATA
                    </h5>
                    <p style={{ margin: 0, fontSize: '0.74rem', color: 'var(--text-secondary, #64748b)' }}>
                      Purge cached feedback records and start with a clean workspace
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (!confirmPurge) {
                        setConfirmPurge(true);
                        setTimeout(() => setConfirmPurge(false), 4000);
                      } else {
                        onPurgeRecords();
                        setConfirmPurge(false);
                        onClose();
                      }
                    }}
                    className="retro-btn-brutalist"
                    style={{ 
                      color: '#ffffff', 
                      background: confirmPurge ? '#b91c1c' : '#dc2626',
                      fontSize: '0.76rem',
                      padding: '6px 14px',
                      whiteSpace: 'nowrap',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                  >
                    <Trash2 size={14} />
                    <span>{confirmPurge ? 'CONFIRM PURGE' : 'PURGE ALL RECORDS'}</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: TEAM & ADMINS (Strictly Admin Feature) */}
          {activeTab === 'admins' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <ShieldCheck size={20} color="#2563eb" />
                  <h4 className="font-bebas" style={{ fontSize: '1.4rem', letterSpacing: '0.04em', margin: 0, color: 'var(--text-main, #121212)' }}>
                    TEAM &amp; ADMIN ACCESS GOVERNANCE
                  </h4>
                </div>
                <p style={{ margin: '4px 0 0', fontSize: '0.78rem', color: 'var(--text-secondary, #64748b)' }}>
                  As an authenticated Product Manager Admin, you can provision the next admin account or promote customer users to full workspace administration.
                </p>
              </div>

              {/* Status Alert */}
              {adminMsg && (
                <div style={{
                  padding: '10px 14px',
                  borderRadius: '6px',
                  border: `2px solid ${adminMsg.type === 'success' ? '#059669' : '#dc2626'}`,
                  background: adminMsg.type === 'success' ? '#ecfdf5' : '#fee2e2',
                  color: adminMsg.type === 'success' ? '#065f46' : '#991b1b',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  {adminMsg.type === 'success' ? <CheckCircle2 size={16} /> : <ShieldAlert size={16} />}
                  <span>{adminMsg.text}</span>
                </div>
              )}

              {/* Real-time Audit & Activity Stats */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '10px' }}>
                <div style={{
                  padding: '10px 12px',
                  background: 'var(--bg-card, #ffffff)',
                  border: '2px solid var(--border-color, #121212)',
                  boxShadow: '2px 2px 0px var(--border-color, #121212)',
                  borderRadius: '6px'
                }}>
                  <div style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--text-secondary, #64748b)', fontFamily: 'Space Mono, monospace' }}>
                    TOTAL USERS
                  </div>
                  <div className="font-bebas" style={{ fontSize: '1.6rem', color: 'var(--text-main, #121212)', lineHeight: 1.1 }}>
                    {auditStats?.total_users ?? usersList.length}
                  </div>
                </div>

                <div style={{
                  padding: '10px 12px',
                  background: 'rgba(37, 99, 235, 0.06)',
                  border: '2px solid #2563eb',
                  boxShadow: '2px 2px 0px #2563eb',
                  borderRadius: '6px'
                }}>
                  <div style={{ fontSize: '0.68rem', fontWeight: 800, color: '#2563eb', fontFamily: 'Space Mono, monospace' }}>
                    ACTIVE ADMINS
                  </div>
                  <div className="font-bebas" style={{ fontSize: '1.6rem', color: '#1d4ed8', lineHeight: 1.1 }}>
                    {auditStats?.admin_count ?? usersList.filter(u => u.role === 'admin').length}
                  </div>
                </div>

                <div style={{
                  padding: '10px 12px',
                  background: 'rgba(5, 150, 105, 0.06)',
                  border: '2px solid #059669',
                  boxShadow: '2px 2px 0px #059669',
                  borderRadius: '6px'
                }}>
                  <div style={{ fontSize: '0.68rem', fontWeight: 800, color: '#059669', fontFamily: 'Space Mono, monospace' }}>
                    CUSTOMER USERS
                  </div>
                  <div className="font-bebas" style={{ fontSize: '1.6rem', color: '#047857', lineHeight: 1.1 }}>
                    {auditStats?.customer_count ?? usersList.filter(u => u.role !== 'admin').length}
                  </div>
                </div>

                <div style={{
                  padding: '10px 12px',
                  background: 'rgba(217, 119, 6, 0.06)',
                  border: '2px solid #d97706',
                  boxShadow: '2px 2px 0px #d97706',
                  borderRadius: '6px'
                }}>
                  <div style={{ fontSize: '0.68rem', fontWeight: 800, color: '#d97706', fontFamily: 'Space Mono, monospace' }}>
                    TOTAL LOGINS
                  </div>
                  <div className="font-bebas" style={{ fontSize: '1.6rem', color: '#b45309', lineHeight: 1.1 }}>
                    {auditStats?.total_logins ?? usersList.reduce((acc, u) => acc + (u.login_count || 0), 0)}
                  </div>
                </div>

                <div style={{
                  padding: '10px 12px',
                  background: 'rgba(220, 38, 38, 0.06)',
                  border: '2px solid #dc2626',
                  boxShadow: '2px 2px 0px #dc2626',
                  borderRadius: '6px'
                }}>
                  <div style={{ fontSize: '0.68rem', fontWeight: 800, color: '#dc2626', fontFamily: 'Space Mono, monospace' }}>
                    BANNED USERS
                  </div>
                  <div className="font-bebas" style={{ fontSize: '1.6rem', color: '#b91c1c', lineHeight: 1.1 }}>
                    {auditStats?.banned_count ?? usersList.filter(u => u.is_banned).length}
                  </div>
                </div>
              </div>

              {/* Form: Create Next Admin */}
              <div 
                style={{
                  background: 'var(--bg-surface, #f8fafc)',
                  border: '2px solid var(--border-color, #121212)',
                  borderRadius: '8px',
                  padding: '18px',
                  boxShadow: '3px 3px 0px var(--border-color, #121212)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
                  <UserPlus size={18} color="#2563eb" />
                  <span className="font-bebas" style={{ fontSize: '1.2rem', letterSpacing: '0.04em' }}>
                    PROVISION NEXT ADMIN ACCOUNT
                  </span>
                </div>

                <form onSubmit={handleCreateAdmin} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  <div>
                    <label style={{ display: 'block', fontWeight: 700, fontSize: '0.78rem', marginBottom: '4px' }}>
                      Admin Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={adminName}
                      onChange={e => setAdminName(e.target.value)}
                      placeholder="e.g. Lead Product Manager"
                      style={{
                        width: '100%',
                        padding: '8px 10px',
                        borderRadius: '6px',
                        border: '2px solid var(--border-color, #121212)',
                        background: 'var(--bg-card, #ffffff)',
                        color: 'var(--text-main, #121212)',
                        fontSize: '0.84rem'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontWeight: 700, fontSize: '0.78rem', marginBottom: '4px' }}>
                      Admin Work Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={adminEmail}
                      onChange={e => setAdminEmail(e.target.value)}
                      placeholder="e.g. admin.next@copilot.ai"
                      style={{
                        width: '100%',
                        padding: '8px 10px',
                        borderRadius: '6px',
                        border: '2px solid var(--border-color, #121212)',
                        background: 'var(--bg-card, #ffffff)',
                        color: 'var(--text-main, #121212)',
                        fontSize: '0.84rem'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontWeight: 700, fontSize: '0.78rem', marginBottom: '4px' }}>
                      Secure Password *
                    </label>
                    <input
                      type="password"
                      required
                      value={adminPassword}
                      onChange={e => setAdminPassword(e.target.value)}
                      placeholder="Minimum 4 characters"
                      style={{
                        width: '100%',
                        padding: '8px 10px',
                        borderRadius: '6px',
                        border: '2px solid var(--border-color, #121212)',
                        background: 'var(--bg-card, #ffffff)',
                        color: 'var(--text-main, #121212)',
                        fontSize: '0.84rem'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontWeight: 700, fontSize: '0.78rem', marginBottom: '4px' }}>
                      Team / Organization
                    </label>
                    <input
                      type="text"
                      value={adminCompany}
                      onChange={e => setAdminCompany(e.target.value)}
                      placeholder="Infosys Springboard Team 2"
                      style={{
                        width: '100%',
                        padding: '8px 10px',
                        borderRadius: '6px',
                        border: '2px solid var(--border-color, #121212)',
                        background: 'var(--bg-card, #ffffff)',
                        color: 'var(--text-main, #121212)',
                        fontSize: '0.84rem'
                      }}
                    />
                  </div>

                  <div style={{ gridColumn: 'span 2', display: 'flex', justifyContent: 'flex-end', marginTop: '4px' }}>
                    <button
                      type="submit"
                      disabled={isAdminSubmitting}
                      className="retro-btn-brutalist"
                      style={{
                        padding: '8px 20px',
                        fontSize: '0.95rem',
                        background: '#2563eb',
                        color: '#ffffff',
                        border: '2px solid var(--border-color, #121212)',
                        boxShadow: '2.5px 2.5px 0px var(--border-color, #121212)'
                      }}
                    >
                      <ShieldCheck size={16} />
                      <span>{isAdminSubmitting ? 'PROVISIONING...' : 'CREATE ADMIN ACCOUNT'}</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* Directory of System Accounts */}
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Users size={16} color="#059669" />
                    <span className="font-bebas" style={{ fontSize: '1.2rem', letterSpacing: '0.04em' }}>
                      ACCOUNT ACCESS CONTROL &amp; USER DIRECTORY ({usersList.length})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={fetchUsers}
                    style={{
                      background: 'var(--bg-card, #ffffff)',
                      border: '1.5px solid var(--border-color, #121212)',
                      padding: '3px 8px',
                      borderRadius: '4px',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    REFRESH
                  </button>
                </div>

                {isLoadingUsers ? (
                  <div style={{ padding: '16px', textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-secondary, #64748b)' }}>
                    Loading user directory...
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {usersList.map((u: any, idx: number) => {
                      const isAdm = u.role === 'admin';
                      const isBanned = Boolean(u.is_banned);
                      return (
                        <div
                          key={u.email || idx}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '12px 14px',
                            borderRadius: '6px',
                            border: `2px solid ${isBanned ? '#dc2626' : isAdm ? '#2563eb' : 'var(--border-color, #121212)'}`,
                            background: isBanned ? '#fee2e2' : isAdm ? 'rgba(37, 99, 235, 0.04)' : 'var(--bg-surface, #f8fafc)',
                            boxShadow: '2px 2px 0px var(--border-color, #121212)',
                            gap: '12px',
                            flexWrap: 'wrap'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: '220px' }}>
                            <div style={{
                              width: '36px',
                              height: '36px',
                              borderRadius: '6px',
                              background: isBanned ? '#dc2626' : isAdm ? '#2563eb' : '#B8F065',
                              color: isBanned || isAdm ? '#ffffff' : '#121212',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: 800,
                              fontSize: '0.8rem',
                              border: '1.5px solid var(--border-color, #121212)'
                            }}>
                              {(u.name || 'U').slice(0, 2).toUpperCase()}
                            </div>
                            <div>
                              <div style={{ fontWeight: 800, fontSize: '0.86rem', color: 'var(--text-main, #121212)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <span>{u.name}</span>
                                {isBanned && (
                                  <span style={{ fontSize: '0.62rem', background: '#b91c1c', color: '#ffffff', padding: '1px 5px', borderRadius: '4px', fontWeight: 900 }}>
                                    BANNED
                                  </span>
                                )}
                              </div>
                              <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary, #64748b)' }}>
                                {u.email} {u.company ? `· ${u.company}` : ''}
                              </div>
                              {/* Login Activity Tracker */}
                              <div style={{ fontSize: '0.68rem', color: 'var(--text-muted, #64748b)', marginTop: '2px', fontFamily: 'Space Mono, monospace' }}>
                                ⚡ Logins: <strong>{u.login_count || 0}</strong> {u.last_login ? `· Last: ${new Date(u.last_login).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}` : ''}
                              </div>
                            </div>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                            {/* Role Badge */}
                            <span 
                              className={isAdm ? "retro-sticker-orange" : "retro-sticker-lime"}
                              style={{ fontSize: '0.68rem', padding: '2px 8px' }}
                            >
                              {isAdm ? 'PM ADMIN' : 'CUSTOMER USER'}
                            </span>

                            {/* Role Management: Promote to Admin OR Demote to User */}
                            {!isAdm ? (
                              <button
                                type="button"
                                onClick={() => handlePromoteUser(u.email)}
                                className="retro-btn-brutalist"
                                style={{
                                  fontSize: '0.72rem',
                                  padding: '4px 8px',
                                  background: '#B8F065',
                                  color: '#121212',
                                  border: '1.5px solid var(--border-color, #121212)',
                                  boxShadow: '1.5px 1.5px 0px var(--border-color, #121212)'
                                }}
                                title="Elevate this user to Product Manager Admin"
                              >
                                <ShieldCheck size={12} />
                                <span>MAKE ADMIN</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleDemoteUser(u.email)}
                                className="retro-btn-brutalist"
                                style={{
                                  fontSize: '0.72rem',
                                  padding: '4px 8px',
                                  background: 'var(--bg-card, #ffffff)',
                                  color: '#d97706',
                                  border: '1.5px solid var(--border-color, #121212)',
                                  boxShadow: '1.5px 1.5px 0px var(--border-color, #121212)'
                                }}
                                title="Demote admin back to Customer User"
                              >
                                <UserMinus size={12} />
                                <span>REMOVE ADMIN</span>
                              </button>
                            )}

                            {/* Ban / Unban Toggle */}
                            {!isBanned ? (
                              <button
                                type="button"
                                onClick={() => handleBanUser(u.email)}
                                className="retro-btn-brutalist"
                                style={{
                                  fontSize: '0.72rem',
                                  padding: '4px 8px',
                                  background: '#fee2e2',
                                  color: '#dc2626',
                                  border: '1.5px solid #dc2626',
                                  boxShadow: '1.5px 1.5px 0px var(--border-color, #121212)'
                                }}
                                title="Suspend/ban this user from accessing workspace"
                              >
                                <Ban size={12} />
                                <span>BAN USER</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleUnbanUser(u.email)}
                                className="retro-btn-brutalist"
                                style={{
                                  fontSize: '0.72rem',
                                  padding: '4px 8px',
                                  background: '#ecfdf5',
                                  color: '#059669',
                                  border: '1.5px solid #059669',
                                  boxShadow: '1.5px 1.5px 0px var(--border-color, #121212)'
                                }}
                                title="Reinstate banned user account"
                              >
                                <CheckCircle2 size={12} />
                                <span>UNBAN USER</span>
                              </button>
                            )}

                            {/* Delete User */}
                            <button
                              type="button"
                              onClick={() => handleDeleteUser(u.email)}
                              style={{
                                background: 'transparent',
                                border: 'none',
                                color: '#94a3b8',
                                cursor: 'pointer',
                                padding: '4px',
                                display: 'flex',
                                alignItems: 'center'
                              }}
                              title="Delete user permanently"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* ── Action Buttons Footer ── */}
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between', 
          padding: '14px 22px', 
          borderTop: '3px solid var(--border-color, #121212)',
          background: 'var(--bg-surface, #f8fafc)'
        }}>
          <button
            type="button"
            onClick={handleReset}
            className="retro-btn-brutalist"
            style={{
              background: 'var(--bg-card, #ffffff)',
              color: 'var(--text-main, #121212)',
              border: '2px solid var(--border-color, #121212)',
              boxShadow: '2.5px 2.5px 0px var(--border-color, #121212)',
              fontSize: '0.84rem',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 16px',
              cursor: 'pointer'
            }}
          >
            <RotateCcw size={14} />
            <span>RESET TO DEFAULTS</span>
          </button>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              type="button"
              className="retro-btn-brutalist"
              onClick={onClose}
              style={{ 
                padding: '8px 22px', 
                fontSize: '0.84rem', 
                fontWeight: 800,
                background: 'var(--bg-card, #ffffff)', 
                color: 'var(--text-main, #121212)',
                border: '2px solid var(--border-color, #121212)',
                boxShadow: '2.5px 2.5px 0px var(--border-color, #121212)',
                cursor: 'pointer'
              }}
            >
              CANCEL
            </button>
            <button
              type="button"
              className="retro-btn-brutalist"
              onClick={handleSave}
              style={{ 
                background: '#B8F065', 
                color: '#0a0d14',
                padding: '8px 24px', 
                fontSize: '0.84rem', 
                fontWeight: 900,
                border: '2px solid var(--border-color, #121212)',
                boxShadow: '2.5px 2.5px 0px var(--border-color, #121212)',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                cursor: 'pointer'
              }}
            >
              {saveSuccess ? (
                <>
                  <Check size={16} strokeWidth={3} />
                  <span>SAVED!</span>
                </>
              ) : (
                <span>SAVE CHANGES</span>
              )}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
