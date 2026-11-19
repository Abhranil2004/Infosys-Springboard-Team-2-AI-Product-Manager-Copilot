import React, { useState } from 'react';
import { AppLogo } from '../components/AppLogo';
import { 
  Send, 
  CheckCircle2, 
  Clock, 
  LogOut, 
  ArrowRight, 
  TrendingUp, 
  MessageSquare, 
  Sun, 
  Moon, 
  Star 
} from 'lucide-react';
import { AuthUser, AppNotification } from '../types';

interface UserPortalPageProps {
  currentUser: AuthUser;
  onLogout: () => void;
  onSubmitFeedback: (record: any) => void;
  allFeedbacks: any[];
  onOpenSettings?: () => void;
  notifications?: AppNotification[];
  onMarkNotificationRead?: (id: string) => void;
  onMarkAllNotificationsRead?: () => void;
  onClearNotifications?: () => void;
  currentTheme?: 'light' | 'dark' | 'system';
  onToggleTheme?: () => void;
}

export const UserPortalPage: React.FC<UserPortalPageProps> = ({
  currentUser,
  onLogout,
  onSubmitFeedback,
  allFeedbacks,
  onOpenSettings,
  notifications: _notifications = [],
  onMarkNotificationRead: _onMarkNotificationRead,
  onMarkAllNotificationsRead: _onMarkAllNotificationsRead,
  onClearNotifications: _onClearNotifications,
  currentTheme,
  onToggleTheme
}) => {
  // Only 3 customer tabs: Submit Idea, My Tickets, FAQs (NO HOME, NO FEATURE BOARD)
  const [activeTab, setActiveTab] = useState<'submit' | 'my-tickets' | 'faq'>('submit');

  // Submit Feedback Form State
  const [feedbackTitle, setFeedbackTitle] = useState('');
  const [feedbackCategory, setFeedbackCategory] = useState('Feature Request');
  const [feedbackText, setFeedbackText] = useState('');
  const [rating, setRating] = useState<number>(5);
  const [customerTier, setCustomerTier] = useState<string>(currentUser.tier || 'Enterprise');
  const [productModule, setProductModule] = useState('Web Application');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [lastSubmittedId, setLastSubmittedId] = useState<string>('');

  // Submit Form Handler
  const handleSubmitFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackText.trim()) return;

    setIsSubmitting(true);

    const newId = `FB-${Math.floor(2000 + Math.random() * 8000)}`;
    const fullText = feedbackTitle.trim() ? `${feedbackTitle}: ${feedbackText}` : feedbackText;

    setTimeout(() => {
      onSubmitFeedback({
        id: newId,
        feedbackText: fullText,
        cleanedText: fullText,
        source: 'User Portal',
        category: feedbackCategory,
        status: 'Processed',
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        product: productModule,
        rating: rating,
        sentiment: rating >= 4 ? 'Positive' : rating === 3 ? 'Neutral' : 'Negative'
      });

      setLastSubmittedId(newId);
      setIsSubmitting(false);
      setSubmitSuccess(true);
      setFeedbackTitle('');
      setFeedbackText('');
    }, 350);
  };

  // User's submitted feedback records
  const userTickets = allFeedbacks.filter(f => f.source === 'User Portal' || f.source === 'Manual');

  return (
    <div 
      className="user-portal-root"
      style={{ 
        minHeight: '100vh', 
        background: 'var(--bg-app, #F7F2E7)', 
        color: 'var(--text-main, #121212)', 
        display: 'flex', 
        flexDirection: 'column',
        fontFamily: "'Space Grotesk', -apple-system, BlinkMacSystemFont, sans-serif"
      }}
    >
      
      {/* ── 1. TOP NAVIGATION BAR ── */}
      <header 
        style={{
          background: 'var(--bg-card, #ffffff)',
          borderBottom: '2.5px solid var(--border-color, #121212)',
          padding: '0 28px',
          height: '70px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          position: 'sticky',
          top: 0,
          zIndex: 50,
          boxShadow: '0 2px 0px var(--border-color, #121212)'
        }}
      >
        {/* Left: Brand Identity Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <AppLogo size="sm" />
          <span className="retro-sticker-orange" style={{ fontSize: '0.74rem', transform: 'rotate(-1deg)' }}>
            USER DASHBOARD
          </span>
        </div>

        {/* Center: Clean 3-Tab Navigation (SUBMIT IDEA · MY TICKETS · FAQS) */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            type="button"
            onClick={() => { setActiveTab('submit'); setSubmitSuccess(false); }}
            style={{
              padding: '8px 18px',
              fontFamily: "'Bebas Neue', Impact, sans-serif",
              fontSize: '1.15rem',
              letterSpacing: '0.04em',
              borderRadius: '6px',
              border: '2px solid var(--border-color, #121212)',
              background: activeTab === 'submit' ? '#B8F065' : 'var(--bg-card, #ffffff)',
              color: activeTab === 'submit' ? '#090d16' : 'var(--text-main, #121212)',
              boxShadow: activeTab === 'submit' 
                ? '3px 3px 0px var(--border-color, #121212)' 
                : '1.5px 1.5px 0px var(--border-color, #121212)',
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
          >
            SUBMIT IDEA
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('my-tickets')}
            style={{
              padding: '8px 18px',
              fontFamily: "'Bebas Neue', Impact, sans-serif",
              fontSize: '1.15rem',
              letterSpacing: '0.04em',
              borderRadius: '6px',
              border: '2px solid var(--border-color, #121212)',
              background: activeTab === 'my-tickets' ? '#B8F065' : 'var(--bg-card, #ffffff)',
              color: activeTab === 'my-tickets' ? '#090d16' : 'var(--text-main, #121212)',
              boxShadow: activeTab === 'my-tickets' 
                ? '3px 3px 0px var(--border-color, #121212)' 
                : '1.5px 1.5px 0px var(--border-color, #121212)',
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
          >
            MY TICKETS {userTickets.length > 0 && `(${userTickets.length})`}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('faq')}
            style={{
              padding: '8px 18px',
              fontFamily: "'Bebas Neue', Impact, sans-serif",
              fontSize: '1.15rem',
              letterSpacing: '0.04em',
              borderRadius: '6px',
              border: '2px solid var(--border-color, #121212)',
              background: activeTab === 'faq' ? '#B8F065' : 'var(--bg-card, #ffffff)',
              color: activeTab === 'faq' ? '#090d16' : 'var(--text-main, #121212)',
              boxShadow: activeTab === 'faq' 
                ? '3px 3px 0px var(--border-color, #121212)' 
                : '1.5px 1.5px 0px var(--border-color, #121212)',
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
          >
            FAQS
          </button>
        </nav>

        {/* Right: User Profile + Admin Studio + Theme Toggle + Logout */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          
          {/* User Badge */}
          <div 
            onClick={onOpenSettings}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 12px',
              borderRadius: '6px',
              border: '2px solid var(--border-color, #121212)',
              background: 'var(--bg-surface, #f8fafc)',
              boxShadow: '2px 2px 0px var(--border-color, #121212)',
              cursor: onOpenSettings ? 'pointer' : 'default'
            }}
            title="Customer Profile"
          >
            <div style={{
              width: '24px',
              height: '24px',
              borderRadius: '4px',
              background: '#059669',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.72rem',
              fontWeight: 800
            }}>
              CU
            </div>
            <span style={{ fontSize: '0.84rem', fontWeight: 800, color: 'var(--text-main, #121212)' }}>
              {currentUser.name || 'Customer User'}
            </span>
          </div>

          {/* 1-Click Dark / Light Mode Toggle */}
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

          {/* Logout Button */}
          <button
            type="button"
            onClick={onLogout}
            className="retro-btn-brutalist"
            style={{
              padding: '6px 14px',
              fontSize: '1rem',
              backgroundColor: 'var(--bg-card, #ffffff)',
              color: 'var(--text-main, #121212)'
            }}
            title="Sign out of customer portal"
          >
            <LogOut size={15} />
            <span>LOGOUT</span>
          </button>
        </div>
      </header>

      {/* ── 2. MAIN WORKSPACE CONTENT ── */}
      <main style={{ flex: 1, padding: '36px 28px', maxWidth: '1240px', width: '100%', margin: '0 auto' }}>
        
        {/* ════════ TAB 1: SUBMIT IDEA ════════ */}
        {activeTab === 'submit' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            
            {/* Hero Heading */}
            <div style={{ textAlign: 'center', maxWidth: '800px', margin: '0 auto 10px' }}>
              <div style={{ display: 'inline-block', marginBottom: '8px' }}>
                <span className="retro-sticker-orange" style={{ transform: 'rotate(-1deg)' }}>
                  CUSTOMER VOICE INGESTION
                </span>
              </div>
              <h1 className="font-bebas" style={{ fontSize: 'clamp(2.4rem, 4.5vw, 3.8rem)', letterSpacing: '0.04em', margin: '4px 0 8px', lineHeight: 1, color: 'var(--text-main, #121212)' }}>
                SHARE YOUR FEEDBACK OR FEATURE REQUEST
              </h1>
              <p style={{ margin: 0, fontSize: '0.94rem', color: 'var(--text-secondary, #475569)', lineHeight: 1.5 }}>
                Your submission is analyzed by CrewAI agents to categorize sentiment, estimate RICE impact, and formulate agile user stories.
              </p>
            </div>

            {/* Grid Layout: Form on Left, AI Pipeline Explanation on Right */}
            <div style={{ display: 'grid', gridTemplateColumns: '1.35fr 1fr', gap: '28px', alignItems: 'flex-start' }}>
              
              {/* Submission Card */}
              <div className="retro-card" style={{ padding: '32px', background: 'var(--bg-card, #ffffff)' }}>
                {submitSuccess ? (
                  <div style={{
                    background: 'var(--bg-surface, #f8fafc)',
                    border: '2px solid #10b981',
                    borderRadius: '10px',
                    padding: '32px',
                    textAlign: 'center',
                    boxShadow: '4px 4px 0px #10b981'
                  }}>
                    <div style={{
                      width: '56px',
                      height: '56px',
                      borderRadius: '8px',
                      background: '#10b981',
                      border: '2px solid var(--border-color, #121212)',
                      color: '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      margin: '0 auto 16px',
                      boxShadow: '3px 3px 0px var(--border-color, #121212)'
                    }}>
                      <CheckCircle2 size={32} />
                    </div>

                    <h3 className="font-bebas" style={{ fontSize: '1.9rem', letterSpacing: '0.04em', color: '#10b981', margin: '0 0 6px' }}>
                      FEEDBACK INGESTED SUCCESSFULLY!
                    </h3>
                    <p style={{ margin: '0 0 6px', fontSize: '0.86rem', fontFamily: 'monospace', fontWeight: 700, color: '#f97316' }}>
                      Tracking ID: {lastSubmittedId}
                    </p>
                    <p style={{ margin: '0 0 24px', fontSize: '0.88rem', color: 'var(--text-secondary, #475569)', lineHeight: 1.5 }}>
                      Your ticket has been ingested into MongoDB Atlas and queued for autonomous CrewAI triage.
                    </p>

                    <div style={{ display: 'flex', justifyContent: 'center', gap: '14px', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        onClick={() => setSubmitSuccess(false)}
                        className="retro-btn-brutalist"
                        style={{ padding: '8px 20px', fontSize: '1.05rem', backgroundColor: '#B8F065', color: '#090d16', fontWeight: 800 }}
                      >
                        SUBMIT ANOTHER IDEA
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab('my-tickets')}
                        className="retro-btn-brutalist"
                        style={{ padding: '8px 20px', fontSize: '1.05rem', backgroundColor: 'var(--bg-card, #ffffff)', color: 'var(--text-main, #121212)' }}
                      >
                        VIEW MY TICKETS &gt;
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmitFeedback} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                    
                    {/* Feature Title */}
                    <div>
                      <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 800, color: 'var(--text-main, #121212)', marginBottom: '6px' }}>
                        Feature Title / Topic Summary
                      </label>
                      <input
                        type="text"
                        required
                        value={feedbackTitle}
                        onChange={e => setFeedbackTitle(e.target.value)}
                        placeholder="e.g. Export roadmap to CSV or Support Dark Mode for tables"
                        style={{
                          width: '100%',
                          padding: '12px 14px',
                          fontSize: '0.9rem',
                          borderRadius: '6px',
                          border: '2px solid var(--border-color, #121212)',
                          boxShadow: '2px 2px 0px var(--border-color, #121212)',
                          background: 'var(--bg-surface, #f8fafc)',
                          color: 'var(--text-main, #121212)',
                          outline: 'none',
                          fontFamily: 'inherit'
                        }}
                      />
                    </div>

                    {/* Category & Tier */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 800, color: 'var(--text-main, #121212)', marginBottom: '6px' }}>
                          Category
                        </label>
                        <select
                          value={feedbackCategory}
                          onChange={e => setFeedbackCategory(e.target.value)}
                          style={{
                            width: '100%',
                            padding: '10px 12px',
                            fontSize: '0.86rem',
                            borderRadius: '6px',
                            border: '2px solid var(--border-color, #121212)',
                            boxShadow: '2px 2px 0px var(--border-color, #121212)',
                            background: 'var(--bg-surface, #f8fafc)',
                            color: 'var(--text-main, #121212)',
                            outline: 'none',
                            fontFamily: 'inherit',
                            cursor: 'pointer'
                          }}
                        >
                          <option value="Feature Request">Feature Request</option>
                          <option value="Bug / Technical">Bug / Technical</option>
                          <option value="Performance">Performance & Speed</option>
                          <option value="Integration">Integration & APIs</option>
                          <option value="AI Features">AI Features & Agents</option>
                          <option value="Usability / UI">Usability / UI Polish</option>
                          <option value="Billing">Billing & Account</option>
                        </select>
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 800, color: 'var(--text-main, #121212)', marginBottom: '6px' }}>
                          Customer Account Tier
                        </label>
                        <select
                          value={customerTier}
                          onChange={e => setCustomerTier(e.target.value)}
                          style={{
                            width: '100%',
                            padding: '10px 12px',
                            fontSize: '0.86rem',
                            borderRadius: '6px',
                            border: '2px solid var(--border-color, #121212)',
                            boxShadow: '2px 2px 0px var(--border-color, #121212)',
                            background: 'var(--bg-surface, #f8fafc)',
                            color: 'var(--text-main, #121212)',
                            outline: 'none',
                            fontFamily: 'inherit',
                            cursor: 'pointer'
                          }}
                        >
                          <option value="Enterprise">Enterprise Tier (High Reach)</option>
                          <option value="Pro">Pro Tier</option>
                          <option value="Growth">Growth Tier</option>
                          <option value="Community">Free / Community</option>
                        </select>
                      </div>
                    </div>

                    {/* Affected Product Module */}
                    <div>
                      <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 800, color: 'var(--text-main, #121212)', marginBottom: '6px' }}>
                        Affected Product Module
                      </label>
                      <select
                        value={productModule}
                        onChange={e => setProductModule(e.target.value)}
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          fontSize: '0.86rem',
                          borderRadius: '6px',
                          border: '2px solid var(--border-color, #121212)',
                          boxShadow: '2px 2px 0px var(--border-color, #121212)',
                          background: 'var(--bg-surface, #f8fafc)',
                          color: 'var(--text-main, #121212)',
                          outline: 'none',
                          fontFamily: 'inherit',
                          cursor: 'pointer'
                        }}
                      >
                        <option value="Web Application">Web Application</option>
                        <option value="CSV Ingestion Engine">CSV Ingestion Engine</option>
                        <option value="PRD Studio Generator">PRD Studio Generator</option>
                        <option value="Roadmap Horizons">Roadmap Horizons Kanban</option>
                        <option value="AI Copilot Assistant">AI Copilot Assistant</option>
                        <option value="RICE Matrix Calculator">RICE Matrix Calculator</option>
                      </select>
                    </div>

                    {/* Detailed Problem Statement */}
                    <div>
                      <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 800, color: 'var(--text-main, #121212)', marginBottom: '6px' }}>
                        Detailed Problem Statement & Proposed Solution
                      </label>
                      <textarea
                        required
                        rows={5}
                        value={feedbackText}
                        onChange={e => setFeedbackText(e.target.value)}
                        placeholder="Describe what pain point you're experiencing, what benefit the feature would bring, and how you imagine it working..."
                        style={{
                          width: '100%',
                          padding: '12px 14px',
                          fontSize: '0.9rem',
                          borderRadius: '6px',
                          border: '2px solid var(--border-color, #121212)',
                          boxShadow: '2px 2px 0px var(--border-color, #121212)',
                          background: 'var(--bg-surface, #f8fafc)',
                          color: 'var(--text-main, #121212)',
                          outline: 'none',
                          resize: 'vertical',
                          fontFamily: 'inherit',
                          lineHeight: 1.5
                        }}
                      />
                    </div>

                    {/* Satisfaction Rating */}
                    <div>
                      <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 800, color: 'var(--text-main, #121212)', marginBottom: '6px' }}>
                        Overall Satisfaction Score
                      </label>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        {[1, 2, 3, 4, 5].map(star => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setRating(star)}
                            style={{
                              background: 'none',
                              border: 'none',
                              cursor: 'pointer',
                              padding: '2px',
                              color: star <= rating ? '#f59e0b' : 'var(--text-muted, #94a3b8)',
                              transition: 'transform 0.1s ease'
                            }}
                          >
                            <Star size={24} fill={star <= rating ? '#f59e0b' : 'none'} />
                          </button>
                        ))}
                        <span style={{ fontSize: '0.86rem', fontWeight: 800, color: 'var(--text-main, #121212)', marginLeft: '8px' }}>
                          {rating} / 5 Stars
                        </span>
                      </div>
                    </div>

                    {/* Submit Button */}
                    <button
                      type="submit"
                      disabled={isSubmitting || !feedbackText.trim()}
                      className="retro-btn-brutalist"
                      style={{
                        padding: '12px 24px',
                        fontSize: '1.2rem',
                        backgroundColor: '#B8F065',
                        color: '#090d16',
                        fontWeight: 900,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '10px',
                        marginTop: '8px'
                      }}
                    >
                      <Send size={18} />
                      <span>{isSubmitting ? 'INGESTING TO COPILOT...' : 'SUBMIT FEEDBACK & REQUEST >'}</span>
                    </button>
                  </form>
                )}
              </div>

              {/* Right Panel: How AI Processes Your Feedback */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                
                <div className="retro-card" style={{ padding: '24px', background: 'var(--bg-card, #ffffff)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                    <div style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '6px',
                      background: '#2563eb',
                      border: '1.5px solid var(--border-color, #121212)',
                      color: '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <TrendingUp size={18} />
                    </div>
                    <span className="font-bebas" style={{ fontSize: '1.25rem', letterSpacing: '0.04em', color: 'var(--text-main, #121212)' }}>
                      AUTONOMOUS AI PIPELINE
                    </span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    
                    <div style={{ display: 'flex', gap: '12px' }}>
                      <div style={{
                        width: '26px',
                        height: '26px',
                        borderRadius: '6px',
                        background: '#3b82f6',
                        border: '1.5px solid var(--border-color, #121212)',
                        color: '#ffffff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.8rem',
                        fontWeight: 800,
                        flexShrink: 0
                      }}>
                        1
                      </div>
                      <div>
                        <div style={{ fontSize: '0.86rem', fontWeight: 800, color: 'var(--text-main, #121212)' }}>Real-Time Ingestion</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary, #475569)', lineHeight: 1.4 }}>
                          Directly written to MongoDB Atlas and broadcasted to active PM dashboards.
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '12px' }}>
                      <div style={{
                        width: '26px',
                        height: '26px',
                        borderRadius: '6px',
                        background: '#10b981',
                        border: '1.5px solid var(--border-color, #121212)',
                        color: '#ffffff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.8rem',
                        fontWeight: 800,
                        flexShrink: 0
                      }}>
                        2
                      </div>
                      <div>
                        <div style={{ fontSize: '0.86rem', fontWeight: 800, color: 'var(--text-main, #121212)' }}>Sentiment Classification</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary, #475569)', lineHeight: 1.4 }}>
                          GroqCloud LLaMA-3 classifies sentiment polarity and tags urgency coefficients.
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '12px' }}>
                      <div style={{
                        width: '26px',
                        height: '26px',
                        borderRadius: '6px',
                        background: '#f59e0b',
                        border: '1.5px solid var(--border-color, #121212)',
                        color: '#ffffff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.8rem',
                        fontWeight: 800,
                        flexShrink: 0
                      }}>
                        3
                      </div>
                      <div>
                        <div style={{ fontSize: '0.86rem', fontWeight: 800, color: 'var(--text-main, #121212)' }}>RICE Prioritization</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary, #475569)', lineHeight: 1.4 }}>
                          Scored mathematically using Reach × Impact × Confidence / Effort.
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '12px' }}>
                      <div style={{
                        width: '26px',
                        height: '26px',
                        borderRadius: '6px',
                        background: '#a855f7',
                        border: '1.5px solid var(--border-color, #121212)',
                        color: '#ffffff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.8rem',
                        fontWeight: 800,
                        flexShrink: 0
                      }}>
                        4
                      </div>
                      <div>
                        <div style={{ fontSize: '0.86rem', fontWeight: 800, color: 'var(--text-main, #121212)' }}>PRD Studio & Release</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary, #475569)', lineHeight: 1.4 }}>
                          Engineers convert top clusters into Gherkin BDD agile stories for sprint delivery.
                        </div>
                      </div>
                    </div>

                  </div>
                </div>

                {/* Live Workspace Activity Card */}
                <div className="retro-card" style={{ padding: '22px', background: 'var(--bg-card, #ffffff)' }}>
                  <span className="font-bebas" style={{ fontSize: '1.15rem', letterSpacing: '0.04em', color: 'var(--text-secondary, #64748b)' }}>
                    WORKSPACE ACTIVITY BENCHMARK
                  </span>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '12px' }}>
                    <div style={{
                      padding: '12px',
                      borderRadius: '6px',
                      border: '1.5px solid var(--border-color, #121212)',
                      background: 'var(--bg-surface, #f8fafc)'
                    }}>
                      <div className="font-bebas" style={{ fontSize: '1.8rem', color: '#10b981', lineHeight: 1 }}>
                        {allFeedbacks.length}
                      </div>
                      <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--text-secondary, #64748b)' }}>
                        Total Tickets Ingested
                      </div>
                    </div>

                    <div style={{
                      padding: '12px',
                      borderRadius: '6px',
                      border: '1.5px solid var(--border-color, #121212)',
                      background: 'var(--bg-surface, #f8fafc)'
                    }}>
                      <div className="font-bebas" style={{ fontSize: '1.8rem', color: '#3b82f6', lineHeight: 1 }}>
                        {userTickets.length}
                      </div>
                      <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--text-secondary, #64748b)' }}>
                        My Active Submissions
                      </div>
                    </div>
                  </div>
                </div>

              </div>

            </div>

          </div>
        )}

        {/* ════════ TAB 2: MY TICKETS & LIFECYCLE ════════ */}
        {activeTab === 'my-tickets' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <span className="retro-sticker-yellow" style={{ transform: 'rotate(-1deg)' }}>
                  TICKET LIFECYCLE TRACKER
                </span>
                <h2 className="font-bebas" style={{ fontSize: '2.4rem', letterSpacing: '0.04em', margin: '4px 0 0', color: 'var(--text-main, #121212)' }}>
                  MY SUBMITTED TICKETS & COPILOT STATUS
                </h2>
                <p style={{ margin: '4px 0 0', fontSize: '0.9rem', color: 'var(--text-secondary, #475569)' }}>
                  Monitor how your submissions move from initial ingestion through sentiment analysis, RICE scoring, and PRD release.
                </p>
              </div>

              <button
                type="button"
                onClick={() => { setActiveTab('submit'); setSubmitSuccess(false); }}
                className="retro-btn-brutalist"
                style={{ padding: '8px 18px', fontSize: '1.05rem', backgroundColor: '#B8F065', color: '#090d16', fontWeight: 800 }}
              >
                + SUBMIT NEW TICKET
              </button>
            </div>

            {userTickets.length === 0 ? (
              <div className="retro-card" style={{ padding: '48px', textAlign: 'center', background: 'var(--bg-card, #ffffff)' }}>
                <MessageSquare size={44} color="#94a3b8" style={{ margin: '0 auto 12px' }} />
                <h3 className="font-bebas" style={{ fontSize: '1.8rem', color: 'var(--text-main, #121212)', margin: '0 0 6px' }}>
                  NO TICKETS SUBMITTED YET
                </h3>
                <p style={{ margin: '0 0 20px', fontSize: '0.9rem', color: 'var(--text-secondary, #475569)' }}>
                  You haven't submitted any feedback in this workstation session.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('submit')}
                  className="retro-btn-brutalist"
                  style={{ padding: '10px 22px', fontSize: '1.1rem', backgroundColor: '#B8F065', color: '#090d16', fontWeight: 800 }}
                >
                  SUBMIT YOUR FIRST IDEA &gt;
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {userTickets.map(ticket => (
                  <div key={ticket.id} className="retro-card" style={{ padding: '24px', background: 'var(--bg-card, #ffffff)' }}>
                    
                    {/* Header Row */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontSize: '0.9rem', fontFamily: 'monospace', fontWeight: 800, color: '#f97316' }}>
                          {ticket.id}
                        </span>
                        <span style={{
                          fontSize: '0.74rem',
                          fontWeight: 800,
                          padding: '3px 8px',
                          borderRadius: '4px',
                          border: '1.5px solid var(--border-color, #121212)',
                          background: 'var(--bg-surface, #f8fafc)',
                          color: 'var(--text-main, #121212)'
                        }}>
                          {ticket.category}
                        </span>
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted, #94a3b8)', fontFamily: 'monospace' }}>
                          {ticket.date}
                        </span>
                      </div>

                      <span style={{
                        fontSize: '0.76rem',
                        fontWeight: 800,
                        padding: '3px 10px',
                        borderRadius: '4px',
                        border: '1.5px solid var(--border-color, #121212)',
                        background: 'rgba(16, 185, 129, 0.15)',
                        color: '#10b981'
                      }}>
                        {ticket.status.toUpperCase()}
                      </span>
                    </div>

                    {/* Statement Quote */}
                    <p style={{
                      margin: '0 0 18px',
                      fontSize: '0.94rem',
                      fontWeight: 600,
                      color: 'var(--text-main, #121212)',
                      padding: '12px 14px',
                      borderRadius: '6px',
                      border: '1.5px solid var(--border-color, #121212)',
                      background: 'var(--bg-surface, #f8fafc)',
                      boxShadow: '2px 2px 0px var(--border-color, #121212)',
                      lineHeight: 1.45
                    }}>
                      "{ticket.feedbackText}"
                    </p>

                    {/* 4-Stage Lifecycle Stepper */}
                    <div style={{
                      background: 'var(--bg-surface, #f8fafc)',
                      borderRadius: '8px',
                      padding: '14px 18px',
                      border: '1.5px solid var(--border-color, #121212)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '8px'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#10b981', fontSize: '0.8rem', fontWeight: 800 }}>
                        <CheckCircle2 size={16} />
                        <span>1. Ingested</span>
                      </div>
                      <ArrowRight size={14} color="var(--text-muted, #94a3b8)" />
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#10b981', fontSize: '0.8rem', fontWeight: 800 }}>
                        <CheckCircle2 size={16} />
                        <span>2. Sentiment Analyzed</span>
                      </div>
                      <ArrowRight size={14} color="var(--text-muted, #94a3b8)" />
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#3b82f6', fontSize: '0.8rem', fontWeight: 800 }}>
                        <Clock size={16} />
                        <span>3. RICE Backlog</span>
                      </div>
                      <ArrowRight size={14} color="var(--text-muted, #94a3b8)" />
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted, #94a3b8)', fontSize: '0.8rem', fontWeight: 600 }}>
                        <span>4. PRD Release</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ════════ TAB 3: FAQS & ABOUT COPILOT ════════ */}
        {activeTab === 'faq' && (
          <div className="retro-card" style={{ padding: '36px', background: 'var(--bg-card, #ffffff)' }}>
            <span className="retro-sticker-orange" style={{ transform: 'rotate(-1deg)' }}>
              KNOWLEDGE BASE
            </span>
            <h2 className="font-bebas" style={{ fontSize: '2.4rem', letterSpacing: '0.04em', margin: '4px 0 6px', color: 'var(--text-main, #121212)' }}>
              HOW AI PRODUCT MANAGER COPILOT PRIORITIZES
            </h2>
            <p style={{ margin: '0 0 28px', fontSize: '0.92rem', color: 'var(--text-secondary, #475569)' }}>
              A comprehensive guide to understanding how customer voice is synthesized into agile PRDs, user stories, and roadmap delivery.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              
              <div style={{
                padding: '18px 20px',
                borderRadius: '8px',
                border: '2px solid var(--border-color, #121212)',
                background: 'var(--bg-surface, #f8fafc)',
                boxShadow: '3px 3px 0px var(--border-color, #121212)'
              }}>
                <h3 className="font-bebas" style={{ fontSize: '1.25rem', letterSpacing: '0.03em', color: '#2563eb', margin: '0 0 6px' }}>
                  What happens immediately after I submit feedback?
                </h3>
                <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary, #475569)', lineHeight: 1.55 }}>
                  Your submission is processed by FastAPI and stored persistently in MongoDB Atlas. Our multi-agent LLM pipeline classifies sentiment (positive, neutral, negative), extracts key urgency parameters, and assigns product categories in sub-second background execution.
                </p>
              </div>

              <div style={{
                padding: '18px 20px',
                borderRadius: '8px',
                border: '2px solid var(--border-color, #121212)',
                background: 'var(--bg-surface, #f8fafc)',
                boxShadow: '3px 3px 0px var(--border-color, #121212)'
              }}>
                <h3 className="font-bebas" style={{ fontSize: '1.25rem', letterSpacing: '0.03em', color: '#059669', margin: '0 0 6px' }}>
                  How does the RICE score decide sprint priorities?
                </h3>
                <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary, #475569)', lineHeight: 1.55 }}>
                  The RICE formula evaluates <code>(Reach × Impact × Confidence) / Effort</code>. Enterprise account requests receive higher reach multipliers, recurring customer pain points get priority impact weighting, and features with lower engineering effort achieve top sprint rankings.
                </p>
              </div>

              <div style={{
                padding: '18px 20px',
                borderRadius: '8px',
                border: '2px solid var(--border-color, #121212)',
                background: 'var(--bg-surface, #f8fafc)',
                boxShadow: '3px 3px 0px var(--border-color, #121212)'
              }}>
                <h3 className="font-bebas" style={{ fontSize: '1.25rem', letterSpacing: '0.03em', color: '#d97706', margin: '0 0 6px' }}>
                  How do I switch between Customer Portal and Admin Studio?
                </h3>
                <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary, #475569)', lineHeight: 1.55 }}>
                  Click the <strong>"ADMIN STUDIO"</strong> coral button in the top right header. You can freely toggle between both views to see how customer feedback is clustered into PRDs and roadmap horizons by the Product Management team.
                </p>
              </div>

            </div>
          </div>
        )}

      </main>

    </div>
  );
};
