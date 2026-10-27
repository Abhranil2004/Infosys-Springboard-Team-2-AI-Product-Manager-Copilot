import React, { useState } from 'react';
import { 
  Sparkles, 
  MessageSquarePlus, 
  ThumbsUp, 
  ListOrdered, 
  Star, 
  Send, 
  CheckCircle2, 
  Clock, 
  LogOut, 
  ShieldCheck, 
  Search, 
  ArrowRight, 
  TrendingUp, 
  MessageSquare, 
  HelpCircle 
} from 'lucide-react';
import { AuthUser } from '../types';


interface FeatureProposal {
  id: string;
  title: string;
  description: string;
  category: string;
  votes: number;
  hasVoted: boolean;
  status: 'Under Review' | 'Planned' | 'In Development' | 'Shipped';
  author: string;
  date: string;
}

const INITIAL_PROPOSALS: FeatureProposal[] = [
  {
    id: 'PROP-101',
    title: 'One-Click Slack & Jira Bi-directional Sync',
    description: 'Allow support tickets from Slack channels and Jira issues to automatically sync with feedback backlog in real time.',
    category: 'Integration',
    votes: 42,
    hasVoted: false,
    status: 'In Development',
    author: 'Sarah K. (Enterprise)',
    date: 'Oct 14, 2026'
  },
  {
    id: 'PROP-102',
    title: 'Export Prioritized Roadmap to PDF & Presentation Slides',
    description: 'Generate executive summary slides and high-res roadmap PDF exports directly for quarterly business reviews.',
    category: 'Feature Request',
    votes: 38,
    hasVoted: false,
    status: 'Planned',
    author: 'David R. (Pro)',
    date: 'Oct 18, 2026'
  },
  {
    id: 'PROP-103',
    title: 'Custom Sentiment Lexicon & Industry-Specific Keyword Filter',
    description: 'Allow enterprise teams to define proprietary terminology so AI classification accurately scores domain jargon.',
    category: 'AI Features',
    votes: 29,
    hasVoted: false,
    status: 'Under Review',
    author: 'Elena T. (Enterprise)',
    date: 'Oct 21, 2026'
  },
  {
    id: 'PROP-104',
    title: 'Sub-second CSV Import Preview for 50k+ Rows',
    description: 'Optimize WebAssembly worker chunking during CSV upload to eliminate browser stutter on heavy datasets.',
    category: 'Performance',
    votes: 56,
    hasVoted: true,
    status: 'Shipped',
    author: 'Michael B. (Starter)',
    date: 'Sep 29, 2026'
  }
];

interface UserPortalPageProps {
  currentUser: AuthUser;
  onLogout: () => void;
  onSwitchToAdmin: () => void;
  onSubmitFeedback: (record: any) => void;
  allFeedbacks: any[];
}

export const UserPortalPage: React.FC<UserPortalPageProps> = ({
  currentUser,
  onLogout,
  onSwitchToAdmin,
  onSubmitFeedback,
  allFeedbacks
}) => {
  const [activeTab, setActiveTab] = useState<'submit' | 'board' | 'my-tickets' | 'faq'>('submit');

  // Submit Feedback Form State
  const [feedbackTitle, setFeedbackTitle] = useState('');
  const [feedbackCategory, setFeedbackCategory] = useState('Feature Request');
  const [feedbackText, setFeedbackText] = useState('');
  const [rating, setRating] = useState<number>(5);
  const [customerTier, setCustomerTier] = useState<string>(currentUser.tier || 'Enterprise');
  const [productModule, setProductModule] = useState('Web Application');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Community Feature Board State
  const [proposals, setProposals] = useState<FeatureProposal[]>(INITIAL_PROPOSALS);
  const [boardSearch, setBoardSearch] = useState('');
  const [boardCategoryFilter, setBoardCategoryFilter] = useState('All');

  // Upvote Handler
  const handleVote = (id: string) => {
    setProposals(prev => prev.map(p => {
      if (p.id === id) {
        return {
          ...p,
          votes: p.hasVoted ? p.votes - 1 : p.votes + 1,
          hasVoted: !p.hasVoted
        };
      }
      return p;
    }));
  };

  // Submit Form Handler
  const handleSubmitFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackText.trim()) return;

    setIsSubmitting(true);

    const newId = `FB-${Math.floor(2000 + Math.random() * 8000)}`;
    const fullText = feedbackTitle.trim() ? `${feedbackTitle}: ${feedbackText}` : feedbackText;

    // Send into global state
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

      // Also create a proposal entry
      if (feedbackCategory === 'Feature Request' || feedbackCategory === 'AI Features') {
        setProposals(prev => [
          {
            id: `PROP-${Math.floor(200 + Math.random() * 800)}`,
            title: feedbackTitle || 'New Customer Proposal',
            description: feedbackText,
            category: feedbackCategory,
            votes: 1,
            hasVoted: true,
            status: 'Under Review',
            author: `${currentUser.name} (${customerTier})`,
            date: 'Just now'
          },
          ...prev
        ]);
      }

      setIsSubmitting(false);
      setSubmitSuccess(true);
      setFeedbackTitle('');
      setFeedbackText('');
    }, 400);
  };

  // Filter proposals
  const filteredProposals = proposals.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(boardSearch.toLowerCase()) ||
                          p.description.toLowerCase().includes(boardSearch.toLowerCase());
    const matchesCat = boardCategoryFilter === 'All' || p.category === boardCategoryFilter;
    return matchesSearch && matchesCat;
  });

  // User's submitted feedback
  const userTickets = allFeedbacks.filter(f => f.source === 'User Portal' || f.source === 'Manual');

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-app, #f8fafc)', color: 'var(--text-main, #0f172a)', display: 'flex', flexDirection: 'column' }}>
      
      {/* ── Top Customer Navigation Bar ── */}
      <header style={{
        background: 'var(--bg-card, #ffffff)',
        borderBottom: '1px solid var(--border-medium, #e2e8f0)',
        padding: '0 32px',
        height: '68px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 40,
        boxShadow: '0 1px 3px rgba(0,0,0,0.03)'
      }}>
        {/* Brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{
            width: '38px',
            height: '38px',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#ffffff',
            boxShadow: '0 4px 12px rgba(5, 150, 105, 0.35)'
          }}>
            <Sparkles size={20} />
          </div>
          <div>
            <div style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-main, #0f172a)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>Customer Voice & Feedback Portal</span>
              <span style={{ fontSize: '0.68rem', background: '#ecfdf5', color: '#047857', padding: '2px 8px', borderRadius: '9999px', fontWeight: 700, border: '1px solid #a7f3d0' }}>
                End-User Workspace
              </span>
            </div>
            <div style={{ fontSize: '0.74rem', color: 'var(--text-muted, #64748b)' }}>
              Connected to AI Product Manager Copilot (Team 2)
            </div>
          </div>
        </div>

        {/* Right Action Items */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          
          {/* Quick Switch to Admin Copilot */}
          <button
            type="button"
            onClick={onSwitchToAdmin}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 14px',
              borderRadius: '8px',
              background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
              color: '#ffffff',
              border: '1px solid rgba(255,255,255,0.15)',
              fontSize: '0.82rem',
              fontWeight: 600,
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
              transition: 'all 150ms ease'
            }}
            title="Switch to Product Manager Admin Copilot"
          >
            <ShieldCheck size={16} color="#60a5fa" />
            <span>Switch to PM Admin Panel</span>
          </button>

          <div style={{ width: '1px', height: '28px', background: 'var(--border-medium, #e2e8f0)' }} />

          {/* User Info */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              background: currentUser.avatarColor,
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.84rem',
              fontWeight: 700
            }}>
              {currentUser.avatarInitials}
            </div>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-main, #0f172a)' }}>
                {currentUser.name}
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted, #64748b)' }}>
                {currentUser.company || 'Enterprise Tier'} · Customer
              </div>
            </div>
          </div>

          {/* Logout Button */}
          <button
            type="button"
            onClick={onLogout}
            style={{
              background: 'transparent',
              border: '1px solid var(--border-medium, #cbd5e1)',
              borderRadius: '8px',
              padding: '7px 12px',
              color: '#dc2626',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '0.8rem',
              fontWeight: 500
            }}
            title="Sign out of customer portal"
          >
            <LogOut size={15} />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      {/* ── Sub Navigation Tabs ── */}
      <div style={{
        background: 'var(--bg-card, #ffffff)',
        borderBottom: '1px solid var(--border-medium, #e2e8f0)',
        padding: '0 32px',
        display: 'flex',
        gap: '24px'
      }}>
        <button
          onClick={() => { setActiveTab('submit'); setSubmitSuccess(false); }}
          style={{
            padding: '14px 4px',
            border: 'none',
            borderBottom: activeTab === 'submit' ? '2.5px solid #059669' : '2.5px solid transparent',
            background: 'transparent',
            color: activeTab === 'submit' ? '#059669' : 'var(--text-secondary, #64748b)',
            fontWeight: activeTab === 'submit' ? 700 : 500,
            fontSize: '0.88rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <MessageSquarePlus size={17} />
          <span>Submit Feedback & Ideas</span>
        </button>

        <button
          onClick={() => setActiveTab('board')}
          style={{
            padding: '14px 4px',
            border: 'none',
            borderBottom: activeTab === 'board' ? '2.5px solid #059669' : '2.5px solid transparent',
            background: 'transparent',
            color: activeTab === 'board' ? '#059669' : 'var(--text-secondary, #64748b)',
            fontWeight: activeTab === 'board' ? 700 : 500,
            fontSize: '0.88rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <ThumbsUp size={17} />
          <span>Feature Request Board ({proposals.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('my-tickets')}
          style={{
            padding: '14px 4px',
            border: 'none',
            borderBottom: activeTab === 'my-tickets' ? '2.5px solid #059669' : '2.5px solid transparent',
            background: 'transparent',
            color: activeTab === 'my-tickets' ? '#059669' : 'var(--text-secondary, #64748b)',
            fontWeight: activeTab === 'my-tickets' ? 700 : 500,
            fontSize: '0.88rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <ListOrdered size={17} />
          <span>My Tickets & Status ({userTickets.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('faq')}
          style={{
            padding: '14px 4px',
            border: 'none',
            borderBottom: activeTab === 'faq' ? '2.5px solid #059669' : '2.5px solid transparent',
            background: 'transparent',
            color: activeTab === 'faq' ? '#059669' : 'var(--text-secondary, #64748b)',
            fontWeight: activeTab === 'faq' ? 700 : 500,
            fontSize: '0.88rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <HelpCircle size={17} />
          <span>How Copilot Prioritizes</span>
        </button>
      </div>

      {/* ── Main Tab Content ── */}
      <main style={{ flex: 1, padding: '32px', maxWidth: '1200px', width: '100%', margin: '0 auto' }}>
        
        {/* TAB 1: SUBMIT FEEDBACK OR FEATURE */}
        {activeTab === 'submit' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '28px', alignItems: 'flex-start' }}>
            
            {/* Submission Form Card */}
            <div className="ref-card" style={{ padding: '28px' }}>
              <div style={{ marginBottom: '20px' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, margin: '0 0 6px', color: 'var(--text-main, #0f172a)' }}>
                  Share Your Thoughts or Feature Request
                </h2>
                <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-muted, #64748b)' }}>
                  Your submission directly feeds into Team 2's LangChain AI pipeline to synthesize features and build our roadmap.
                </p>
              </div>

              {submitSuccess ? (
                <div style={{
                  background: '#ecfdf5',
                  border: '1px solid #a7f3d0',
                  borderRadius: '12px',
                  padding: '28px',
                  textAlign: 'center',
                  animation: 'fadeIn 200ms ease'
                }}>
                  <div style={{
                    width: '56px',
                    height: '56px',
                    borderRadius: '50%',
                    background: '#10b981',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 16px',
                    boxShadow: '0 6px 18px rgba(16, 185, 129, 0.35)'
                  }}>
                    <CheckCircle2 size={32} />
                  </div>
                  <h3 style={{ margin: '0 0 8px', fontSize: '1.15rem', color: '#065f46', fontWeight: 700 }}>
                    Feedback Successfully Received!
                  </h3>
                  <p style={{ margin: '0 0 20px', fontSize: '0.84rem', color: '#047857', lineHeight: 1.5, maxWidth: '440px', marginInline: 'auto' }}>
                    Your ticket has been sent to the Product Manager Copilot. The AI engine will categorize sentiment, calculate RICE impact, and cluster it into active roadmap items.
                  </p>
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
                    <button
                      type="button"
                      onClick={() => setSubmitSuccess(false)}
                      className="btn-primary-blue"
                      style={{ background: '#059669', borderColor: '#047857' }}
                    >
                      Submit Another Feedback
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('board')}
                      className="btn-secondary-white"
                    >
                      View Community Board
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmitFeedback} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                  
                  {/* Title */}
                  <div>
                    <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-main, #0f172a)', marginBottom: '6px' }}>
                      Topic / Feature Summary
                    </label>
                    <input
                      type="text"
                      value={feedbackTitle}
                      onChange={e => setFeedbackTitle(e.target.value)}
                      placeholder="e.g. Export roadmap to CSV or Support Dark Mode for tables"
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        fontSize: '0.86rem',
                        borderRadius: '8px',
                        border: '1px solid var(--border-medium, #cbd5e1)',
                        background: 'var(--bg-input, #ffffff)',
                        color: 'var(--text-main, #0f172a)',
                        outline: 'none'
                      }}
                    />
                  </div>

                  {/* Category & Tier Grid */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-main, #0f172a)', marginBottom: '6px' }}>
                        Category
                      </label>
                      <select
                        value={feedbackCategory}
                        onChange={e => setFeedbackCategory(e.target.value)}
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          fontSize: '0.84rem',
                          borderRadius: '8px',
                          border: '1px solid var(--border-medium, #cbd5e1)',
                          background: 'var(--bg-input, #ffffff)',
                          color: 'var(--text-main, #0f172a)',
                          outline: 'none'
                        }}
                      >
                        <option value="Feature Request">💡 Feature Request</option>
                        <option value="Bug / Blocker">🐛 Bug / Blocker</option>
                        <option value="User Experience">✨ User Experience</option>
                        <option value="Performance">⚡ Performance & Speed</option>
                        <option value="Integration">🔌 Integration & APIs</option>
                        <option value="AI Features">🤖 AI & Automation</option>
                        <option value="Billing">💳 Billing & Plans</option>
                      </select>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-main, #0f172a)', marginBottom: '6px' }}>
                        Customer Tier
                      </label>
                      <select
                        value={customerTier}
                        onChange={e => setCustomerTier(e.target.value)}
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          fontSize: '0.84rem',
                          borderRadius: '8px',
                          border: '1px solid var(--border-medium, #cbd5e1)',
                          background: 'var(--bg-input, #ffffff)',
                          color: 'var(--text-main, #0f172a)',
                          outline: 'none'
                        }}
                      >
                        <option value="Enterprise">Enterprise (High Impact)</option>
                        <option value="Pro">Pro Tier</option>
                        <option value="Starter">Starter Tier</option>
                        <option value="Free">Free Community</option>
                      </select>
                    </div>
                  </div>

                  {/* Product Area & Star Rating */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-main, #0f172a)', marginBottom: '6px' }}>
                        Product Area
                      </label>
                      <select
                        value={productModule}
                        onChange={e => setProductModule(e.target.value)}
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          fontSize: '0.84rem',
                          borderRadius: '8px',
                          border: '1px solid var(--border-medium, #cbd5e1)',
                          background: 'var(--bg-input, #ffffff)',
                          color: 'var(--text-main, #0f172a)',
                          outline: 'none'
                        }}
                      >
                        <option value="Web Application">Web Application</option>
                        <option value="CSV Ingestion Engine">CSV Ingestion Engine</option>
                        <option value="PRD Generator">PRD Generator</option>
                        <option value="Roadmap Kanban">Roadmap Kanban</option>
                        <option value="Analytics Dashboard">Analytics Dashboard</option>
                      </select>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-main, #0f172a)', marginBottom: '6px' }}>
                        Experience Rating
                      </label>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center', height: '42px' }}>
                        {[1, 2, 3, 4, 5].map(star => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setRating(star)}
                            style={{
                              background: 'transparent',
                              border: 'none',
                              cursor: 'pointer',
                              padding: '2px',
                              color: star <= rating ? '#f59e0b' : '#cbd5e1'
                            }}
                          >
                            <Star size={22} fill={star <= rating ? '#f59e0b' : 'none'} />
                          </button>
                        ))}
                        <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary, #64748b)', marginLeft: '6px' }}>
                          {rating} / 5
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Detailed Feedback Text */}
                  <div>
                    <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-main, #0f172a)', marginBottom: '6px' }}>
                      Detailed Feedback or Request Description
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={feedbackText}
                      onChange={e => setFeedbackText(e.target.value)}
                      placeholder="Please describe the challenge you encountered, how it impacts your workflow, or what functionality you would love to see..."
                      style={{
                        width: '100%',
                        padding: '12px 14px',
                        fontSize: '0.86rem',
                        borderRadius: '8px',
                        border: '1px solid var(--border-medium, #cbd5e1)',
                        background: 'var(--bg-input, #ffffff)',
                        color: 'var(--text-main, #0f172a)',
                        outline: 'none',
                        resize: 'vertical'
                      }}
                    />
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isSubmitting || !feedbackText.trim()}
                    style={{
                      padding: '12px 24px',
                      borderRadius: '8px',
                      background: '#059669',
                      border: 'none',
                      color: '#ffffff',
                      fontSize: '0.9rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      boxShadow: '0 4px 12px rgba(5, 150, 105, 0.35)',
                      transition: 'background 150ms ease'
                    }}
                  >
                    <Send size={16} />
                    <span>{isSubmitting ? 'Submitting to Copilot...' : 'Submit to Product Management Team'}</span>
                  </button>
                </form>
              )}
            </div>

            {/* Right Information Panel */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              
              {/* How your feedback is processed card */}
              <div className="ref-card" style={{ padding: '22px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(5, 150, 105, 0.15)', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <TrendingUp size={18} />
                  </div>
                  <h4 style={{ margin: 0, fontSize: '0.96rem', fontWeight: 700, color: 'var(--text-main, #0f172a)' }}>
                    How AI Copilot Uses Your Feedback
                  </h4>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div style={{ display: 'flex', gap: '12px' }}>
                    <div style={{ width: '22px', height: '22px', borderRadius: '50%', background: '#ecfdf5', color: '#047857', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.74rem', fontWeight: 700, flexShrink: 0 }}>
                      1
                    </div>
                    <div>
                      <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-main, #0f172a)' }}>Real-Time Ingestion</div>
                      <div style={{ fontSize: '0.74rem', color: 'var(--text-muted, #64748b)' }}>Your submission immediately syncs with the PM team's MongoDB database.</div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '12px' }}>
                    <div style={{ width: '22px', height: '22px', borderRadius: '50%', background: '#ecfdf5', color: '#047857', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.74rem', fontWeight: 700, flexShrink: 0 }}>
                      2
                    </div>
                    <div>
                      <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-main, #0f172a)' }}>Semantic Clustering</div>
                      <div style={{ fontSize: '0.74rem', color: 'var(--text-muted, #64748b)' }}>LangChain LLMs group your input with related customer requests into common themes.</div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '12px' }}>
                    <div style={{ width: '22px', height: '22px', borderRadius: '50%', background: '#ecfdf5', color: '#047857', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.74rem', fontWeight: 700, flexShrink: 0 }}>
                      3
                    </div>
                    <div>
                      <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-main, #0f172a)' }}>RICE Prioritization</div>
                      <div style={{ fontSize: '0.74rem', color: 'var(--text-muted, #64748b)' }}>Impact is calculated based on customer tier, frequency, and estimated engineering effort.</div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '12px' }}>
                    <div style={{ width: '22px', height: '22px', borderRadius: '50%', background: '#ecfdf5', color: '#047857', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.74rem', fontWeight: 700, flexShrink: 0 }}>
                      4
                    </div>
                    <div>
                      <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-main, #0f172a)' }}>PRD Studio & Release</div>
                      <div style={{ fontSize: '0.74rem', color: 'var(--text-muted, #64748b)' }}>Product Managers convert the highest-ranking themes into full PRDs and roadmaps.</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Live Workspace Stats */}
              <div className="ref-card" style={{ padding: '20px', background: 'var(--bg-surface, #f8fafc)' }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted, #64748b)', textTransform: 'uppercase', marginBottom: '12px' }}>
                  Workspace Activity
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div style={{ background: 'var(--bg-card, #ffffff)', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-medium, #e2e8f0)' }}>
                    <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#059669' }}>{allFeedbacks.length}</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted, #64748b)' }}>Total Feedback Items</div>
                  </div>
                  <div style={{ background: 'var(--bg-card, #ffffff)', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-medium, #e2e8f0)' }}>
                    <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#2563eb' }}>{proposals.length}</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted, #64748b)' }}>Community Proposals</div>
                  </div>
                </div>
              </div>

            </div>

          </div>
        )}

        {/* TAB 2: PUBLIC FEATURE REQUEST & UPVOTE BOARD */}
        {activeTab === 'board' && (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
              <div>
                <h2 style={{ fontSize: '1.35rem', fontWeight: 800, margin: '0 0 4px', color: 'var(--text-main, #0f172a)' }}>
                  Customer Feature Request Board
                </h2>
                <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-muted, #64748b)' }}>
                  Vote for the capabilities you want Team 2 to build next. Highest upvoted ideas receive priority RICE scoring.
                </p>
              </div>

              {/* Filters & Search */}
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <div className="clean-search-box" style={{ width: '260px' }}>
                  <Search size={15} color="#64748b" />
                  <input
                    type="text"
                    placeholder="Search feature ideas..."
                    value={boardSearch}
                    onChange={e => setBoardSearch(e.target.value)}
                  />
                </div>

                <select
                  value={boardCategoryFilter}
                  onChange={e => setBoardCategoryFilter(e.target.value)}
                  style={{
                    padding: '8px 12px',
                    fontSize: '0.82rem',
                    borderRadius: '8px',
                    border: '1px solid var(--border-medium, #cbd5e1)',
                    background: 'var(--bg-input, #ffffff)',
                    color: 'var(--text-main, #0f172a)'
                  }}
                >
                  <option value="All">All Categories</option>
                  <option value="Integration">Integration</option>
                  <option value="Feature Request">Feature Request</option>
                  <option value="AI Features">AI Features</option>
                  <option value="Performance">Performance</option>
                </select>
              </div>
            </div>

            {/* Proposals List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {filteredProposals.map(proposal => (
                <div
                  key={proposal.id}
                  className="ref-card"
                  style={{
                    padding: '20px 24px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '20px',
                    transition: 'transform 150ms ease, box-shadow 150ms ease'
                  }}
                >
                  {/* Upvote Button */}
                  <button
                    type="button"
                    onClick={() => handleVote(proposal.id)}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: '56px',
                      height: '62px',
                      borderRadius: '10px',
                      border: proposal.hasVoted ? '2px solid #059669' : '1px solid var(--border-medium, #cbd5e1)',
                      background: proposal.hasVoted ? '#ecfdf5' : 'var(--bg-surface, #f8fafc)',
                      color: proposal.hasVoted ? '#047857' : 'var(--text-secondary, #475569)',
                      cursor: 'pointer',
                      transition: 'all 150ms ease',
                      flexShrink: 0
                    }}
                    title={proposal.hasVoted ? 'Remove your vote' : 'Upvote this feature'}
                  >
                    <ThumbsUp size={18} fill={proposal.hasVoted ? '#059669' : 'none'} />
                    <span style={{ fontSize: '0.86rem', fontWeight: 800, marginTop: '4px' }}>
                      {proposal.votes}
                    </span>
                  </button>

                  {/* Proposal Details */}
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                      <span style={{
                        fontSize: '0.72rem',
                        padding: '2px 8px',
                        borderRadius: '9999px',
                        fontWeight: 600,
                        background: proposal.status === 'Shipped' ? '#dcfce7' : proposal.status === 'In Development' ? '#e0f2fe' : '#fef3c7',
                        color: proposal.status === 'Shipped' ? '#15803d' : proposal.status === 'In Development' ? '#0369a1' : '#b45309',
                        border: `1px solid ${proposal.status === 'Shipped' ? '#bbf7d0' : proposal.status === 'In Development' ? '#bae6fd' : '#fde68a'}`
                      }}>
                        {proposal.status}
                      </span>
                      <span style={{ fontSize: '0.74rem', color: 'var(--text-muted, #64748b)' }}>
                        {proposal.category}
                      </span>
                      <span style={{ fontSize: '0.74rem', color: 'var(--text-muted, #64748b)' }}>·</span>
                      <span style={{ fontSize: '0.74rem', color: 'var(--text-muted, #64748b)' }}>
                        Submitted by {proposal.author} on {proposal.date}
                      </span>
                    </div>

                    <h3 style={{ margin: '0 0 6px', fontSize: '1.02rem', fontWeight: 700, color: 'var(--text-main, #0f172a)' }}>
                      {proposal.title}
                    </h3>
                    <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary, #475569)', lineHeight: 1.45 }}>
                      {proposal.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: MY SUBMITTED FEEDBACK & STATUS */}
        {activeTab === 'my-tickets' && (
          <div>
            <div style={{ marginBottom: '24px' }}>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 800, margin: '0 0 4px', color: 'var(--text-main, #0f172a)' }}>
                My Submitted Feedback & Live Lifecycle
              </h2>
              <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-muted, #64748b)' }}>
                Track how your issues, tickets, and ideas progress through Team 2's AI Product Management Copilot pipeline.
              </p>
            </div>

            {userTickets.length === 0 ? (
              <div className="ref-card" style={{ padding: '48px', textAlign: 'center' }}>
                <MessageSquare size={40} color="#94a3b8" style={{ margin: '0 auto 12px' }} />
                <h4 style={{ margin: '0 0 6px', fontSize: '1.05rem', color: 'var(--text-main, #0f172a)' }}>
                  No Tickets Submitted Yet
                </h4>
                <p style={{ margin: '0 0 20px', fontSize: '0.82rem', color: 'var(--text-muted, #64748b)' }}>
                  You haven't submitted any feedback in this workstation session.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('submit')}
                  className="btn-primary-blue"
                  style={{ background: '#059669', borderColor: '#047857' }}
                >
                  Submit Your First Feedback
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {userTickets.map(ticket => (
                  <div key={ticket.id} className="ref-card" style={{ padding: '22px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontSize: '0.82rem', fontFamily: 'monospace', fontWeight: 700, color: '#059669' }}>
                          {ticket.id}
                        </span>
                        <span className="badge-pill badge-source-general">
                          {ticket.category}
                        </span>
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted, #64748b)' }}>
                          {ticket.date}
                        </span>
                      </div>
                      <span className="badge-pill badge-status-completed">
                        {ticket.status}
                      </span>
                    </div>

                    <p style={{ margin: '0 0 16px', fontSize: '0.9rem', color: 'var(--text-main, #0f172a)', fontWeight: 500 }}>
                      "{ticket.feedbackText}"
                    </p>

                    {/* Progress Stepper */}
                    <div style={{
                      background: 'var(--bg-surface, #f8fafc)',
                      borderRadius: '8px',
                      padding: '12px 16px',
                      border: '1px solid var(--border-medium, #e2e8f0)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#059669', fontSize: '0.76rem', fontWeight: 600 }}>
                        <CheckCircle2 size={16} />
                        <span>1. Ingested</span>
                      </div>
                      <ArrowRight size={14} color="#94a3b8" />
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#059669', fontSize: '0.76rem', fontWeight: 600 }}>
                        <CheckCircle2 size={16} />
                        <span>2. Sentiment Analyzed</span>
                      </div>
                      <ArrowRight size={14} color="#94a3b8" />
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#2563eb', fontSize: '0.76rem', fontWeight: 600 }}>
                        <Clock size={16} />
                        <span>3. RICE Backlog</span>
                      </div>
                      <ArrowRight size={14} color="#94a3b8" />
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted, #94a3b8)', fontSize: '0.76rem' }}>
                        <span>4. PRD Release</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: FAQ & ABOUT COPILOT */}
        {activeTab === 'faq' && (
          <div className="ref-card" style={{ padding: '32px' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0 0 8px', color: 'var(--text-main, #0f172a)' }}>
              How Team 2's AI Product Manager Copilot Works
            </h2>
            <p style={{ margin: '0 0 24px', fontSize: '0.84rem', color: 'var(--text-muted, #64748b)' }}>
              A brief guide explaining how customer submissions are analyzed and turned into product features.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ borderBottom: '1px solid var(--border-medium, #e2e8f0)', paddingBottom: '16px' }}>
                <h4 style={{ margin: '0 0 6px', fontSize: '0.94rem', fontWeight: 700, color: 'var(--text-main, #0f172a)' }}>
                  What happens when I submit feedback?
                </h4>
                <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-secondary, #475569)', lineHeight: 1.5 }}>
                  Your submission is processed by FastAPI and stored in MongoDB Atlas. Our LangChain AI pipeline classifies sentiment (positive, neutral, negative) and tags categories (UX, Bug, Performance, Integration).
                </p>
              </div>

              <div style={{ borderBottom: '1px solid var(--border-medium, #e2e8f0)', paddingBottom: '16px' }}>
                <h4 style={{ margin: '0 0 6px', fontSize: '0.94rem', fontWeight: 700, color: 'var(--text-main, #0f172a)' }}>
                  How does the RICE score decide roadmap priorities?
                </h4>
                <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-secondary, #475569)', lineHeight: 1.5 }}>
                  The RICE formula evaluates <code>(Reach × Impact × Confidence) / Effort</code>. Enterprise tier customers and frequently reported pain points receive higher reach and impact coefficients.
                </p>
              </div>

              <div>
                <h4 style={{ margin: '0 0 6px', fontSize: '0.94rem', fontWeight: 700, color: 'var(--text-main, #0f172a)' }}>
                  How do I switch to the Product Manager Admin Panel?
                </h4>
                <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-secondary, #475569)', lineHeight: 1.5 }}>
                  Click the <strong>"Switch to PM Admin Panel"</strong> button in the top header. You can freely toggle between both views to see how customer feedback looks from the Product Manager's perspective.
                </p>
              </div>
            </div>
          </div>
        )}

      </main>

    </div>
  );
};
