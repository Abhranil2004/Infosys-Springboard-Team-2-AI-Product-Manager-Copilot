import React, { useState, useRef, useEffect } from 'react';
import { Search, Bell, Sparkles, MessageSquareQuote, CheckCheck, Trash2, CheckCircle2, Sun, Moon } from 'lucide-react';
import { UserProfile, AppNotification } from '../types';

interface HeaderProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onSearchSubmit?: () => void;
  isBackendConnected: boolean;
  dbMode: 'mongodb_atlas' | 'in_memory' | 'offline';
  databaseName?: string;
  onOpenSettings: (tab?: 'profile' | 'appearance' | 'preferences' | 'admins') => void;
  userProfile?: UserProfile;
  onOpenCopilot?: () => void;
  notifications?: AppNotification[];
  onMarkNotificationRead?: (id: string) => void;
  onMarkAllNotificationsRead?: () => void;
  onClearNotifications?: () => void;
  onNavigateToFeedback?: (feedbackId?: string) => void;
  currentTheme?: 'light' | 'dark' | 'system';
  onToggleTheme?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  searchQuery,
  setSearchQuery,
  onSearchSubmit,
  isBackendConnected = true,
  dbMode: _dbMode,
  databaseName: _databaseName,
  onOpenSettings,
  userProfile,
  onOpenCopilot,
  notifications = [],
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  onClearNotifications,
  onNavigateToFeedback,
  currentTheme,
  onToggleTheme
}) => {
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const bellButtonRef = useRef<HTMLButtonElement>(null);

  const unreadCount = notifications.filter(n => !n.read).length;

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current && 
        !dropdownRef.current.contains(e.target as Node) &&
        bellButtonRef.current &&
        !bellButtonRef.current.contains(e.target as Node)
      ) {
        setIsNotificationsOpen(false);
      }
    };

    if (isNotificationsOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isNotificationsOpen]);

  return (
    <header className="clean-header" style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '20px', padding: '0 24px' }}>
      {/* ── Left: Search Box ── */}
      <div className="clean-search-box" style={{ flex: '0 1 320px', minWidth: '180px', maxWidth: '340px' }}>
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

      {/* ── Right: Backend Status Indicator + Action Buttons + Profile ── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexShrink: 0 }}>
        
        {/* Ask AI Copilot Button */}
        {onOpenCopilot && (
          <button
            type="button"
            onClick={onOpenCopilot}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              fontFamily: "'Bebas Neue', Impact, sans-serif",
              fontSize: '1.05rem',
              letterSpacing: '0.04em',
              padding: '0 16px',
              height: '38px',
              borderRadius: '6px',
              background: '#E85A37',
              color: '#ffffff',
              border: '2px solid #121212',
              boxShadow: '2.5px 2.5px 0px #121212',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              flexShrink: 0,
              transition: 'all 150ms ease'
            }}
            onMouseEnter={e => {
              e.currentTarget.style.transform = 'translate(-1px, -1px)';
              e.currentTarget.style.boxShadow = '3.5px 3.5px 0px #121212';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = 'none';
              e.currentTarget.style.boxShadow = '2.5px 2.5px 0px #121212';
            }}
            title="Open Conversational Product Copilot"
          >
            <Sparkles size={15} color="#fef08a" />
            <span>AI COPILOT</span>
          </button>
        )}

        {/* Backend Status indicator */}
        <div 
          style={{ 
            display: 'inline-flex', 
            alignItems: 'center', 
            gap: '8px', 
            fontSize: '0.82rem', 
            fontFamily: "'Space Mono', monospace",
            fontWeight: 700,
            color: isBackendConnected ? '#047857' : '#dc2626', 
            background: isBackendConnected ? '#ecfdf5' : '#fef2f2', 
            padding: '0 14px', 
            height: '38px',
            borderRadius: '6px', 
            border: '2px solid #121212',
            boxShadow: '2.5px 2.5px 0px #121212',
            userSelect: 'none',
            whiteSpace: 'nowrap',
            flexShrink: 0
          }}
          title={isBackendConnected ? "FastAPI backend is online on port 8000" : "FastAPI backend server is offline"}
        >
          <span style={{ 
            width: '8px', 
            height: '8px', 
            borderRadius: '50%', 
            background: isBackendConnected ? '#10b981' : '#ef4444',
            boxShadow: isBackendConnected ? '0 0 6px #10b981' : 'none',
            flexShrink: 0
          }} />
          <span>
            {isBackendConnected ? 'Backend Connected' : 'Backend Offline'}
          </span>
        </div>

        {/* Notification Bell Button (Aligned on the Right-Hand Side) */}
        <div style={{ position: 'relative', flexShrink: 0 }}>
          <button 
            ref={bellButtonRef}
            onClick={() => setIsNotificationsOpen(prev => !prev)}
            style={{ 
              background: isNotificationsOpen ? '#B8F065' : 'var(--bg-card, #ffffff)', 
              border: '2px solid var(--border-color, #121212)', 
              borderRadius: '6px',
              boxShadow: '2.5px 2.5px 0px var(--border-color, #121212)',
              color: 'var(--text-main, #121212)', 
              cursor: 'pointer', 
              width: '38px',
              height: '38px',
              padding: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
              transition: 'all 150ms ease'
            }}
            title={unreadCount > 0 ? `${unreadCount} unread request notifications` : "Notifications"}
          >
            <Bell size={18} strokeWidth={2.5} />
            {unreadCount > 0 ? (
              <span style={{ 
                position: 'absolute', 
                top: '-5px', 
                right: '-5px', 
                minWidth: '18px', 
                height: '18px', 
                borderRadius: '4px', 
                background: '#E85A37',
                color: '#ffffff',
                fontSize: '0.66rem',
                fontWeight: 900,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '0 4px',
                border: '1.5px solid var(--border-color, #121212)',
                boxShadow: '1px 1px 0px var(--border-color, #121212)',
                fontFamily: 'Space Mono, monospace'
              }}>
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            ) : userProfile?.enableNotifications ? (
              <span style={{ 
                position: 'absolute', 
                top: '6px', 
                right: '6px', 
                width: '7px', 
                height: '7px', 
                borderRadius: '50%', 
                background: '#B8F065',
                border: '1px solid var(--border-color, #121212)'
              }} />
            ) : null}
          </button>

          {/* ── Right-Hand Side Neo-Brutalist Notification Panel ── */}
          {isNotificationsOpen && (
            <div 
              ref={dropdownRef}
              style={{
                position: 'fixed',
                top: '74px',
                right: '24px',
                width: '420px',
                maxWidth: 'calc(100vw - 32px)',
                background: 'var(--bg-card, #ffffff)',
                border: '3px solid var(--border-color, #121212)',
                borderRadius: '10px',
                boxShadow: '6px 6px 0px var(--border-color, #121212)',
                zIndex: 1000,
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column'
              }}
            >
              {/* Dropdown Header */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '14px 18px',
                borderBottom: '2.5px solid var(--border-color, #121212)',
                background: 'var(--bg-card, #ffffff)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '6px',
                    background: '#B8F065',
                    border: '2px solid var(--border-color, #121212)',
                    boxShadow: '2px 2px 0px var(--border-color, #121212)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#121212'
                  }}>
                    <Bell size={16} strokeWidth={2.5} />
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span className="font-bebas" style={{ fontSize: '1.45rem', letterSpacing: '0.04em', color: 'var(--text-main, #121212)', lineHeight: 1 }}>
                        NOTIFICATIONS
                      </span>
                      <span className="retro-sticker-orange" style={{ fontSize: '0.62rem', padding: '1px 6px' }}>
                        LIVE STREAM
                      </span>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {unreadCount > 0 && onMarkAllNotificationsRead && (
                    <button
                      type="button"
                      className="retro-btn-brutalist"
                      onClick={(e) => { e.stopPropagation(); onMarkAllNotificationsRead(); }}
                      style={{
                        padding: '4px 8px',
                        fontSize: '0.72rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        background: 'var(--bg-card, #ffffff)',
                        color: 'var(--text-main, #121212)',
                        border: '1.5px solid var(--border-color, #121212)',
                        boxShadow: '1.5px 1.5px 0px var(--border-color, #121212)',
                        cursor: 'pointer'
                      }}
                      title="Mark all as read"
                    >
                      <CheckCheck size={12} strokeWidth={2.5} />
                      <span>MARK READ</span>
                    </button>
                  )}
                  {notifications.length > 0 && onClearNotifications && (
                    <button
                      type="button"
                      className="retro-btn-brutalist"
                      onClick={(e) => { e.stopPropagation(); onClearNotifications(); }}
                      style={{
                        padding: '4px 8px',
                        fontSize: '0.72rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        background: 'var(--bg-card, #ffffff)',
                        color: '#dc2626'
                      }}
                      title="Clear all notifications"
                    >
                      <Trash2 size={12} strokeWidth={2.5} />
                      <span>CLEAR</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Notifications List Body */}
              <div style={{ maxHeight: '380px', overflowY: 'auto', background: 'var(--bg-card, #ffffff)' }}>
                {notifications.length === 0 ? (
                  <div style={{ padding: '32px 20px', textAlign: 'center' }}>
                    <div style={{
                      margin: '0 auto 12px auto',
                      width: '46px',
                      height: '46px',
                      borderRadius: '8px',
                      background: '#B8F065',
                      border: '2px solid var(--border-color, #121212)',
                      boxShadow: '2.5px 2.5px 0px var(--border-color, #121212)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#121212'
                    }}>
                      <Bell size={22} strokeWidth={2.5} />
                    </div>
                    <div className="font-bebas" style={{ fontSize: '1.4rem', letterSpacing: '0.04em', color: 'var(--text-main, #121212)', margin: '0 0 4px' }}>
                      NO NEW NOTIFICATIONS
                    </div>
                    <p style={{ margin: 0, fontSize: '0.76rem', color: 'var(--text-secondary, #64748b)', fontFamily: 'Space Mono, monospace' }}>
                      When customers submit feedback or tickets, alerts stream in here in real-time.
                    </p>
                  </div>
                ) : (
                  notifications.map(notif => (
                    <div
                      key={notif.id}
                      onClick={() => {
                        if (onMarkNotificationRead) onMarkNotificationRead(notif.id);
                        if (onNavigateToFeedback) {
                          onNavigateToFeedback(notif.feedbackId);
                          setIsNotificationsOpen(false);
                        }
                      }}
                      style={{
                        padding: '12px 16px',
                        borderBottom: '2px solid var(--border-color, #121212)',
                        background: notif.read ? 'transparent' : 'var(--bg-surface, #f8fafc)',
                        cursor: 'pointer',
                        display: 'flex',
                        gap: '12px',
                        transition: 'background 120ms ease'
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-surface, #f8fafc)'}
                      onMouseLeave={e => e.currentTarget.style.background = notif.read ? 'transparent' : 'var(--bg-surface, #f8fafc)'}
                    >
                      <div style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '6px',
                        background: notif.type === 'feedback_request' ? '#B8F065' : notif.type === 'proposal' ? '#E85A37' : '#3b82f6',
                        color: notif.type === 'feedback_request' ? '#121212' : '#ffffff',
                        border: '1.5px solid var(--border-color, #121212)',
                        boxShadow: '1.5px 1.5px 0px var(--border-color, #121212)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}>
                        {notif.type === 'feedback_request' ? (
                          <MessageSquareQuote size={16} strokeWidth={2.5} />
                        ) : notif.type === 'proposal' ? (
                          <Sparkles size={16} strokeWidth={2.5} />
                        ) : (
                          <CheckCircle2 size={16} strokeWidth={2.5} />
                        )}
                      </div>

                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                          <span style={{ 
                            fontSize: '0.84rem', 
                            fontWeight: 800, 
                            color: 'var(--text-main, #121212)',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis'
                          }}>
                            {notif.title}
                          </span>
                          <span style={{ fontSize: '0.68rem', color: 'var(--text-secondary, #64748b)', fontFamily: 'Space Mono, monospace', flexShrink: 0 }}>
                            {notif.timestamp}
                          </span>
                        </div>

                        <p style={{
                          fontSize: '0.76rem',
                          color: 'var(--text-secondary, #475569)',
                          margin: '3px 0 6px 0',
                          lineHeight: 1.4,
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden'
                        }}>
                          {notif.message}
                        </p>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                          {notif.customerName && (
                            <span style={{ fontSize: '0.66rem', background: 'var(--bg-card, #ffffff)', border: '1.5px solid var(--border-color, #121212)', color: 'var(--text-main, #121212)', padding: '1px 6px', borderRadius: '4px', fontFamily: 'Space Mono, monospace', fontWeight: 700 }}>
                              {notif.customerName}
                            </span>
                          )}
                          {notif.customerTier && (
                            <span className="retro-sticker-orange" style={{ fontSize: '0.62rem', padding: '1px 5px' }}>
                              {notif.customerTier}
                            </span>
                          )}
                          {notif.category && (
                            <span style={{ fontSize: '0.66rem', background: 'var(--bg-surface, #f1f5f9)', border: '1px solid var(--border-color, #121212)', color: 'var(--text-main, #121212)', padding: '1px 6px', borderRadius: '4px', fontFamily: 'Space Mono, monospace', fontWeight: 700 }}>
                              {notif.category}
                            </span>
                          )}
                        </div>
                      </div>

                      {!notif.read && (
                        <div style={{
                          width: '8px',
                          height: '8px',
                          borderRadius: '50%',
                          background: '#E85A37',
                          border: '1.5px solid var(--border-color, #121212)',
                          flexShrink: 0,
                          marginTop: '6px'
                        }} />
                      )}
                    </div>
                  ))
                )}
              </div>

              {/* Footer */}
              <div style={{
                padding: '10px 16px',
                background: 'var(--bg-surface, #f8fafc)',
                borderTop: '2.5px solid var(--border-color, #121212)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary, #64748b)', fontFamily: 'Space Mono, monospace', fontWeight: 700 }}>
                  ● LIVE REQUEST STREAM
                </span>
                <button
                  type="button"
                  className="retro-btn-brutalist"
                  onClick={() => {
                    setIsNotificationsOpen(false);
                    onOpenSettings('appearance');
                  }}
                  style={{
                    fontSize: '0.72rem',
                    padding: '3px 8px',
                    background: 'var(--bg-card, #ffffff)',
                    color: 'var(--text-main, #121212)',
                    border: '1.5px solid var(--border-color, #121212)',
                    boxShadow: '1.5px 1.5px 0px var(--border-color, #121212)',
                    cursor: 'pointer'
                  }}
                >
                  SETTINGS &gt;
                </button>
              </div>
            </div>
          )}
        </div>

        {/* AI Copilot Quick Launcher Button */}
        {onOpenCopilot && (
          <button
            type="button"
            onClick={onOpenCopilot}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              height: '38px',
              borderRadius: '6px',
              border: '2px solid var(--border-color, #121212)',
              boxShadow: '2.5px 2.5px 0px var(--border-color, #121212)',
              background: '#B8F065',
              color: '#0a0d14',
              cursor: 'pointer',
              flexShrink: 0,
              fontWeight: 800,
              fontFamily: "'Space Grotesk', sans-serif"
            }}
            title="Open Agent 4: Product Manager Copilot Assistant"
          >
            <Sparkles size={16} />
            <span className="font-bebas" style={{ fontSize: '1rem', letterSpacing: '0.04em' }}>
              AGENT 4 COPILOT
            </span>
          </button>
        )}

        {/* Quick 1-Click Theme Toggle Button */}
        {onToggleTheme && (
          <button
            type="button"
            onClick={onToggleTheme}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '38px',
              height: '38px',
              borderRadius: '6px',
              border: '2px solid var(--border-color, #121212)',
              boxShadow: '2.5px 2.5px 0px var(--border-color, #121212)',
              background: 'var(--bg-card, #ffffff)',
              color: 'var(--text-main, #0f172a)',
              cursor: 'pointer',
              flexShrink: 0,
              transition: 'all 150ms ease'
            }}
            title={`Switch to ${currentTheme === 'dark' ? 'Light' : 'Dark'} Mode`}
          >
            {currentTheme === 'dark' ? (
              <Sun size={18} color="#f59e0b" strokeWidth={2.5} />
            ) : (
              <Moon size={18} color="#6366f1" strokeWidth={2.5} />
            )}
          </button>
        )}

        {/* User Profile Avatar & Text matching reference design */}
        <div 
          className="clean-user-profile" 
          onClick={() => onOpenSettings('profile')}
          style={{ 
            cursor: 'pointer',
            padding: '4px 8px',
            borderRadius: '8px',
            transition: 'background 150ms ease',
            whiteSpace: 'nowrap',
            flexShrink: 0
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

