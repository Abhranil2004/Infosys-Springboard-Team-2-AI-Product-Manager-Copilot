import React, { useState } from 'react';
import { AppLogo } from '../components/AppLogo';
import { 
  ShieldCheck, 
  ArrowRight, 
  Eye, 
  EyeOff, 
  Lock, 
  Mail, 
  CheckCircle2, 
  Sun, 
  Moon,
  FileText,
  ListTodo,
  Scale,
  Bot,
  User,
  Building,
  KeyRound,
  ShieldAlert,
  ArrowLeft,
  RotateCcw
} from 'lucide-react';
import { AuthUser, UserRole } from '../types';

interface LoginPageProps {
  onLogin: (user: AuthUser) => void;
  currentTheme?: 'light' | 'dark' | 'system';
  onToggleTheme?: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ 
  onLogin, 
  currentTheme, 
  onToggleTheme 
}) => {
  const [activeMode, setActiveMode] = useState<'signin' | 'signup' | 'forgot'>('signin');
  
  // Credentials & Form States (Manual entry only - zero dummy data)
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [backendStatus, setBackendStatus] = useState<'checking' | 'online' | 'offline'>('checking');

  // Forgot Password & Email OTP States (3-step flow: email -> otp -> password)
  const [forgotStep, setForgotStep] = useState<'email' | 'otp' | 'password'>('email');
  const [forgotEmail, setForgotEmail] = useState('');
  const [maskedEmail, setMaskedEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpMessage, setOtpMessage] = useState<string | null>(null);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);

  // Active Resend Countdown Timer
  React.useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const maskEmailAddress = (rawEmail: string) => {
    try {
      const parts = rawEmail.trim().split('@');
      if (parts.length !== 2) return rawEmail;
      const [name, domain] = parts;
      if (name.length <= 2) return `${name[0]}***@${domain}`;
      if (name.length <= 4) return `${name[0]}***${name.slice(-1)}@${domain}`;
      return `${name.slice(0, 2)}****${name.slice(-2)}@${domain}`;
    } catch {
      return rawEmail;
    }
  };

  // Active Real-Time Backend Connectivity Probe
  React.useEffect(() => {
    let isMounted = true;
    const probeBackend = async () => {
      try {
        const res = await fetch('http://127.0.0.1:8000/api/v1/health', {
          headers: { 'Accept': 'application/json' }
        });
        if (isMounted) {
          if (res.ok) {
            setBackendStatus('online');
          } else {
            setBackendStatus('offline');
          }
        }
      } catch {
        if (isMounted) {
          setBackendStatus('offline');
        }
      }
    };

    probeBackend();
    const interval = setInterval(probeBackend, 4000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  // Form Submit Handler (STRICT: Backend verification required)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const inputEmail = email.trim().toLowerCase();
    const inputPass = password.trim();

    if (!inputEmail || !inputPass) {
      setErrorMessage('Please enter your email and password.');
      return;
    }

    if (activeMode === 'signup') {
      if (!name.trim() || name.trim().length < 2) {
        setErrorMessage('Please enter your full name (minimum 2 characters).');
        return;
      }
      if (inputPass.length < 4) {
        setErrorMessage('Password must be at least 4 characters long.');
        return;
      }
      if (inputPass !== confirmPassword.trim()) {
        setErrorMessage('Passwords do not match. Please verify and re-enter.');
        return;
      }
    }

    setIsLoading(true);

    try {
      if (activeMode === 'signup') {
        // Register Customer Account -> auto login & redirect to User Portal
        const res = await fetch('http://127.0.0.1:8000/api/v1/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            name: name.trim(),
            email: inputEmail, 
            password: inputPass,
            company: company.trim() || 'Customer Workspace'
          })
        });

        const data = await res.json().catch(() => ({}));

        if (res.ok && data.success) {
          const u = data.user;
          const initials = u.name
            .split(' ')
            .map((p: string) => p[0])
            .slice(0, 2)
            .join('')
            .toUpperCase() || 'CU';

          setSuccessMessage('Account registered successfully! Redirecting to Customer Portal...');
          
          setTimeout(() => {
            setIsLoading(false);
            setBackendStatus('online');
            onLogin({
              id: u.id,
              name: u.name,
              email: u.email,
              role: 'user', // Customer role redirects directly to customer portal
              avatarInitials: initials,
              avatarColor: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
              tier: u.tier || 'Pro',
              company: u.company || 'Customer Workspace'
            });
          }, 600);
          return;
        } else {
          setIsLoading(false);
          setErrorMessage(data.detail || 'Failed to create account. Please check details or sign in.');
          return;
        }
      } else {
        // Sign In Mode - Matches credentials with backend server
        const res = await fetch('http://127.0.0.1:8000/api/v1/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: inputEmail, password: inputPass })
        });

        const data = await res.json().catch(() => ({}));

        if (res.ok && data.success) {
          const u = data.user;
          const isAdm = u.role === 'admin';
          const initials = u.name
            .split(' ')
            .map((p: string) => p[0])
            .slice(0, 2)
            .join('')
            .toUpperCase() || (isAdm ? 'PM' : 'CU');

          setIsLoading(false);
          setBackendStatus('online');
          onLogin({
            id: u.id,
            name: u.name,
            email: u.email,
            role: u.role as UserRole,
            avatarInitials: initials,
            avatarColor: isAdm 
              ? 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)' 
              : 'linear-gradient(135deg, #059669 0%, #047857 100%)',
            tier: u.tier || (isAdm ? 'Enterprise' : 'Pro'),
            company: u.company || (isAdm ? 'Infosys Springboard Team 2' : 'Enterprise Customer')
          });
          return;
        } else {
          setIsLoading(false);
          setErrorMessage(data.detail || 'Invalid email or password. Please verify credentials.');
          return;
        }
      }
    } catch {
      setIsLoading(false);
      setBackendStatus('offline');
      setErrorMessage('Backend Server Offline: Cannot authenticate. The FastAPI backend server is required to log in. Please ensure the backend is running on http://127.0.0.1:8000.');
      return;
    }
  };

  // 1. Request OTP Code via Email (Step 1)
  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setOtpError(null);
    setOtpMessage(null);

    const targetEmail = forgotEmail.trim().toLowerCase();
    if (!targetEmail) {
      setOtpError('Please enter your email address to receive the OTP code.');
      return;
    }

    setOtpLoading(true);
    try {
      const res = await fetch('http://127.0.0.1:8000/api/v1/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: targetEmail })
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success) {
        setForgotStep('otp');
        setMaskedEmail(data.masked_email || maskEmailAddress(targetEmail));
        setOtpMessage("An OTP has been sent to your registered email address. Please check your inbox.");
        setResendCooldown(30);
      } else {
        setOtpError(data.detail || 'Failed to dispatch OTP. Please verify your email.');
      }
    } catch {
      setOtpError('Backend server offline: Could not dispatch OTP. Ensure backend is running.');
    } finally {
      setOtpLoading(false);
    }
  };

  // 1b. Resend OTP Code Action
  const handleResendOtp = async () => {
    if (resendCooldown > 0 || otpLoading) return;
    setOtpError(null);
    setOtpMessage(null);

    const targetEmail = forgotEmail.trim().toLowerCase();
    if (!targetEmail) {
      setOtpError('Please enter your email address to receive the verification code.');
      setForgotStep('email');
      return;
    }

    setOtpLoading(true);
    try {
      const res = await fetch('http://127.0.0.1:8000/api/v1/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: targetEmail })
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success) {
        setMaskedEmail(data.masked_email || maskEmailAddress(targetEmail));
        setOtpMessage("A new 6-digit OTP code has been dispatched to your email. Please check your inbox.");
        setResendCooldown(30);
        setOtpCode('');
      } else {
        setOtpError(data.detail || 'Failed to resend OTP. Please wait before requesting again.');
      }
    } catch {
      setOtpError('Backend server offline: Could not dispatch OTP. Ensure backend is running.');
    } finally {
      setOtpLoading(false);
    }
  };

  // 2. Verify OTP Code (Step 2: must verify before password change)
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setOtpError(null);
    setOtpMessage(null);

    const targetEmail = forgotEmail.trim().toLowerCase();
    const code = otpCode.trim();

    if (!code || code.length !== 6) {
      setOtpError('Please enter the 6-digit OTP code sent to your email.');
      return;
    }

    setOtpLoading(true);
    try {
      const res = await fetch('http://127.0.0.1:8000/api/v1/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: targetEmail, otp: code })
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success) {
        setForgotStep('password');
        setOtpMessage("OTP verified successfully! Now choose your new password.");
      } else {
        setOtpError(data.detail || 'Invalid or expired OTP verification code. Please check your email.');
      }
    } catch {
      setOtpError('Backend server offline: Could not verify OTP. Ensure backend is running.');
    } finally {
      setOtpLoading(false);
    }
  };

  // 3. Reset Password (Step 3: after OTP is verified)
  const handleResetPasswordWithOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setOtpError(null);
    setOtpMessage(null);

    const targetEmail = forgotEmail.trim().toLowerCase();
    const code = otpCode.trim();
    const newPass = newPassword.trim();

    if (!newPass || newPass.length < 4) {
      setOtpError('New password must be at least 4 characters long.');
      return;
    }

    if (newPass !== confirmNewPassword.trim()) {
      setOtpError('New passwords do not match. Please verify.');
      return;
    }

    setOtpLoading(true);
    try {
      const res = await fetch('http://127.0.0.1:8000/api/v1/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: targetEmail,
          otp: code,
          new_password: newPass
        })
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success) {
        setSuccessMessage('Password reset successfully! Please sign in with your new password.');
        setEmail(targetEmail);
        setPassword('');
        setActiveMode('signin');
        setForgotStep('email');
        setOtpCode('');
        setNewPassword('');
        setConfirmNewPassword('');
        setMaskedEmail('');
      } else {
        setOtpError(data.detail || 'Failed to reset password. Please check your OTP code.');
      }
    } catch {
      setOtpError('Backend server offline: Could not reset password.');
    } finally {
      setOtpLoading(false);
    }
  };

  return (
    <div 
      className="login-page-root" 
      style={{ 
        minHeight: '100vh', 
        display: 'flex', 
        flexDirection: 'column', 
        backgroundColor: 'var(--bg-app, #F7F2E7)', 
        color: 'var(--text-main, #121212)', 
        fontFamily: "'Space Grotesk', -apple-system, BlinkMacSystemFont, sans-serif" 
      }}
    >
      {/* ── Top Navigation / Brand Header ── */}
      <header 
        className="retro-grid-cream login-nav-header" 
        style={{
          borderBottom: '2.5px solid var(--border-color, #121212)',
          padding: '0 28px',
          height: '68px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          position: 'sticky',
          top: 0,
          zIndex: 50,
          background: 'var(--bg-header, #F7F2E7)'
        }}
      >
        {/* Brand Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <AppLogo size="md" />
        </div>

        {/* Theme Toggle */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {onToggleTheme && (
            <button
              type="button"
              onClick={onToggleTheme}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '36px',
                height: '36px',
                borderRadius: '6px',
                border: '2px solid var(--border-color, #121212)',
                background: 'var(--bg-card, #ffffff)',
                boxShadow: '2px 2px 0px var(--border-color, #121212)',
                cursor: 'pointer',
                transition: 'transform 0.1s ease'
              }}
              onMouseEnter={e => e.currentTarget.style.transform = 'translate(-1px, -1px)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'none'}
              title={`Switch to ${currentTheme === 'dark' ? 'Light' : 'Dark'} Mode`}
            >
              {currentTheme === 'dark' ? (
                <Sun size={17} color="#f59e0b" />
              ) : (
                <Moon size={17} color="#6366f1" />
              )}
            </button>
          )}
        </div>
      </header>

      {/* ── Main Login Container ── */}
      <main 
        className="retro-grid-cream"
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px 24px',
          position: 'relative'
        }}
      >
        <div 
          style={{ 
            maxWidth: '1100px', 
            width: '100%', 
            display: 'grid', 
            gridTemplateColumns: '1.1fr 1fr', 
            gap: '36px', 
            alignItems: 'center' 
          }}
        >
          {/* Left Column: Product Value Showcase & Security Badges */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            <div>
              <h1 
                className="font-bebas" 
                style={{ 
                  fontSize: 'clamp(2.8rem, 4.6vw, 4.4rem)', 
                  lineHeight: 0.95, 
                  letterSpacing: '0.03em', 
                  color: 'var(--text-main, #121212)', 
                  margin: '0 0 14px' 
                }}
              >
                AUTONOMOUS MULTI-AGENT PRODUCT COPILOT.
              </h1>

              <p style={{ fontSize: '1rem', lineHeight: 1.55, color: 'var(--text-secondary, #475569)', margin: 0 }}>
                Synthesize unstructured user feedback into structured PRDs, testable user stories, and mathematical RICE rankings with 4 specialized autonomous agents.
              </p>
            </div>

            {/* 4 Specialized Agents Overview Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="retro-card" style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <FileText size={16} color="#2563eb" />
                  <span className="font-bebas" style={{ fontSize: '1.1rem', letterSpacing: '0.04em' }}>PRD AGENT</span>
                </div>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary, #64748b)', lineHeight: 1.4 }}>
                  Generates full PRDs from ideas, user feedback & feature requests.
                </span>
              </div>

              <div className="retro-card" style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <ListTodo size={16} color="#059669" />
                  <span className="font-bebas" style={{ fontSize: '1.1rem', letterSpacing: '0.04em' }}>USER STORY AGENT</span>
                </div>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary, #64748b)', lineHeight: 1.4 }}>
                  Creates Gherkin Given-When-Then agile acceptance criteria.
                </span>
              </div>

              <div className="retro-card" style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Scale size={16} color="#d97706" />
                  <span className="font-bebas" style={{ fontSize: '1.1rem', letterSpacing: '0.04em' }}>RICE PRIORITIZATION</span>
                </div>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary, #64748b)', lineHeight: 1.4 }}>
                  Ranks features mathematically via (Reach × Impact × Confidence) / Effort.
                </span>
              </div>

              <div className="retro-card" style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Bot size={16} color="#9333ea" />
                  <span className="font-bebas" style={{ fontSize: '1.1rem', letterSpacing: '0.04em' }}>PRODUCT ASSISTANT</span>
                </div>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary, #64748b)', lineHeight: 1.4 }}>
                  Conversational assistant grounded in live MongoDB feedback.
                </span>
              </div>
            </div>

            {/* Enterprise Security Architecture Specs Banner */}
            <div 
              style={{
                border: '2px solid var(--border-color, #121212)',
                boxShadow: '3px 3px 0px var(--border-color, #121212)',
                borderRadius: '8px',
                padding: '16px',
                background: 'var(--bg-card, #ffffff)',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <ShieldCheck size={18} color="#059669" />
                <span className="font-bebas" style={{ fontSize: '1.15rem', letterSpacing: '0.04em', color: 'var(--text-main, #121212)' }}>
                  ENTERPRISE ACCESS GOVERNANCE
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '0.76rem', color: 'var(--text-secondary, #475569)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#2563eb' }} />
                  <span>Strict RBAC Role Isolation</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#059669' }} />
                  <span>Bcrypt Salted Password Hashing</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#d97706' }} />
                  <span>Email 6-Digit OTP Recovery</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981' }} />
                  <span>Live MongoDB Atlas Auth</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Secure Neo-Brutalist Authentication Card */}
          <div 
            className="retro-card" 
            style={{ 
              padding: '32px', 
              background: 'var(--bg-card, #ffffff)', 
              boxShadow: '6px 6px 0px var(--border-color, #121212)',
              position: 'relative'
            }}
          >
            {/* Header Badge */}
            <div style={{ marginBottom: '14px', textAlign: 'center' }}>
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '8px' }}>
                <span className="retro-sticker-orange" style={{ transform: 'rotate(1deg)' }}>
                  AUTHENTICATION GATEWAY
                </span>
              </div>

              <h2 className="font-bebas" style={{ fontSize: '2.4rem', letterSpacing: '0.04em', margin: '4px 0 0', lineHeight: 1 }}>
                {activeMode === 'signin' 
                  ? 'SIGN IN TO WORKSPACE' 
                  : activeMode === 'signup' 
                  ? 'CREATE CUSTOMER ACCOUNT'
                  : 'FORGOT PASSWORD · OTP RESET'}
              </h2>
              <p style={{ margin: '6px 0 0', fontSize: '0.84rem', color: 'var(--text-secondary, #64748b)' }}>
                {activeMode === 'signin' 
                  ? 'Enter your verified credentials to access your designated workspace.'
                  : activeMode === 'signup'
                  ? 'Register for direct access to submit and track feedback in the Customer Portal.'
                  : 'Enter your registered email address to receive a secure 6-digit OTP code.'}
              </p>
            </div>

            {/* 🔴 LIVE BACKEND CONNECTIVITY STATUS BANNER 🔴 */}
            <div style={{
              background: backendStatus === 'online' ? '#ecfdf5' : backendStatus === 'offline' ? '#fee2e2' : 'var(--bg-surface, #f8fafc)',
              border: `2.5px solid ${backendStatus === 'online' ? '#059669' : backendStatus === 'offline' ? '#dc2626' : 'var(--border-color, #121212)'}`,
              boxShadow: `3px 3px 0px ${backendStatus === 'online' ? '#059669' : backendStatus === 'offline' ? '#dc2626' : 'var(--border-color, #121212)'}`,
              borderRadius: '8px',
              padding: '8px 12px',
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{
                  width: '10px',
                  height: '10px',
                  borderRadius: '50%',
                  background: backendStatus === 'online' ? '#10b981' : backendStatus === 'offline' ? '#ef4444' : '#f59e0b',
                  boxShadow: backendStatus === 'online' ? '0 0 8px #10b981' : backendStatus === 'offline' ? '0 0 8px #ef4444' : 'none'
                }} />
                <span style={{
                  fontFamily: 'Bebas Neue, sans-serif',
                  fontSize: '1rem',
                  letterSpacing: '0.04em',
                  color: backendStatus === 'online' ? '#065f46' : backendStatus === 'offline' ? '#991b1b' : 'var(--text-main, #121212)'
                }}>
                  {backendStatus === 'online'
                    ? 'BACKEND SERVER: ONLINE (PORT 8000)'
                    : backendStatus === 'offline'
                    ? 'BACKEND SERVER: OFFLINE — LOGIN BLOCKED'
                    : 'CONNECTING TO BACKEND (PORT 8000)...'}
                </span>
              </div>
              <span style={{
                fontFamily: 'Space Mono, monospace',
                fontSize: '0.68rem',
                fontWeight: 700,
                color: backendStatus === 'online' ? '#047857' : backendStatus === 'offline' ? '#b91c1c' : '#64748b'
              }}>
                {backendStatus === 'online' ? 'CONNECTED' : backendStatus === 'offline' ? 'REQUIRED' : 'PROBING'}
              </span>
            </div>

            {/* Mode Switcher Tabs (Only in Sign In / Sign Up) */}
            {activeMode !== 'forgot' && (
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '8px',
                marginBottom: '18px',
                padding: '4px',
                background: 'var(--bg-surface, #f1f5f9)',
                borderRadius: '8px',
                border: '2px solid var(--border-color, #121212)'
              }}>
                <button
                  type="button"
                  onClick={() => { setActiveMode('signin'); setErrorMessage(null); setSuccessMessage(null); }}
                  style={{
                    padding: '8px',
                    borderRadius: '6px',
                    border: activeMode === 'signin' ? '2px solid var(--border-color, #121212)' : 'none',
                    background: activeMode === 'signin' ? 'var(--bg-card, #ffffff)' : 'transparent',
                    boxShadow: activeMode === 'signin' ? '2px 2px 0px var(--border-color, #121212)' : 'none',
                    fontFamily: 'Bebas Neue, sans-serif',
                    fontSize: '1.15rem',
                    letterSpacing: '0.04em',
                    color: activeMode === 'signin' ? '#E85A37' : 'var(--text-secondary, #64748b)',
                    cursor: 'pointer',
                    transition: 'all 120ms ease'
                  }}
                >
                  SIGN IN
                </button>

                <button
                  type="button"
                  onClick={() => { setActiveMode('signup'); setErrorMessage(null); setSuccessMessage(null); }}
                  style={{
                    padding: '8px',
                    borderRadius: '6px',
                    border: activeMode === 'signup' ? '2px solid var(--border-color, #121212)' : 'none',
                    background: activeMode === 'signup' ? 'var(--bg-card, #ffffff)' : 'transparent',
                    boxShadow: activeMode === 'signup' ? '2px 2px 0px var(--border-color, #121212)' : 'none',
                    fontFamily: 'Bebas Neue, sans-serif',
                    fontSize: '1.15rem',
                    letterSpacing: '0.04em',
                    color: activeMode === 'signup' ? '#059669' : 'var(--text-secondary, #64748b)',
                    cursor: 'pointer',
                    transition: 'all 120ms ease'
                  }}
                >
                  CREATE ACCOUNT
                </button>
              </div>
            )}

            {/* Error Message Alert */}
            {errorMessage && (
              <div style={{
                background: '#fee2e2',
                border: '2px solid #b91c1c',
                borderRadius: '6px',
                padding: '10px 14px',
                color: '#991b1b',
                fontSize: '0.82rem',
                fontWeight: 600,
                marginBottom: '14px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <ShieldAlert size={16} style={{ flexShrink: 0 }} />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Success Message Alert */}
            {successMessage && (
              <div style={{
                background: '#ecfdf5',
                border: '2px solid #059669',
                borderRadius: '6px',
                padding: '10px 14px',
                color: '#065f46',
                fontSize: '0.82rem',
                fontWeight: 600,
                marginBottom: '14px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <CheckCircle2 size={16} style={{ flexShrink: 0 }} color="#059669" />
                <span>{successMessage}</span>
              </div>
            )}

            {/* ── 1. SIGN IN & SIGN UP FORMS ── */}
            {activeMode !== 'forgot' && (
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {/* Full Name (Sign Up only) */}
                {activeMode === 'signup' && (
                  <div>
                    <label style={{ display: 'block', fontWeight: 700, fontSize: '0.82rem', marginBottom: '4px' }}>
                      Full Name *
                    </label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={e => setName(e.target.value)}
                        placeholder="Enter full name"
                        style={{
                          width: '100%',
                          padding: '10px 12px 10px 38px',
                          borderRadius: '6px',
                          border: '2px solid var(--border-color, #121212)',
                          boxShadow: '2px 2px 0px var(--border-color, #121212)',
                          fontSize: '0.88rem',
                          outline: 'none',
                          background: 'var(--bg-card, #ffffff)',
                          color: 'var(--text-main, #121212)',
                          fontFamily: 'inherit'
                        }}
                      />
                      <User size={16} color="#64748b" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                    </div>
                  </div>
                )}

                {/* Organization / Company (Sign Up only) */}
                {activeMode === 'signup' && (
                  <div>
                    <label style={{ display: 'block', fontWeight: 700, fontSize: '0.82rem', marginBottom: '4px' }}>
                      Company / Organization
                    </label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="text"
                        value={company}
                        onChange={e => setCompany(e.target.value)}
                        placeholder="Enter company name"
                        style={{
                          width: '100%',
                          padding: '10px 12px 10px 38px',
                          borderRadius: '6px',
                          border: '2px solid var(--border-color, #121212)',
                          boxShadow: '2px 2px 0px var(--border-color, #121212)',
                          fontSize: '0.88rem',
                          outline: 'none',
                          background: 'var(--bg-card, #ffffff)',
                          color: 'var(--text-main, #121212)',
                          fontFamily: 'inherit'
                        }}
                      />
                      <Building size={16} color="#64748b" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                    </div>
                  </div>
                )}

                {/* Email Address */}
                <div>
                  <label style={{ display: 'block', fontWeight: 700, fontSize: '0.82rem', marginBottom: '4px' }}>
                    Work / Account Email Address *
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="Enter your email address"
                      style={{
                        width: '100%',
                        padding: '10px 12px 10px 38px',
                        borderRadius: '6px',
                        border: '2px solid var(--border-color, #121212)',
                        boxShadow: '2px 2px 0px var(--border-color, #121212)',
                        fontSize: '0.88rem',
                        outline: 'none',
                        background: 'var(--bg-card, #ffffff)',
                        color: 'var(--text-main, #121212)',
                        fontFamily: 'inherit'
                      }}
                    />
                    <Mail size={16} color="#64748b" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                  </div>
                </div>

                {/* Password Input */}
                <div>
                  <label style={{ display: 'block', fontWeight: 700, fontSize: '0.82rem', marginBottom: '4px' }}>
                    Password *
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder={activeMode === 'signup' ? 'Create a secure password' : 'Enter your password'}
                      style={{
                        width: '100%',
                        padding: '10px 38px 10px 38px',
                        borderRadius: '6px',
                        border: '2px solid var(--border-color, #121212)',
                        boxShadow: '2px 2px 0px var(--border-color, #121212)',
                        fontSize: '0.88rem',
                        outline: 'none',
                        background: 'var(--bg-card, #ffffff)',
                        color: 'var(--text-main, #121212)',
                        fontFamily: 'inherit'
                      }}
                    />
                    <Lock size={16} color="#64748b" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                    <button
                      type="button"
                      onClick={() => setShowPassword(p => !p)}
                      style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', padding: 0, color: '#64748b' }}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {/* Confirm Password (Sign Up only) */}
                {activeMode === 'signup' && (
                  <div>
                    <label style={{ display: 'block', fontWeight: 700, fontSize: '0.82rem', marginBottom: '4px' }}>
                      Confirm Password *
                    </label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={confirmPassword}
                        onChange={e => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter password to confirm"
                        style={{
                          width: '100%',
                          padding: '10px 38px 10px 38px',
                          borderRadius: '6px',
                          border: `2px solid ${confirmPassword && password !== confirmPassword ? '#ef4444' : 'var(--border-color, #121212)'}`,
                          boxShadow: '2px 2px 0px var(--border-color, #121212)',
                          fontSize: '0.88rem',
                          outline: 'none',
                          background: 'var(--bg-card, #ffffff)',
                          color: 'var(--text-main, #121212)',
                          fontFamily: 'inherit'
                        }}
                      />
                      <KeyRound size={16} color="#64748b" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                    </div>
                    {confirmPassword && password !== confirmPassword && (
                      <span style={{ fontSize: '0.72rem', color: '#ef4444', marginTop: '2px', display: 'block' }}>
                        Passwords do not match
                      </span>
                    )}
                  </div>
                )}

                {/* Notice for new accounts */}
                {activeMode === 'signup' && (
                  <div style={{
                    padding: '8px 10px',
                    background: 'rgba(5, 150, 105, 0.08)',
                    border: '1.5px solid #059669',
                    borderRadius: '6px',
                    fontSize: '0.74rem',
                    color: '#065f46',
                    lineHeight: 1.4
                  }}>
                    <strong>Customer Access:</strong> New accounts automatically enter the Customer Feature &amp; Feedback Portal. Admin privileges must be provisioned by an existing Product Manager Admin.
                  </div>
                )}

                {/* Remember Me Checkbox & Forgot Password Link */}
                {activeMode === 'signin' && (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '2px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={e => setRememberMe(e.target.checked)}
                        style={{ cursor: 'pointer' }}
                      />
                      <span>Keep me signed in</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setForgotEmail(email);
                        setForgotStep('email');
                        setOtpError(null);
                        setOtpMessage(null);
                        setMaskedEmail('');
                        setActiveMode('forgot');
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        fontSize: '0.82rem',
                        color: '#2563eb',
                        fontWeight: 700,
                        cursor: 'pointer',
                        padding: 0,
                        textDecoration: 'underline'
                      }}
                    >
                      Forgot password?
                    </button>
                  </div>
                )}

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="retro-btn-brutalist"
                  style={{
                    padding: '12px',
                    fontSize: '1.2rem',
                    letterSpacing: '0.04em',
                    backgroundColor: activeMode === 'signin' ? '#E85A37' : '#B8F065',
                    color: activeMode === 'signin' ? '#ffffff' : '#121212',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    marginTop: '8px',
                    border: '2.5px solid var(--border-color, #121212)',
                    boxShadow: '3.5px 3.5px 0px var(--border-color, #121212)'
                  }}
                >
                  <span>
                    {isLoading 
                      ? (activeMode === 'signin' ? 'VERIFYING CREDENTIALS...' : 'CREATING ACCOUNT...')
                      : (activeMode === 'signin' ? 'ENTER WORKSPACE' : 'REGISTER & ENTER CUSTOMER PORTAL')}
                  </span>
                  <ArrowRight size={18} />
                </button>
              </form>
            )}

            {/* ── 2. FORGOT PASSWORD / EMAIL OTP RESET FLOW ── */}
            {activeMode === 'forgot' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {/* OTP Error Alert */}
                {otpError && (
                  <div style={{
                    background: '#fee2e2',
                    border: '2px solid #b91c1c',
                    borderRadius: '6px',
                    padding: '10px 14px',
                    color: '#991b1b',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <ShieldAlert size={16} style={{ flexShrink: 0 }} />
                      <span>{otpError}</span>
                    </div>
                    {forgotStep === 'otp' && (
                      <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '4px', borderTop: '1px solid rgba(185, 28, 28, 0.2)' }}>
                        <button
                          type="button"
                          disabled={resendCooldown > 0 || otpLoading}
                          onClick={handleResendOtp}
                          style={{
                            background: '#b91c1c',
                            color: '#ffffff',
                            border: '1.5px solid #7f1d1d',
                            borderRadius: '4px',
                            padding: '4px 10px',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            cursor: resendCooldown > 0 || otpLoading ? 'not-allowed' : 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '5px'
                          }}
                        >
                          <RotateCcw size={12} />
                          <span>{resendCooldown > 0 ? `Resend Code in ${resendCooldown}s` : 'Request New OTP Now'}</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* OTP Success / Info Alert */}
                {otpMessage && (
                  <div style={{
                    background: '#ecfdf5',
                    border: '2px solid #059669',
                    borderRadius: '6px',
                    padding: '10px 14px',
                    color: '#065f46',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}>
                    <CheckCircle2 size={16} style={{ flexShrink: 0 }} color="#059669" />
                    <span>{otpMessage}</span>
                  </div>
                )}

                {/* Step 1: Request OTP Form */}
                {forgotStep === 'email' && (
                  <form onSubmit={handleRequestOtp} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div>
                      <label style={{ display: 'block', fontWeight: 700, fontSize: '0.82rem', marginBottom: '4px' }}>
                        Enter Your Registered Email Address
                      </label>
                      <div style={{ position: 'relative' }}>
                        <input
                          type="email"
                          required
                          value={forgotEmail}
                          onChange={e => setForgotEmail(e.target.value)}
                          placeholder="e.g. user@example.com"
                          style={{
                            width: '100%',
                            padding: '10px 12px 10px 38px',
                            borderRadius: '6px',
                            border: '2px solid var(--border-color, #121212)',
                            boxShadow: '2px 2px 0px var(--border-color, #121212)',
                            fontSize: '0.88rem',
                            outline: 'none',
                            background: 'var(--bg-card, #ffffff)',
                            color: 'var(--text-main, #121212)',
                            fontFamily: 'inherit'
                          }}
                        />
                        <Mail size={16} color="#64748b" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={otpLoading}
                      className="retro-btn-brutalist"
                      style={{
                        padding: '12px',
                        fontSize: '1.15rem',
                        letterSpacing: '0.04em',
                        backgroundColor: '#2563eb',
                        color: '#ffffff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                        marginTop: '4px',
                        border: '2.5px solid var(--border-color, #121212)',
                        boxShadow: '3.5px 3.5px 0px var(--border-color, #121212)'
                      }}
                    >
                      <Mail size={18} />
                      <span>{otpLoading ? 'DISPATCHING OTP...' : 'SEND 6-DIGIT OTP TO EMAIL'}</span>
                    </button>
                  </form>
                )}

                {/* Step 2: Verify OTP Code First */}
                {forgotStep === 'otp' && (
                  <form onSubmit={handleVerifyOtp} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div style={{
                      padding: '8px 12px',
                      background: 'var(--bg-surface, #f8fafc)',
                      border: '1.5px solid var(--border-color, #121212)',
                      borderRadius: '6px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      fontSize: '0.78rem'
                    }}>
                      <span>OTP Sent to: <strong>{maskedEmail || maskEmailAddress(forgotEmail)}</strong></span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <button
                          type="button"
                          disabled={resendCooldown > 0 || otpLoading}
                          onClick={handleResendOtp}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: resendCooldown > 0 || otpLoading ? '#94a3b8' : '#2563eb',
                            fontWeight: 700,
                            cursor: resendCooldown > 0 || otpLoading ? 'not-allowed' : 'pointer',
                            padding: 0,
                            textDecoration: resendCooldown > 0 ? 'none' : 'underline'
                          }}
                        >
                          {resendCooldown > 0 ? `Resend (${resendCooldown}s)` : 'Resend'}
                        </button>
                        <span style={{ color: '#cbd5e1' }}>•</span>
                        <button
                          type="button"
                          onClick={() => { setForgotStep('email'); setOtpCode(''); setOtpError(null); setOtpMessage(null); }}
                          style={{ background: 'none', border: 'none', color: '#64748b', fontWeight: 600, cursor: 'pointer', padding: 0 }}
                        >
                          Change Email
                        </button>
                      </div>
                    </div>

                    {/* 6-Digit OTP Code Input */}
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                        <label style={{ fontWeight: 700, fontSize: '0.82rem' }}>
                          Enter 6-Digit OTP Code *
                        </label>
                        <span style={{ fontSize: '0.72rem', color: '#64748b' }}>Expires in 10 mins</span>
                      </div>
                      <div style={{ position: 'relative' }}>
                        <input
                          type="text"
                          required
                          autoFocus
                          maxLength={6}
                          value={otpCode}
                          onChange={e => setOtpCode(e.target.value.replace(/\D/g, ''))}
                          placeholder="••••••"
                          style={{
                            width: '100%',
                            padding: '12px 12px 12px 42px',
                            borderRadius: '6px',
                            border: '2px solid var(--border-color, #121212)',
                            boxShadow: '2.5px 2.5px 0px var(--border-color, #121212)',
                            fontSize: '1.4rem',
                            letterSpacing: '0.3em',
                            fontWeight: 900,
                            fontFamily: 'Space Mono, monospace',
                            textAlign: 'center',
                            outline: 'none',
                            background: 'var(--bg-card, #ffffff)',
                            color: 'var(--text-main, #121212)'
                          }}
                        />
                        <KeyRound size={18} color="#2563eb" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={otpLoading || otpCode.length !== 6}
                      className="retro-btn-brutalist"
                      style={{
                        padding: '12px',
                        fontSize: '1.15rem',
                        letterSpacing: '0.04em',
                        backgroundColor: otpCode.length === 6 ? '#B8F065' : '#e2e8f0',
                        color: '#121212',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                        marginTop: '4px',
                        border: '2.5px solid var(--border-color, #121212)',
                        boxShadow: '3.5px 3.5px 0px var(--border-color, #121212)',
                        cursor: otpCode.length === 6 ? 'pointer' : 'not-allowed'
                      }}
                    >
                      <ShieldCheck size={18} />
                      <span>{otpLoading ? 'VERIFYING OTP...' : 'VERIFY OTP CODE'}</span>
                    </button>

                    {/* Dedicated Resend OTP Action Bar */}
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '4px 2px 2px 2px',
                      fontSize: '0.82rem'
                    }}>
                      <span style={{ color: '#64748b' }}>
                        Didn't receive code or code expired?
                      </span>
                      <button
                        type="button"
                        disabled={resendCooldown > 0 || otpLoading}
                        onClick={handleResendOtp}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: resendCooldown > 0 || otpLoading ? '#94a3b8' : '#2563eb',
                          fontWeight: 700,
                          cursor: resendCooldown > 0 || otpLoading ? 'not-allowed' : 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: 0,
                          textDecoration: resendCooldown > 0 ? 'none' : 'underline'
                        }}
                      >
                        <RotateCcw size={14} className={otpLoading ? 'spin' : ''} />
                        <span>
                          {resendCooldown > 0 ? `Resend OTP in ${resendCooldown}s` : 'Resend OTP'}
                        </span>
                      </button>
                    </div>
                  </form>
                )}

                {/* Step 3: Enter New Password (Only after OTP is successfully verified) */}
                {forgotStep === 'password' && (
                  <form onSubmit={handleResetPasswordWithOtp} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div style={{
                      padding: '8px 12px',
                      background: '#ecfdf5',
                      border: '1.5px solid #059669',
                      borderRadius: '6px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      fontSize: '0.78rem',
                      color: '#065f46'
                    }}>
                      <CheckCircle2 size={16} color="#059669" />
                      <span>OTP Verified for: <strong>{maskedEmail || maskEmailAddress(forgotEmail)}</strong></span>
                    </div>

                    {/* New Password */}
                    <div>
                      <label style={{ display: 'block', fontWeight: 700, fontSize: '0.82rem', marginBottom: '4px' }}>
                        Create New Password *
                      </label>
                      <div style={{ position: 'relative' }}>
                        <input
                          type={showPassword ? 'text' : 'password'}
                          required
                          autoFocus
                          value={newPassword}
                          onChange={e => setNewPassword(e.target.value)}
                          placeholder="Enter new password (min 4 characters)"
                          style={{
                            width: '100%',
                            padding: '10px 38px 10px 38px',
                            borderRadius: '6px',
                            border: '2px solid var(--border-color, #121212)',
                            boxShadow: '2px 2px 0px var(--border-color, #121212)',
                            fontSize: '0.88rem',
                            outline: 'none',
                            background: 'var(--bg-card, #ffffff)',
                            color: 'var(--text-main, #121212)',
                            fontFamily: 'inherit'
                          }}
                        />
                        <Lock size={16} color="#64748b" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                        <button
                          type="button"
                          onClick={() => setShowPassword(p => !p)}
                          style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', padding: 0, color: '#64748b' }}
                        >
                          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>

                    {/* Confirm New Password */}
                    <div>
                      <label style={{ display: 'block', fontWeight: 700, fontSize: '0.82rem', marginBottom: '4px' }}>
                        Confirm New Password *
                      </label>
                      <div style={{ position: 'relative' }}>
                        <input
                          type={showPassword ? 'text' : 'password'}
                          required
                          value={confirmNewPassword}
                          onChange={e => setConfirmNewPassword(e.target.value)}
                          placeholder="Re-enter new password"
                          style={{
                            width: '100%',
                            padding: '10px 38px 10px 38px',
                            borderRadius: '6px',
                            border: `2px solid ${confirmNewPassword && newPassword !== confirmNewPassword ? '#ef4444' : 'var(--border-color, #121212)'}`,
                            boxShadow: '2px 2px 0px var(--border-color, #121212)',
                            fontSize: '0.88rem',
                            outline: 'none',
                            background: 'var(--bg-card, #ffffff)',
                            color: 'var(--text-main, #121212)',
                            fontFamily: 'inherit'
                          }}
                        />
                        <KeyRound size={16} color="#64748b" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={otpLoading}
                      className="retro-btn-brutalist"
                      style={{
                        padding: '12px',
                        fontSize: '1.15rem',
                        letterSpacing: '0.04em',
                        backgroundColor: '#B8F065',
                        color: '#121212',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                        marginTop: '4px',
                        border: '2.5px solid var(--border-color, #121212)',
                        boxShadow: '3.5px 3.5px 0px var(--border-color, #121212)'
                      }}
                    >
                      <ShieldCheck size={18} />
                      <span>{otpLoading ? 'UPDATING PASSWORD...' : 'UPDATE & SAVE NEW PASSWORD'}</span>
                    </button>
                  </form>
                )}

                {/* Back to Sign In Link */}
                <div style={{ textAlign: 'center', marginTop: '8px' }}>
                  <button
                    type="button"
                    onClick={() => { setActiveMode('signin'); setOtpError(null); setOtpMessage(null); }}
                    style={{
                      background: 'none',
                      border: 'none',
                      fontSize: '0.84rem',
                      color: '#2563eb',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    <ArrowLeft size={14} />
                    <span>Back to Sign In</span>
                  </button>
                </div>
              </div>
            )}

            {/* Bottom Mode Switcher */}
            {activeMode !== 'forgot' && (
              <div style={{ textAlign: 'center', marginTop: '18px', fontSize: '0.84rem' }}>
                {activeMode === 'signin' ? (
                  <span>
                    Don't have an account yet?{' '}
                    <button
                      type="button"
                      onClick={() => { setActiveMode('signup'); setErrorMessage(null); setSuccessMessage(null); }}
                      style={{ background: 'none', border: 'none', color: '#2563eb', fontWeight: 700, cursor: 'pointer', padding: 0 }}
                    >
                      Create Account
                    </button>
                  </span>
                ) : (
                  <span>
                    Already have an account?{' '}
                    <button
                      type="button"
                      onClick={() => { setActiveMode('signin'); setErrorMessage(null); setSuccessMessage(null); }}
                      style={{ background: 'none', border: 'none', color: '#2563eb', fontWeight: 700, cursor: 'pointer', padding: 0 }}
                    >
                      Sign In
                    </button>
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* ── Compact Neo-Brutalist Footer ── */}
      <footer 
        style={{ 
          borderTop: '2.5px solid var(--border-color, #121212)',
          padding: '14px 28px',
          background: 'var(--bg-header, #F7F2E7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '0.8rem',
          color: 'var(--text-muted, #64748b)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontWeight: 700, color: 'var(--text-main, #121212)' }}>
            AI Product Manager Copilot
          </span>
          <span>·</span>
          <span>Manual Secure Authentication</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <span>FastAPI &amp; MongoDB Atlas Backend</span>
        </div>
      </footer>
    </div>
  );
};
