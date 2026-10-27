import React, { useState } from 'react';
import { 
  Sparkles, 
  ShieldCheck, 
  ArrowRight, 
  Users, 
  Eye, 
  EyeOff, 
  Lock, 
  Mail, 
  Briefcase,
  BarChart3,
  Bot
} from 'lucide-react';
import { AuthUser, UserRole } from '../types';

interface LoginPageProps {
  onLogin: (user: AuthUser) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [activeMode, setActiveMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>('admin');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Quick Demo Logins
  const handleDemoLogin = (role: UserRole) => {
    if (role === 'admin') {
      onLogin({
        id: 'usr_pm_lead',
        name: 'Team 2 PM Lead',
        email: 'pm.lead@infosys.com',
        role: 'admin',
        avatarInitials: 'T2',
        avatarColor: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
        company: 'Infosys Springboard'
      });
    } else {
      onLogin({
        id: 'usr_customer_101',
        name: 'Alex Johnson',
        email: 'alex.j@enterprise.com',
        role: 'user',
        avatarInitials: 'AJ',
        avatarColor: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
        tier: 'Enterprise',
        company: 'Acme Global Corp'
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!email.trim() || !password.trim()) {
      setErrorMessage('Please enter both email and password.');
      return;
    }

    if (activeMode === 'signup' && !name.trim()) {
      setErrorMessage('Please enter your full name.');
      return;
    }

    // Determine initials
    const displayName = activeMode === 'signup' ? name : (email.split('@')[0] || 'User');
    const initials = displayName
      .split(' ')
      .map(p => p[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() || 'U1';

    const user: AuthUser = {
      id: `usr_${Math.floor(1000 + Math.random() * 9000)}`,
      name: displayName,
      email: email.trim(),
      role: activeMode === 'signup' ? selectedRole : (email.toLowerCase().includes('admin') || email.toLowerCase().includes('pm') ? 'admin' : 'user'),
      avatarInitials: initials,
      avatarColor: selectedRole === 'admin' 
        ? 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)' 
        : 'linear-gradient(135deg, #059669 0%, #047857 100%)',
      tier: 'Enterprise',
      company: 'Enterprise Client'
    };

    onLogin(user);
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      width: '100vw',
      background: '#090d16',
      color: '#f8fafc',
      fontFamily: 'var(--font-sans, sans-serif)',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Dynamic Background Glows */}
      <div style={{
        position: 'absolute',
        top: '-10%',
        left: '10%',
        width: '500px',
        height: '500px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(37,99,235,0.18) 0%, rgba(0,0,0,0) 70%)',
        filter: 'blur(60px)',
        pointerEvents: 'none'
      }} />
      <div style={{
        position: 'absolute',
        bottom: '-10%',
        right: '15%',
        width: '600px',
        height: '600px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(16,185,129,0.12) 0%, rgba(0,0,0,0) 70%)',
        filter: 'blur(70px)',
        pointerEvents: 'none'
      }} />

      {/* ── Left Side: Enterprise Feature Showcase ── */}
      <div style={{
        flex: '1 1 50%',
        padding: '56px 64px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        borderRight: '1px solid rgba(255, 255, 255, 0.08)',
        position: 'relative',
        zIndex: 2,
        background: 'linear-gradient(180deg, rgba(15,23,42,0.4) 0%, rgba(11,15,25,0.7) 100%)'
      }}>
        {/* Brand Header */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '32px' }}>
            <div style={{
              width: '46px',
              height: '46px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              boxShadow: '0 8px 24px rgba(37, 99, 235, 0.45)'
            }}>
              <Sparkles size={24} />
            </div>
            <div>
              <div style={{ fontSize: '1.24rem', fontWeight: 800, letterSpacing: '-0.02em', color: '#ffffff' }}>
                AI Product Manager Copilot
              </div>
              <div style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 500 }}>
                Infosys Springboard · Team 2
              </div>
            </div>
          </div>

          <div style={{ maxWidth: '520px', marginTop: '24px' }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 14px',
              borderRadius: '9999px',
              background: 'rgba(37, 99, 235, 0.15)',
              border: '1px solid rgba(59, 130, 246, 0.3)',
              color: '#60a5fa',
              fontSize: '0.78rem',
              fontWeight: 600,
              marginBottom: '20px'
            }}>
              <Bot size={14} />
              <span>Two Workspaces: PM Admin Copilot & Customer Feedback Portal</span>
            </div>

            <h1 style={{ fontSize: '2.5rem', fontWeight: 800, lineHeight: 1.15, letterSpacing: '-0.03em', color: '#ffffff', margin: 0 }}>
              Turn customer feedback into <span style={{ background: 'linear-gradient(135deg, #60a5fa 0%, #a78bfa 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>high-impact product features</span>
            </h1>

            <p style={{ marginTop: '16px', fontSize: '0.98rem', color: '#94a3b8', lineHeight: 1.6 }}>
              A unified platform connecting end-user voice with automated LangChain classification, RICE scoring, and full-fidelity PRD generation.
            </p>
          </div>
        </div>

        {/* Feature Cards Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', margin: '40px 0' }}>
          <div style={{
            background: 'rgba(30, 41, 59, 0.45)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '12px',
            padding: '18px',
            backdropFilter: 'blur(10px)'
          }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(37,99,235,0.2)', color: '#3b82f6', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '10px' }}>
              <ShieldCheck size={18} />
            </div>
            <h4 style={{ margin: '0 0 4px', fontSize: '0.92rem', fontWeight: 700, color: '#f8fafc' }}>
              Admin / PM Panel
            </h4>
            <p style={{ margin: 0, fontSize: '0.78rem', color: '#94a3b8', lineHeight: 1.4 }}>
              CSV batch ingestion, semantic cluster synthesis, RICE backlog, and Now/Next/Later roadmaps.
            </p>
          </div>

          <div style={{
            background: 'rgba(30, 41, 59, 0.45)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '12px',
            padding: '18px',
            backdropFilter: 'blur(10px)'
          }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(16,185,129,0.2)', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '10px' }}>
              <Users size={18} />
            </div>
            <h4 style={{ margin: '0 0 4px', fontSize: '0.92rem', fontWeight: 700, color: '#f8fafc' }}>
              Customer / User Portal
            </h4>
            <p style={{ margin: 0, fontSize: '0.78rem', color: '#94a3b8', lineHeight: 1.4 }}>
              Direct ticket & idea submission, public feature upvoting board, and live request status tracking.
            </p>
          </div>
        </div>

        {/* Footer Metrics */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '28px', borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '20px' }}>
          <div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#f8fafc' }}>94.6%</div>
            <div style={{ fontSize: '0.74rem', color: '#64748b' }}>AI Classification Accuracy</div>
          </div>
          <div style={{ width: '1px', height: '32px', background: 'rgba(255, 255, 255, 0.1)' }} />
          <div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#f8fafc' }}>100% In-Memory / Atlas</div>
            <div style={{ fontSize: '0.74rem', color: '#64748b' }}>Secure .env Database Sync</div>
          </div>
          <div style={{ width: '1px', height: '32px', background: 'rgba(255, 255, 255, 0.1)' }} />
          <div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#f8fafc' }}>5-Member Team</div>
            <div style={{ fontSize: '0.74rem', color: '#64748b' }}>Infosys Springboard 2026</div>
          </div>
        </div>
      </div>

      {/* ── Right Side: Authentication Panel ── */}
      <div style={{
        flex: '1 1 50%',
        padding: '56px 64px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
        zIndex: 2,
        overflowY: 'auto'
      }}>
        <div style={{ width: '100%', maxWidth: '440px' }}>

          {/* Quick Demo Login Cards Banner */}
          <div style={{
            background: 'rgba(30, 41, 59, 0.6)',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            borderRadius: '16px',
            padding: '20px',
            marginBottom: '28px',
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.35)',
            backdropFilter: 'blur(12px)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#94a3b8' }}>
                🚀 Quick 1-Click Access
              </span>
              <span style={{ fontSize: '0.72rem', background: 'rgba(37,99,235,0.25)', color: '#60a5fa', padding: '2px 8px', borderRadius: '4px', fontWeight: 600 }}>
                Instant Demo
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {/* Button: Admin / Product Manager */}
              <button
                type="button"
                onClick={() => handleDemoLogin('admin')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  borderRadius: '10px',
                  background: 'linear-gradient(135deg, rgba(37,99,235,0.2) 0%, rgba(29,78,216,0.35) 100%)',
                  border: '1px solid rgba(59, 130, 246, 0.4)',
                  color: '#ffffff',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 150ms ease'
                }}
                onMouseEnter={e => e.currentTarget.style.borderColor = '#60a5fa'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(59, 130, 246, 0.4)'}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <BarChart3 size={18} color="#ffffff" />
                  </div>
                  <div>
                    <div style={{ fontSize: '0.88rem', fontWeight: 700 }}>Sign in as Product Manager (Admin)</div>
                    <div style={{ fontSize: '0.74rem', color: '#94a3b8' }}>Ingestion, Sentiment Analysis & Roadmaps</div>
                  </div>
                </div>
                <ArrowRight size={16} color="#60a5fa" />
              </button>

              {/* Button: Customer / User Portal */}
              <button
                type="button"
                onClick={() => handleDemoLogin('user')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  borderRadius: '10px',
                  background: 'linear-gradient(135deg, rgba(16,185,129,0.15) 0%, rgba(5,150,105,0.3) 100%)',
                  border: '1px solid rgba(16, 185, 129, 0.4)',
                  color: '#ffffff',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 150ms ease'
                }}
                onMouseEnter={e => e.currentTarget.style.borderColor = '#34d399'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(16, 185, 129, 0.4)'}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Users size={18} color="#ffffff" />
                  </div>
                  <div>
                    <div style={{ fontSize: '0.88rem', fontWeight: 700 }}>Sign in as Customer (User Portal)</div>
                    <div style={{ fontSize: '0.74rem', color: '#a7f3d0' }}>Submit feedback, vote on ideas & track tickets</div>
                  </div>
                </div>
                <ArrowRight size={16} color="#34d399" />
              </button>
            </div>
          </div>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', margin: '20px 0' }}>
            <div style={{ flex: 1, height: '1px', background: 'rgba(255, 255, 255, 0.1)' }} />
            <span style={{ fontSize: '0.76rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Or sign in with email
            </span>
            <div style={{ flex: 1, height: '1px', background: 'rgba(255, 255, 255, 0.1)' }} />
          </div>

          {/* Mode Switcher Tabs */}
          <div style={{
            display: 'flex',
            background: 'rgba(30, 41, 59, 0.5)',
            padding: '4px',
            borderRadius: '10px',
            marginBottom: '20px',
            border: '1px solid rgba(255, 255, 255, 0.08)'
          }}>
            <button
              type="button"
              onClick={() => { setActiveMode('signin'); setErrorMessage(null); }}
              style={{
                flex: 1,
                padding: '8px',
                border: 'none',
                borderRadius: '7px',
                fontSize: '0.84rem',
                fontWeight: activeMode === 'signin' ? 700 : 500,
                background: activeMode === 'signin' ? '#2563eb' : 'transparent',
                color: '#ffffff',
                cursor: 'pointer',
                transition: 'all 150ms ease'
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setActiveMode('signup'); setErrorMessage(null); }}
              style={{
                flex: 1,
                padding: '8px',
                border: 'none',
                borderRadius: '7px',
                fontSize: '0.84rem',
                fontWeight: activeMode === 'signup' ? 700 : 500,
                background: activeMode === 'signup' ? '#2563eb' : 'transparent',
                color: '#ffffff',
                cursor: 'pointer',
                transition: 'all 150ms ease'
              }}
            >
              Create Account
            </button>
          </div>

          {/* Error Message */}
          {errorMessage && (
            <div style={{
              background: 'rgba(244, 63, 94, 0.15)',
              border: '1px solid rgba(244, 63, 94, 0.4)',
              color: '#fda4af',
              padding: '10px 14px',
              borderRadius: '8px',
              fontSize: '0.82rem',
              marginBottom: '16px'
            }}>
              {errorMessage}
            </div>
          )}

          {/* Main Form */}
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {activeMode === 'signup' && (
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>
                  Full Name
                </label>
                <div style={{ position: 'relative' }}>
                  <Briefcase size={16} color="#64748b" style={{ position: 'absolute', left: '12px', top: '12px' }} />
                  <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="e.g. Abhranil Dutta"
                    style={{
                      width: '100%',
                      padding: '10px 12px 10px 38px',
                      background: 'rgba(15, 23, 42, 0.6)',
                      border: '1px solid rgba(255, 255, 255, 0.14)',
                      borderRadius: '8px',
                      color: '#ffffff',
                      fontSize: '0.86rem',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>
            )}

            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>
                Email Address
              </label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} color="#64748b" style={{ position: 'absolute', left: '12px', top: '12px' }} />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  style={{
                    width: '100%',
                    padding: '10px 12px 10px 38px',
                    background: 'rgba(15, 23, 42, 0.6)',
                    border: '1px solid rgba(255, 255, 255, 0.14)',
                    borderRadius: '8px',
                    color: '#ffffff',
                    fontSize: '0.86rem',
                    outline: 'none'
                  }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} color="#64748b" style={{ position: 'absolute', left: '12px', top: '12px' }} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  style={{
                    width: '100%',
                    padding: '10px 38px 10px 38px',
                    background: 'rgba(15, 23, 42, 0.6)',
                    border: '1px solid rgba(255, 255, 255, 0.14)',
                    borderRadius: '8px',
                    color: '#ffffff',
                    fontSize: '0.86rem',
                    outline: 'none'
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    top: '10px',
                    background: 'transparent',
                    border: 'none',
                    color: '#64748b',
                    cursor: 'pointer'
                  }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Role Selector in Signup */}
            {activeMode === 'signup' && (
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>
                  Select Workspace Role
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <button
                    type="button"
                    onClick={() => setSelectedRole('admin')}
                    style={{
                      padding: '10px',
                      borderRadius: '8px',
                      border: selectedRole === 'admin' ? '2px solid #2563eb' : '1px solid rgba(255, 255, 255, 0.12)',
                      background: selectedRole === 'admin' ? 'rgba(37, 99, 235, 0.2)' : 'rgba(15, 23, 42, 0.5)',
                      color: '#ffffff',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      textAlign: 'center'
                    }}
                  >
                    👔 Product Manager
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedRole('user')}
                    style={{
                      padding: '10px',
                      borderRadius: '8px',
                      border: selectedRole === 'user' ? '2px solid #10b981' : '1px solid rgba(255, 255, 255, 0.12)',
                      background: selectedRole === 'user' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(15, 23, 42, 0.5)',
                      color: '#ffffff',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      textAlign: 'center'
                    }}
                  >
                    👤 Customer / User
                  </button>
                </div>
              </div>
            )}

            {/* Remember & Forgot Password */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.78rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#94a3b8', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={e => setRememberMe(e.target.checked)}
                  style={{ accentColor: '#2563eb', cursor: 'pointer' }}
                />
                <span>Remember this workstation</span>
              </label>

              <button
                type="button"
                onClick={() => alert('Password reset link sent to demo registered email.')}
                style={{ background: 'transparent', border: 'none', color: '#60a5fa', cursor: 'pointer', padding: 0 }}
              >
                Forgot password?
              </button>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: '8px',
                background: '#2563eb',
                border: 'none',
                color: '#ffffff',
                fontSize: '0.9rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                marginTop: '8px',
                boxShadow: '0 4px 14px rgba(37, 99, 235, 0.4)',
                transition: 'background 150ms ease'
              }}
              onMouseEnter={e => e.currentTarget.style.background = '#1d4ed8'}
              onMouseLeave={e => e.currentTarget.style.background = '#2563eb'}
            >
              <span>{activeMode === 'signin' ? 'Sign In to Workspace' : 'Create Free Account'}</span>
              <ArrowRight size={16} />
            </button>
          </form>

        </div>
      </div>
    </div>
  );
};
