import React from 'react';
import { Search, Bell, Users } from 'lucide-react';
import { UserProfile } from '../types';

interface HeaderProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onSearchSubmit?: () => void;
  isBackendConnected: boolean;
  dbMode: 'mongodb_atlas' | 'in_memory' | 'offline';
  databaseName?: string;
  onOpenSettings: (tab?: 'profile' | 'appearance' | 'preferences') => void;
  userProfile?: UserProfile;
  onSwitchToUserPortal?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  searchQuery,
  setSearchQuery,
  onSearchSubmit,
  isBackendConnected: _isBackendConnected,
  dbMode,
  databaseName,
  onOpenSettings,
  userProfile,
  onSwitchToUserPortal
}) => {
  return (
    <header className="clean-header">
      {/* ── Left: Search Box ── */}
      <div className="clean-search-box">
        <Search size={16} color="var(--text-muted, #64748b)" />
        <input 
          type="text"
          placeholder="Search feedback, features, or insights..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && onSearchSubmit) {
              onSearchSubmit();
            }
          }}
        />
      </div>

      {/* ── Right: Backend Status Indicator + Notification Bell + User Profile ── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        
        {/* Switch to Customer User Portal */}
        {onSwitchToUserPortal && (
          <button
            type="button"
            onClick={onSwitchToUserPortal}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '0.78rem',
              fontWeight: 600,
              padding: '6px 12px',
              borderRadius: '8px',
              background: 'rgba(16, 185, 129, 0.1)',
              color: '#059669',
              border: '1px solid #a7f3d0',
              cursor: 'pointer',
              transition: 'all 150ms ease'
            }}
            title="Open End-User Customer Feedback Portal"
          >
            <Users size={15} />
            <span>Customer Portal</span>
          </button>
        )}

        {/* Backend & DB indicator */}
        <div 
          style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '6px', 
            fontSize: '0.78rem', 
            color: dbMode === 'mongodb_atlas' ? '#047857' : dbMode === 'in_memory' ? '#d97706' : '#dc2626', 
            background: dbMode === 'mongodb_atlas' ? '#ecfdf5' : dbMode === 'in_memory' ? '#fffbeb' : '#fef2f2', 
            padding: '4px 12px', 
            borderRadius: '9999px', 
            border: `1px solid ${dbMode === 'mongodb_atlas' ? '#a7f3d0' : dbMode === 'in_memory' ? '#fde68a' : '#fecaca'}`,
            userSelect: 'none'
          }}
          title="MongoDB connection managed securely in root .env file"
        >
          <span style={{ 
            width: '7px', 
            height: '7px', 
            borderRadius: '50%', 
            background: dbMode === 'mongodb_atlas' ? '#10b981' : dbMode === 'in_memory' ? '#f59e0b' : '#ef4444' 
          }} />
          <span style={{ fontWeight: 600 }}>
            {dbMode === 'mongodb_atlas' 
              ? `MongoDB Atlas: Connected (${databaseName || 'pm_copilot'})` 
              : dbMode === 'in_memory' 
                ? 'MongoDB: In-Memory (Set in .env)' 
                : 'Backend Server Offline'}
          </span>
        </div>


        {/* Notification Bell */}
        <button 
          onClick={() => onOpenSettings('appearance')}
          style={{ 
            background: 'transparent', 
            border: 'none', 
            color: 'var(--text-muted, #64748b)', 
            cursor: 'pointer', 
            padding: '6px',
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
          title="Notifications & Settings"
        >
          <Bell size={18} />
          {userProfile?.enableNotifications && (
            <span style={{ 
              position: 'absolute', 
              top: '5px', 
              right: '6px', 
              width: '7px', 
              height: '7px', 
              borderRadius: '50%', 
              background: 'var(--accent-primary, #2563eb)',
              border: '1.5px solid var(--bg-card, #ffffff)'
            }} />
          )}
        </button>

        {/* User Profile Avatar & Text matching reference design */}
        <div 
          className="clean-user-profile" 
          onClick={() => onOpenSettings('profile')}
          style={{ 
            cursor: 'pointer',
            padding: '4px 8px',
            borderRadius: '8px',
            transition: 'background 150ms ease'
          }}
          title="Click to customize profile & theme"
        >
          <div 
            className="clean-avatar"
            style={{ 
              background: userProfile?.avatarColor || 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.2)'
            }}
          >
            {userProfile?.avatarInitials || 'T2'}
          </div>
          <div className="clean-user-info">
            <span className="clean-user-name">{userProfile?.name || 'Team 2'}</span>
            <span className="clean-user-role">{userProfile?.role || 'Product Team'}</span>
          </div>
        </div>
      </div>
    </header>
  );
};

