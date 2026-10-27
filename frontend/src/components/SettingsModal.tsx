import React, { useState } from 'react';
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
  Trash2 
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

export const ACCENT_PALETTES = [
  { id: 'blue', name: 'Classic Blue', hex: '#2563eb' },
  { id: 'indigo', name: 'Electric Indigo', hex: '#6366f1' },
  { id: 'violet', name: 'Royal Violet', hex: '#8b5cf6' },
  { id: 'emerald', name: 'Emerald', hex: '#059669' },
  { id: 'rose', name: 'Rose', hex: '#e11d48' },
  { id: 'amber', name: 'Amber', hex: '#d97706' },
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
  accentColor: '#2563eb',
  compactDensity: false,
  enableNotifications: true,
};

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile;
  onSaveProfile: (updatedProfile: UserProfile) => void;
  onPurgeRecords?: () => void;
  initialTab?: 'profile' | 'appearance' | 'preferences';
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  userProfile,
  onSaveProfile,
  onPurgeRecords,
  initialTab = 'profile'
}) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'appearance' | 'preferences'>(initialTab);
  const [formData, setFormData] = useState<UserProfile>(userProfile);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);
  const [confirmPurge, setConfirmPurge] = useState<boolean>(false);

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
    <div className="modal-backdrop" onClick={onClose} style={{ zIndex: 100, backdropFilter: 'blur(3px)' }}>
      <div 
        className="ref-card" 
        style={{ 
          maxWidth: '720px', 
          width: '92%', 
          padding: '0', 
          maxHeight: '92vh', 
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          borderRadius: '16px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
        }} 
        onClick={e => e.stopPropagation()}
      >
        {/* ── Modal Header ── */}
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between', 
          padding: '20px 24px', 
          borderBottom: '1px solid var(--border-medium, #e2e8f0)',
          background: 'var(--bg-card, #ffffff)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ 
              width: '40px', 
              height: '40px', 
              borderRadius: '10px', 
              background: 'var(--status-info-bg, #eff6ff)', 
              color: 'var(--accent-primary, #2563eb)', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center' 
            }}>
              <Sliders size={20} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.12rem', fontWeight: 700, margin: 0, color: 'var(--text-main, #0f172a)' }}>
                Settings & Preferences
              </h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted, #64748b)', margin: '2px 0 0' }}>
                Personalize your PM profile, workspace appearance, and system configuration
              </p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            style={{ 
              background: 'transparent', 
              border: 'none', 
              color: 'var(--text-muted, #94a3b8)', 
              cursor: 'pointer',
              padding: '6px',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 150ms ease'
            }}
            title="Close Settings (Esc)"
          >
            <X size={20} />
          </button>
        </div>

        {/* ── Navigation Tabs ── */}
        <div style={{ 
          display: 'flex', 
          gap: '8px', 
          padding: '10px 24px 0', 
          borderBottom: '1px solid var(--border-medium, #e2e8f0)',
          background: 'var(--bg-surface, #f8fafc)'
        }}>
          <button
            onClick={() => setActiveTab('profile')}
            style={{
              padding: '10px 16px',
              border: 'none',
              borderBottom: activeTab === 'profile' ? '2px solid var(--accent-primary, #2563eb)' : '2px solid transparent',
              background: 'transparent',
              color: activeTab === 'profile' ? 'var(--accent-primary, #2563eb)' : 'var(--text-secondary, #64748b)',
              fontWeight: activeTab === 'profile' ? 600 : 500,
              fontSize: '0.86rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              transition: 'all 150ms ease'
            }}
          >
            <User size={16} />
            <span>Profile</span>
          </button>

          <button
            onClick={() => setActiveTab('appearance')}
            style={{
              padding: '10px 16px',
              border: 'none',
              borderBottom: activeTab === 'appearance' ? '2px solid var(--accent-primary, #2563eb)' : '2px solid transparent',
              background: 'transparent',
              color: activeTab === 'appearance' ? 'var(--accent-primary, #2563eb)' : 'var(--text-secondary, #64748b)',
              fontWeight: activeTab === 'appearance' ? 600 : 500,
              fontSize: '0.86rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              transition: 'all 150ms ease'
            }}
          >
            <Palette size={16} />
            <span>Appearance & Theme</span>
          </button>

          <button
            onClick={() => setActiveTab('preferences')}
            style={{
              padding: '10px 16px',
              border: 'none',
              borderBottom: activeTab === 'preferences' ? '2px solid var(--accent-primary, #2563eb)' : '2px solid transparent',
              background: 'transparent',
              color: activeTab === 'preferences' ? 'var(--accent-primary, #2563eb)' : 'var(--text-secondary, #64748b)',
              fontWeight: activeTab === 'preferences' ? 600 : 500,
              fontSize: '0.86rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              transition: 'all 150ms ease'
            }}
          >
            <Layers size={16} />
            <span>Workspace</span>
          </button>
        </div>

        {/* ── Tab Content Area ── */}
        <div style={{ padding: '24px', overflowY: 'auto', flex: 1, maxHeight: '60vh' }}>

          
          {/* TAB 1: USER PROFILE */}
          {activeTab === 'profile' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
              {/* Profile Card Preview */}
              <div style={{
                background: 'var(--bg-surface, #f8fafc)',
                border: '1px solid var(--border-medium, #e2e8f0)',
                borderRadius: '12px',
                padding: '18px 20px',
                display: 'flex',
                alignItems: 'center',
                gap: '18px'
              }}>
                <div style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '50%',
                  background: formData.avatarColor,
                  color: '#ffffff',
                  fontSize: '1.4rem',
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                  flexShrink: 0
                }}>
                  {formData.avatarInitials || 'T2'}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <h4 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main, #0f172a)' }}>
                      {formData.name || 'Your Name'}
                    </h4>
                    <span style={{ 
                      fontSize: '0.72rem', 
                      background: 'var(--accent-glow, rgba(37,99,235,0.1))', 
                      color: 'var(--accent-primary, #2563eb)',
                      padding: '2px 8px',
                      borderRadius: '9999px',
                      fontWeight: 600
                    }}>
                      {formData.role || 'Role'}
                    </span>
                  </div>
                  <p style={{ margin: '4px 0 0', fontSize: '0.8rem', color: 'var(--text-muted, #64748b)' }}>
                    {formData.email} · {formData.organization}
                  </p>
                  <p style={{ margin: '6px 0 0', fontSize: '0.76rem', color: 'var(--text-secondary, #475569)', fontStyle: 'italic' }}>
                    "{formData.bio || 'AI Product Manager'}"
                  </p>
                </div>
              </div>

              {/* Form Fields Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-main, #0f172a)', marginBottom: '6px' }}>
                    Full Name / Identifier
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
                      borderRadius: '8px',
                      border: '1px solid var(--border-medium, #cbd5e1)',
                      background: 'var(--bg-input, #ffffff)',
                      color: 'var(--text-main, #0f172a)',
                      outline: 'none'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-main, #0f172a)', marginBottom: '6px' }}>
                    Role / Title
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
                      borderRadius: '8px',
                      border: '1px solid var(--border-medium, #cbd5e1)',
                      background: 'var(--bg-input, #ffffff)',
                      color: 'var(--text-main, #0f172a)',
                      outline: 'none'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-main, #0f172a)', marginBottom: '6px' }}>
                    Email Address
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
                      borderRadius: '8px',
                      border: '1px solid var(--border-medium, #cbd5e1)',
                      background: 'var(--bg-input, #ffffff)',
                      color: 'var(--text-main, #0f172a)',
                      outline: 'none'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-main, #0f172a)', marginBottom: '6px' }}>
                    Organization / Squad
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
                      borderRadius: '8px',
                      border: '1px solid var(--border-medium, #cbd5e1)',
                      background: 'var(--bg-input, #ffffff)',
                      color: 'var(--text-main, #0f172a)',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              {/* Avatar Style & Initials */}
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-main, #0f172a)', marginBottom: '8px' }}>
                  Avatar Color & Initials
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
                  <div style={{ width: '100px' }}>
                    <input
                      type="text"
                      maxLength={3}
                      value={formData.avatarInitials}
                      onChange={e => setFormData(prev => ({ ...prev, avatarInitials: e.target.value.toUpperCase() }))}
                      placeholder="T2"
                      title="Custom avatar initials (up to 3 characters)"
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        fontSize: '0.88rem',
                        fontWeight: 700,
                        textAlign: 'center',
                        borderRadius: '8px',
                        border: '1px solid var(--border-medium, #cbd5e1)',
                        background: 'var(--bg-input, #ffffff)',
                        color: 'var(--text-main, #0f172a)',
                        outline: 'none'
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
                          width: '34px',
                          height: '34px',
                          borderRadius: '50%',
                          background: p.gradient,
                          border: formData.avatarColor === p.gradient ? '3px solid #0f172a' : '2px solid transparent',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#ffffff',
                          boxShadow: '0 2px 4px rgba(0,0,0,0.15)',
                          transition: 'transform 150ms ease',
                          transform: formData.avatarColor === p.gradient ? 'scale(1.15)' : 'scale(1)'
                        }}
                      >
                        {formData.avatarColor === p.gradient && <Check size={16} />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bio & Focus Area */}
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-main, #0f172a)', marginBottom: '6px' }}>
                  Bio / Focus Area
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
                    borderRadius: '8px',
                    border: '1px solid var(--border-medium, #cbd5e1)',
                    background: 'var(--bg-input, #ffffff)',
                    color: 'var(--text-main, #0f172a)',
                    outline: 'none',
                    resize: 'vertical'
                  }}
                />
              </div>
            </div>
          )}

          {/* TAB 2: APPEARANCE & THEME */}
          {activeTab === 'appearance' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-main, #0f172a)', marginBottom: '10px' }}>
                  Theme Mode
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '14px' }}>
                  
                  {/* Light Theme */}
                  <div
                    onClick={() => setFormData(prev => ({ ...prev, theme: 'light' }))}
                    style={{
                      border: formData.theme === 'light' ? '2px solid var(--accent-primary, #2563eb)' : '1px solid var(--border-medium, #cbd5e1)',
                      background: formData.theme === 'light' ? 'var(--status-info-bg, #f0fdf4)' : 'var(--bg-card, #ffffff)',
                      borderRadius: '12px',
                      padding: '16px',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                      transition: 'all 150ms ease',
                      position: 'relative'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#0f172a' }}>
                        <Sun size={20} color="#f59e0b" />
                        <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>Light Mode</span>
                      </div>
                      {formData.theme === 'light' && <CheckCircle2 size={18} color="var(--accent-primary, #2563eb)" />}
                    </div>
                    <p style={{ margin: 0, fontSize: '0.76rem', color: '#64748b' }}>
                      Crisp enterprise white with high-contrast text and clean borders.
                    </p>
                  </div>

                  {/* Dark Theme */}
                  <div
                    onClick={() => setFormData(prev => ({ ...prev, theme: 'dark' }))}
                    style={{
                      border: formData.theme === 'dark' ? '2px solid var(--accent-primary, #2563eb)' : '1px solid var(--border-medium, #cbd5e1)',
                      background: formData.theme === 'dark' ? '#0b0f19' : '#1e293b',
                      borderRadius: '12px',
                      padding: '16px',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                      transition: 'all 150ms ease',
                      color: '#f8fafc',
                      position: 'relative'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Moon size={20} color="#818cf8" />
                        <span style={{ fontWeight: 700, fontSize: '0.9rem', color: '#f8fafc' }}>Dark Mode</span>
                      </div>
                      {formData.theme === 'dark' && <CheckCircle2 size={18} color="#818cf8" />}
                    </div>
                    <p style={{ margin: 0, fontSize: '0.76rem', color: '#94a3b8' }}>
                      Sleek midnight obsidian with reduced eye strain and neon accents.
                    </p>
                  </div>

                  {/* System Theme */}
                  <div
                    onClick={() => setFormData(prev => ({ ...prev, theme: 'system' }))}
                    style={{
                      border: formData.theme === 'system' ? '2px solid var(--accent-primary, #2563eb)' : '1px solid var(--border-medium, #cbd5e1)',
                      background: 'var(--bg-surface, #f8fafc)',
                      borderRadius: '12px',
                      padding: '16px',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                      transition: 'all 150ms ease',
                      position: 'relative'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-main, #0f172a)' }}>
                        <Laptop size={20} color="#64748b" />
                        <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>System Sync</span>
                      </div>
                      {formData.theme === 'system' && <CheckCircle2 size={18} color="var(--accent-primary, #2563eb)" />}
                    </div>
                    <p style={{ margin: 0, fontSize: '0.76rem', color: 'var(--text-muted, #64748b)' }}>
                      Synchronize theme automatically with your operating system settings.
                    </p>
                  </div>

                </div>
              </div>

              {/* Accent Color Palette */}
              <div>
                <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-main, #0f172a)', marginBottom: '10px' }}>
                  Primary Brand & Accent Color
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '10px' }}>
                  {ACCENT_PALETTES.map(a => (
                    <div
                      key={a.id}
                      onClick={() => setFormData(prev => ({ ...prev, accentColor: a.hex }))}
                      style={{
                        padding: '12px 8px',
                        borderRadius: '10px',
                        border: formData.accentColor === a.hex ? `2px solid ${a.hex}` : '1px solid var(--border-medium, #e2e8f0)',
                        background: 'var(--bg-card, #ffffff)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '8px',
                        cursor: 'pointer',
                        transition: 'all 150ms ease'
                      }}
                    >
                      <div style={{
                        width: '24px',
                        height: '24px',
                        borderRadius: '50%',
                        background: a.hex,
                        boxShadow: '0 2px 5px rgba(0,0,0,0.2)'
                      }} />
                      <span style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-main, #0f172a)', textAlign: 'center' }}>
                        {a.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Density and Transitions */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', borderTop: '1px solid var(--border-medium, #e2e8f0)', paddingTop: '16px' }}>
                <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
                  <div>
                    <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-main, #0f172a)' }}>
                      Compact Table & Card Density
                    </span>
                    <p style={{ margin: '2px 0 0', fontSize: '0.74rem', color: 'var(--text-muted, #64748b)' }}>
                      Reduces vertical padding across feedback tables and metrics for high-density monitors
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={formData.compactDensity}
                    onChange={e => setFormData(prev => ({ ...prev, compactDensity: e.target.checked }))}
                    style={{ width: '18px', height: '18px', accentColor: formData.accentColor, cursor: 'pointer' }}
                  />
                </label>

                <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
                  <div>
                    <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-main, #0f172a)' }}>
                      In-App Notifications & Toast Alerts
                    </span>
                    <p style={{ margin: '2px 0 0', fontSize: '0.74rem', color: 'var(--text-muted, #64748b)' }}>
                      Show real-time toast confirmations upon feedback import, PRD generation, and data refreshes
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={formData.enableNotifications}
                    onChange={e => setFormData(prev => ({ ...prev, enableNotifications: e.target.checked }))}
                    style={{ width: '18px', height: '18px', accentColor: formData.accentColor, cursor: 'pointer' }}
                  />
                </label>
              </div>

            </div>
          )}

          {/* TAB 3: WORKSPACE & COPILOT PREFERENCES */}
          {activeTab === 'preferences' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{
                background: 'var(--bg-surface, #f8fafc)',
                border: '1px solid var(--border-medium, #e2e8f0)',
                borderRadius: '12px',
                padding: '16px 20px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px'
              }}>
                <Sparkles size={24} color="var(--accent-primary, #2563eb)" />
                <div>
                  <h4 style={{ margin: 0, fontSize: '0.94rem', fontWeight: 700, color: 'var(--text-main, #0f172a)' }}>
                    Copilot Intelligent Engine Settings
                  </h4>
                  <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: 'var(--text-muted, #64748b)' }}>
                    Tune feedback classification thresholds, RICE weightings, and AI provider defaults
                  </p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div style={{ background: 'var(--bg-card, #ffffff)', padding: '16px', borderRadius: '10px', border: '1px solid var(--border-medium, #e2e8f0)' }}>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-main, #0f172a)', marginBottom: '4px' }}>
                    Default LLM Engine (via .env)
                  </label>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted, #64748b)', margin: '0 0 10px' }}>
                    Configured in server .env (Groq LLaMA 3.3, Gemini 1.5, or Claude)
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-main, #0f172a)' }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }} />
                    <span>Active: Groq / Heuristic LangChain Hybrid</span>
                  </div>
                </div>

                <div style={{ background: 'var(--bg-card, #ffffff)', padding: '16px', borderRadius: '10px', border: '1px solid var(--border-medium, #e2e8f0)' }}>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-main, #0f172a)', marginBottom: '4px' }}>
                    Feedback Sentiment Sensitivity
                  </label>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted, #64748b)', margin: '0 0 10px' }}>
                    Auto-categorizes sentiment polarity on CSV imports
                  </p>
                  <select style={{
                    width: '100%',
                    padding: '8px 10px',
                    fontSize: '0.82rem',
                    borderRadius: '6px',
                    border: '1px solid var(--border-medium, #cbd5e1)',
                    background: 'var(--bg-input, #ffffff)',
                    color: 'var(--text-main, #0f172a)'
                  }}>
                    <option value="balanced">Balanced (Recommended)</option>
                    <option value="strict">Strict (Prioritize Critical Issues)</option>
                    <option value="lenient">Lenient (Broad Feature Ideas)</option>
                  </select>
                </div>
              </div>

              <div style={{ background: 'var(--bg-card, #ffffff)', padding: '16px', borderRadius: '10px', border: '1px solid var(--border-medium, #e2e8f0)' }}>
                <h5 style={{ margin: '0 0 6px', fontSize: '0.86rem', fontWeight: 700, color: 'var(--text-main, #0f172a)' }}>
                  Prioritization Algorithm
                </h5>
                <p style={{ margin: '0 0 10px', fontSize: '0.76rem', color: 'var(--text-muted, #64748b)' }}>
                  Formula: <code style={{ color: 'var(--accent-primary, #2563eb)' }}>RICE = (Reach × Impact × Confidence) / Effort</code>
                </p>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <span style={{ fontSize: '0.76rem', background: 'var(--bg-surface, #f1f5f9)', padding: '4px 8px', borderRadius: '4px', color: 'var(--text-secondary, #475569)' }}>
                    Default Reach: Monthly Active Users
                  </span>
                  <span style={{ fontSize: '0.76rem', background: 'var(--bg-surface, #f1f5f9)', padding: '4px 8px', borderRadius: '4px', color: 'var(--text-secondary, #475569)' }}>
                    Impact Scale: 0.5 to 5.0
                  </span>
                </div>
              </div>
              {/* Workspace Data Maintenance */}
              {onPurgeRecords && (
                <div style={{ background: 'var(--bg-card, #ffffff)', padding: '16px', borderRadius: '10px', border: '1px solid var(--border-medium, #e2e8f0)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <h5 style={{ margin: '0 0 4px', fontSize: '0.86rem', fontWeight: 700, color: 'var(--text-main, #0f172a)' }}>
                      Reset Workspace Data
                    </h5>
                    <p style={{ margin: 0, fontSize: '0.76rem', color: 'var(--text-muted, #64748b)' }}>
                      Purge cached feedback records and start with an empty workspace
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
                    className="btn-secondary-white"
                    style={{ 
                      color: '#dc2626', 
                      borderColor: '#fecaca', 
                      background: confirmPurge ? '#fee2e2' : '#fff5f5',
                      fontSize: '0.8rem'
                    }}
                  >
                    <Trash2 size={14} />
                    <span>{confirmPurge ? 'Confirm Purge' : 'Purge All Records'}</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>


        {/* ── Action Buttons Footer ── */}
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between', 
          padding: '16px 24px', 
          borderTop: '1px solid var(--border-medium, #e2e8f0)',
          background: 'var(--bg-surface, #f8fafc)'
        }}>
          <button
            type="button"
            onClick={handleReset}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-muted, #64748b)',
              fontSize: '0.82rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <RotateCcw size={14} />
            <span>Reset to Defaults</span>
          </button>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              type="button"
              className="btn-secondary-white"
              onClick={onClose}
              style={{ padding: '8px 16px', fontSize: '0.84rem' }}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn-primary-blue"
              onClick={handleSave}
              style={{ 
                background: formData.accentColor, 
                borderColor: formData.accentColor,
                padding: '8px 20px', 
                fontSize: '0.84rem' 
              }}
            >
              {saveSuccess ? (
                <>
                  <Check size={16} />
                  <span>Saved!</span>
                </>
              ) : (
                <span>Save Changes</span>
              )}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
