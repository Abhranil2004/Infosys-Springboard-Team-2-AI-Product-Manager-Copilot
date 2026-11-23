import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, X, Send, Bot, User, ArrowRight } from 'lucide-react';
import { ChatMessage, FeedbackItem } from '../types';
import { api } from '../services/api';
import { MarkdownContent } from './MarkdownContent';

interface CopilotDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  feedbacks: FeedbackItem[];
  onSelectFeedbackCitation?: (id: string) => void;
  isBackendConnected?: boolean;
}

export const CopilotDrawer: React.FC<CopilotDrawerProps> = ({
  isOpen,
  onClose,
  feedbacks,
  onSelectFeedbackCitation,
  isBackendConnected = true
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'msg-1',
      sender: 'assistant',
      content: feedbacks.length === 0
        ? 'Hello! I am your AI Product Manager Copilot. Once customer feedback is collected via the Ingest Feedback page or Customer Portal, I can analyze customer sentiment, synthesize recurring pain points into feature specs, compute RICE scores, and draft complete PRDs. What can I help you with today?'
        : `Hello! I am your AI Product Manager Copilot. I have access to ${feedbacks.length} collected customer feedback tickets in this workspace. I can analyze sentiment, synthesize recurring pain points into feature specs, compute RICE scores, and draft complete PRDs. What can I investigate for you today?`,
      timestamp: 'Just now',
      suggested_prompts: feedbacks.length === 0
        ? [
          'How does RICE prioritization work?',
          'What can this copilot do?',
          'How to write a PRD with user stories?',
          'Explain Roadmap Horizons'
        ]
        : [
          'Which complaints are from Enterprise customers?',
          'What are our highest priority customer complaints?',
          'Compare RICE scores for top backlog features',
          'Draft user stories for our collected feedback'
        ]
    }
  ]);

  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim()) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      content: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    // If backend is disconnected: AI cannot run
    if (!isBackendConnected) {
      setTimeout(() => {
        const offlineMsg: ChatMessage = {
          id: `msg-${Date.now() + 1}`,
          sender: 'assistant',
          content: `⚠️ **AI Engine Offline: Backend Server Required**\n\nThe AI Copilot and CrewAI Multi-Agent orchestrator require the FastAPI backend server running on \`http://127.0.0.1:8000\`.\n\nBecause the backend is offline, AI features cannot generate responses or perform reasoning. Please start the backend server:\n\`\`\`bash\npython -m uvicorn main:app --app-dir backend --host 127.0.0.1 --port 8000\n\`\`\``,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setMessages(prev => [...prev, offlineMsg]);
        setIsTyping(false);
      }, 300);
      return;
    }

    // Call live backend CrewAI Agent 4: Conversational Product Assistant
    (async () => {
      try {
        const data = await api.chatWithProductAssistant({
          query,
          chat_history: messages.slice(-6).map(m => ({ role: m.sender, content: m.content })),
          conversation_id: 'default_conv'
        });

        if (data) {
          const botMsg: ChatMessage = {
            id: `msg-${Date.now() + 1}`,
            sender: 'assistant',
            content: data.response || 'No response generated.',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            citations: data.citations || [],
            suggested_prompts: data.suggested_followups && data.suggested_followups.length > 0 ? data.suggested_followups : undefined
          };
          setMessages(prev => [...prev, botMsg]);
          setIsTyping(false);
          return;
        }
      } catch {
        // Fallback to /api/v1/ai/chat
        try {
          const res = await fetch('http://127.0.0.1:8000/api/v1/ai/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              query,
              workspace_id: 'default_ws',
              chat_history: messages.slice(-4).map(m => ({ role: m.sender, content: m.content }))
            })
          });
          if (res.ok) {
            const data = await res.json();
            const botMsg: ChatMessage = {
              id: `msg-${Date.now() + 1}`,
              sender: 'assistant',
              content: data.response || 'No response generated.',
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              citations: data.citations || [],
              suggested_prompts: data.suggested_followups || undefined
            };
            setMessages(prev => [...prev, botMsg]);
            setIsTyping(false);
            return;
          }
        } catch { }
      }

      // Backend unreachable: AI will not fake/simulate answers
      const errorMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        sender: 'assistant',
        content: `⚠️ **AI Service Unavailable: Backend Server Offline**\n\nThe AI Copilot could not establish a connection to the FastAPI backend server on \`http://127.0.0.1:8000\`.\n\nAI queries, RICE computations, and PRD drafting require the backend server to be running.\n\n**To start the backend server:**\n\`\`\`bash\npython -m uvicorn main:app --app-dir backend --host 127.0.0.1 --port 8000\n\`\`\``,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        citations: []
      };

      setMessages(prev => [...prev, errorMsg]);
      setIsTyping(false);
    })();
  };

  return (
    <>
      {isOpen && (
        <div
          onClick={onClose}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.45)',
            zIndex: 999,
            backdropFilter: 'blur(2px)'
          }}
          title="Click to close Copilot Chat"
        />
      )}
      <aside
        className={`copilot-drawer ${isOpen ? 'open' : ''}`}
        style={{
          background: 'var(--bg-card, #ffffff)',
          borderLeft: '3px solid var(--border-color, #121212)',
          boxShadow: '-6px 0px 0px var(--border-color, #121212)',
          width: 'clamp(360px, 34vw, 480px)',
          zIndex: 1000
        }}
      >
      {/* ── Neo-Brutalist Drawer Header ── */}
      <div style={{
        padding: '16px 20px',
        borderBottom: '2.5px solid var(--border-color, #121212)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: 'var(--bg-card, #ffffff)',
        boxShadow: '0 2px 0px var(--border-color, #121212)',
        zIndex: 10
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '34px',
            height: '34px',
            borderRadius: '6px',
            background: '#B8F065',
            border: '2px solid var(--border-color, #121212)',
            boxShadow: '2px 2px 0px var(--border-color, #121212)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Sparkles size={18} color="#0a0d14" />
          </div>
          <div>
            <h4 className="font-bebas" style={{ fontSize: '1.45rem', letterSpacing: '0.04em', color: 'var(--text-main, #121212)', margin: 0, lineHeight: 1 }}>
              PRODUCT COPILOT
            </h4>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
              <span className="retro-sticker-orange" style={{ fontSize: '0.62rem', padding: '1px 6px' }}>
                CREWAI
              </span>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary, #64748b)', fontFamily: 'Space Mono, monospace', fontWeight: 700 }}>
                GROQCLOUD LPU
              </span>
            </div>
          </div>
        </div>

        <button
          className="retro-btn-brutalist"
          onClick={onClose}
          style={{
            padding: '6px',
            background: 'var(--bg-card, #ffffff)',
            color: 'var(--text-main, #121212)',
            borderRadius: '6px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
          title="Close Copilot Drawer"
        >
          <X size={16} />
        </button>
      </div>

      {/* ── Offline Banner (When Backend is down, AI is disabled) ── */}
      {!isBackendConnected && (
        <div style={{
          background: '#fee2e2',
          borderBottom: '2.5px solid #dc2626',
          padding: '10px 18px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          boxShadow: '0 2px 0px #dc2626'
        }}>
          <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#dc2626', flexShrink: 0 }} />
          <div>
            <div style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: '1.05rem', color: '#991b1b', letterSpacing: '0.04em' }}>
              BACKEND SERVER OFFLINE · AI DISABLED
            </div>
            <div style={{ fontSize: '0.72rem', color: '#7f1d1d', fontFamily: 'Space Mono, monospace' }}>
              Start FastAPI on port 8000 to enable AI queries and multi-agent synthesis.
            </div>
          </div>
        </div>
      )}

      {/* ── Body / Chat Thread ── */}
      <div className="copilot-body" style={{
        background: 'var(--bg-surface, #f8fafc)',
        flex: 1,
        padding: '20px',
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px'
      }}>
        {messages.map(msg => (
          <div key={msg.id} style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxWidth: '100%' }}>
            {/* Sender Meta Label */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.72rem', fontFamily: 'Space Mono, monospace' }}>
              {msg.sender === 'assistant' ? (
                <>
                  <span style={{
                    background: '#E85A37',
                    color: '#ffffff',
                    padding: '2px 8px',
                    borderRadius: '4px',
                    border: '1.5px solid var(--border-color, #121212)',
                    fontWeight: 800,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}>
                    <Bot size={12} />
                    COPILOT ENGINE
                  </span>
                  <span style={{ color: 'var(--text-secondary, #64748b)' }}>{msg.timestamp}</span>
                </>
              ) : (
                <>
                  <span style={{
                    background: '#B8F065',
                    color: '#0a0d14',
                    padding: '2px 8px',
                    borderRadius: '4px',
                    border: '1.5px solid var(--border-color, #121212)',
                    fontWeight: 800,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}>
                    <User size={12} />
                    YOU
                  </span>
                  <span style={{ color: 'var(--text-secondary, #64748b)' }}>{msg.timestamp}</span>
                </>
              )}
            </div>

            {/* Bubble */}
            <div style={{
              background: msg.sender === 'assistant' ? 'var(--bg-card, #ffffff)' : '#B8F065',
              color: msg.sender === 'assistant' ? 'var(--text-main, #121212)' : '#0a0d14',
              border: '2.5px solid var(--border-color, #121212)',
              borderRadius: '12px',
              boxShadow: '3.5px 3.5px 0px var(--border-color, #121212)',
              padding: '16px 18px',
              fontSize: '0.88rem',
              lineHeight: 1.55,
              wordBreak: 'break-word'
            }}>
              {msg.sender === 'assistant' ? (
                <MarkdownContent content={msg.content} />
              ) : (
                <div style={{ whiteSpace: 'pre-line', fontWeight: 600 }}>{msg.content}</div>
              )}

              {/* Citations Evidence */}
              {msg.citations && msg.citations.length > 0 && (
                <div style={{
                  marginTop: '12px',
                  paddingTop: '10px',
                  borderTop: '2px dashed var(--border-color, #121212)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  flexWrap: 'wrap'
                }}>
                  <span style={{
                    fontSize: '0.7rem',
                    fontFamily: 'Space Mono, monospace',
                    fontWeight: 800,
                    color: 'var(--text-secondary, #64748b)',
                    textTransform: 'uppercase'
                  }}>
                    EVIDENCE:
                  </span>
                  {msg.citations.map(cit => (
                    <button
                      key={cit}
                      className="retro-btn-brutalist"
                      onClick={() => onSelectFeedbackCitation?.(cit)}
                      style={{
                        padding: '2px 8px',
                        fontSize: '0.74rem',
                        fontFamily: 'Space Mono, monospace',
                        background: '#60a5fa',
                        color: '#ffffff',
                        border: '1.5px solid var(--border-color, #121212)',
                        boxShadow: '1.5px 1.5px 0px var(--border-color, #121212)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}
                      title={`Inspect ticket ${cit}`}
                    >
                      <span>{cit}</span>
                      <ArrowRight size={10} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Suggested Queries */}
            {msg.suggested_prompts && msg.suggested_prompts.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '6px' }}>
                <span className="font-bebas" style={{
                  fontSize: '0.95rem',
                  letterSpacing: '0.04em',
                  color: 'var(--text-main, #121212)'
                }}>
                  SUGGESTED INVESTIGATIONS:
                </span>
                {msg.suggested_prompts.map((prompt, idx) => (
                  <button
                    key={idx}
                    className="retro-btn-brutalist"
                    onClick={() => handleSend(prompt)}
                    style={{
                      textAlign: 'left',
                      background: 'var(--bg-card, #ffffff)',
                      color: 'var(--text-main, #121212)',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '2px solid var(--border-color, #121212)',
                      boxShadow: '2px 2px 0px var(--border-color, #121212)',
                      fontSize: '0.82rem',
                      fontWeight: 600
                    }}
                  >
                    → {prompt}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}

        {isTyping && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div style={{
              background: 'var(--bg-card, #ffffff)',
              border: '2px solid var(--border-color, #121212)',
              borderRadius: '10px',
              boxShadow: '2.5px 2.5px 0px var(--border-color, #121212)',
              padding: '12px 16px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <Sparkles size={16} className="indicator-dot pulse" color="#E85A37" />
              <span style={{ fontSize: '0.84rem', fontFamily: 'Space Mono, monospace', fontWeight: 700, color: 'var(--text-main, #121212)' }}>
                SYNTHESIZING FEEDBACK CORRELATIONS...
              </span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* ── Input Form ── */}
      <div style={{
        background: 'var(--bg-card, #ffffff)',
        borderTop: '2.5px solid var(--border-color, #121212)',
        padding: '16px 20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        boxShadow: '0 -2px 0px var(--border-color, #121212)'
      }}>
        {/* Quick Prompts Chips */}
        <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '2px' }}>
          {[
            { label: 'RICE formula', query: 'How does RICE prioritization work?' },
            { label: 'PRD & stories', query: 'How to structure a PRD with Agile user stories?' },
            { label: 'Roadmap horizons', query: 'Explain Now, Next, and Later roadmap delivery horizons' }
          ].map((chip, idx) => (
            <button
              key={idx}
              className="retro-btn-brutalist"
              onClick={() => handleSend(chip.query)}
              style={{
                padding: '4px 10px',
                fontSize: '0.72rem',
                fontFamily: 'Space Mono, monospace',
                fontWeight: 700,
                background: 'var(--bg-surface, #f8fafc)',
                color: 'var(--text-main, #121212)',
                whiteSpace: 'nowrap',
                boxShadow: '1.5px 1.5px 0px var(--border-color, #121212)'
              }}
            >
              {chip.label}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => { e.preventDefault(); handleSend(); }}
          style={{ display: 'flex', gap: '8px' }}
        >
          <input
            type="text"
            placeholder={!isBackendConnected ? "AI disabled: FastAPI backend is offline (port 8000)..." : "Ask anything about feedback, themes, or specs..."}
            value={input}
            disabled={!isBackendConnected}
            onChange={(e) => setInput(e.target.value)}
            style={{
              flex: 1,
              background: !isBackendConnected ? 'rgba(239, 68, 68, 0.06)' : 'var(--bg-surface, #f8fafc)',
              border: `2px solid ${!isBackendConnected ? '#dc2626' : 'var(--border-color, #121212)'}`,
              borderRadius: '8px',
              boxShadow: '2px 2px 0px var(--border-color, #121212)',
              padding: '10px 14px',
              color: 'var(--text-main, #121212)',
              fontSize: '0.86rem',
              fontWeight: 600,
              fontFamily: 'Space Mono, monospace',
              outline: 'none',
              cursor: !isBackendConnected ? 'not-allowed' : 'text'
            }}
          />
          <button
            type="submit"
            className="retro-btn-brutalist"
            disabled={!input.trim() || !isBackendConnected}
            style={{
              padding: '10px 16px',
              background: input.trim() && isBackendConnected ? '#B8F065' : 'var(--bg-surface, #f8fafc)',
              color: '#0a0d14',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: input.trim() && isBackendConnected ? 'pointer' : 'not-allowed',
              opacity: input.trim() && isBackendConnected ? 1 : 0.5
            }}
          >
            <Send size={16} />
          </button>
        </form>
      </div>
    </aside>
    </>
  );
};

// Offline response simulation disabled per strict backend connectivity policy
export function _unused_offline_generateCopilotResponse(query: string, feedbacks: FeedbackItem[]): {
  content: string;
  citations: string[];
  suggested_prompts?: string[];
} {
  const q = query.trim().toLowerCase();

  // 1. Greetings & Casual Inquiries
  if (/^(hi|hello|hey|hola|howdy|greetings|good\s+(morning|afternoon|evening)|sup|yo)\b/i.test(q)) {
    return {
      content: `Hello! I am your **AI Product Manager Copilot**.

I can assist you across the complete product workflow:
- 📊 **Analyze Customer Sentiment**: Identify emotional valence and urgent escalations.
- 🔍 **Cluster Problem Themes**: Extract high-signal issues from customer tickets.
- ⚖️ **Compute RICE Prioritization**: Calculate Reach, Impact, Confidence, and Effort rankings.
- 📝 **Draft Technical PRDs**: Generate user personas, Agile user stories, and Gherkin criteria.
- 🗺️ **Roadmap Horizons**: Plan releases across Now, Next, and Later delivery phases.

What can I help you investigate or draft today?`,
      citations: [],
      suggested_prompts: [
        'How does RICE prioritization work?',
        'How to write a PRD with user stories?',
        'What can this copilot do?'
      ]
    };
  }

  // 2. Questions about Identity / Capabilities
  if (q.includes('who are you') || q.includes('what are you') || q.includes('what can you do') || q === 'help') {
    return {
      content: `I am the **AI Product Manager Copilot**, powered by CrewAI multi-agent orchestration and GroqCloud LPU inference.

I work collaboratively with 5 specialized backend agents:
1. 🔍 **Customer Feedback Analyst**: Categorizes incoming customer tickets and extracts root causes.
2. 📊 **Sentiment Analysis Agent**: Scores emotional polarity (-1.0 to +1.0) and flags enterprise blockers.
3. ⚖️ **Feature Prioritisation Agent**: Clusters complaints and computes mathematical RICE scores.
4. 📝 **PRD Generator Agent**: Produces comprehensive PRDs with user stories and Gherkin acceptance criteria.
5. 🗺️ **Product Roadmap Planner**: Sequences initiatives into delivery horizons (Now / Next / Later).

You can also view their transparent execution pipeline live under the **How AI Works** tab.`,
      citations: [],
      suggested_prompts: [
        'How does RICE prioritization work?',
        'How to write a PRD with user stories?',
        'Explain Roadmap Horizons'
      ]
    };
  }

  // 3. Questions about RICE Formula
  if (q.includes('rice') || q.includes('formula') || q.includes('prioritization') || q.includes('prioritise')) {
    return {
      content: `### RICE Mathematical Prioritization Engine

The RICE scoring formula ranks product backlog initiatives based on four objective dimensions:

$$\\text{RICE Score} = \\frac{\\text{Reach} \\times \\text{Impact} \\times \\text{Confidence}}{\\text{Effort}}$$

#### Dimensions:
* **Reach (Users/Month):** How many customer accounts or active users this initiative impacts.
* **Impact (0.5× to 5.0×):**
  * **5.0× (Massive):** P0 compliance blocker, enterprise ARR at risk, or critical system outage.
  * **3.0× (High):** Major core workflow enhancement.
  * **2.0× (Medium):** Significant quality-of-life improvement.
  * **1.0× (Low):** Minor UI/UX polish.
  * **0.5× (Minimal):** Cosmetic fix.
* **Confidence (50% to 100%):** How confident we are in our estimates, backed by customer tickets or telemetry.
* **Effort (Person-Weeks):** Total engineering, design, and QA sprints required to deploy to production.

> Go to the **Prioritization (RICE)** screen to adjust sliders interactively and watch the backlog re-rank dynamically!`,
      citations: [],
      suggested_prompts: [
        'How to write a PRD with user stories?',
        'Explain Roadmap Horizons',
        'What can this copilot do?'
      ]
    };
  }

  // 4. Questions about PRDs / User Stories / Gherkin
  if (q.includes('prd') || q.includes('user stor') || q.includes('gherkin') || q.includes('acceptance criteria')) {
    return {
      content: `### PRD & Agile User Story Architecture

Product Requirement Documents generated by this platform adhere to structured technical specifications:

#### 1. Agile User Story Structure
$$\\text{"As a [User Persona], I want [Feature Capability], so that [Business Value]."}$$

*Example:*
> *"As an enterprise customer administrator, I want to authenticate team members via SAML 2.0 / Okta SSO, so that our organization satisfies corporate security standards and eliminates manual credential management."*

#### 2. Executable Gherkin Acceptance Criteria
\`\`\`gherkin
Scenario: Successful SAML 2.0 authentication redirect
  Given an enterprise account with Okta SSO configured
  When an invited employee enters their corporate email address
  Then the system redirects to the corporate identity provider (IdP)
  And upon successful authentication, an encrypted JWT session is issued within 300ms.
\`\`\`

You can view complete, editable documents with one-click Markdown export in the **PRD Studio & Stories** tab.`,
      citations: [],
      suggested_prompts: [
        'How does RICE prioritization work?',
        'Explain Roadmap Horizons',
        'What are our biggest customer pain points?'
      ]
    };
  }

  // 5. Questions about Roadmap Horizons
  if (q.includes('roadmap') || q.includes('horizon') || q.includes('now') || q.includes('next') || q.includes('later')) {
    return {
      content: `### Strategic Roadmap Horizons

Instead of rigid date commitments, features are structured into three fluid delivery horizons:

* **1. NOW (Current Sprint & Q1 Releases):**
  * High-confidence, validated features actively in development.
  * Immediate P0 blockers and urgent compliance requirements.
* **2. NEXT (Q2 Scoped Delivery):**
  * Well-defined initiatives undergoing architectural review or UI design.
  * Ready to enter sprint planning once current NOW items reach code-freeze.
* **3. LATER (H2 Strategic Exploration):**
  * Long-term product bets, exploratory research, and architectural scaling.
  * Subject to change based on evolving customer demand and competitive signals.

You can click the advance icon on any card under **Roadmap Planner** to transition features across horizons!`,
      citations: [],
      suggested_prompts: [
        'How does RICE prioritization work?',
        'How to write a PRD with user stories?',
        'What can this copilot do?'
      ]
    };
  }

  // 6. Inquiries regarding customer feedback tickets in workspace
  if (q.includes('ticket') || q.includes('feedback') || q.includes('complaint') || q.includes('pain point') || q.includes('enterprise') || q.includes('customer')) {
    if (!feedbacks || feedbacks.length === 0) {
      return {
        content: `### Customer Feedback Backlog is Empty

No feedback records have been ingested into this workspace yet.

To begin analyzing live customer sentiment and pain points:
1. Submit feedback tickets through the **Customer Voice Portal**
2. Or upload a batch CSV / JSON file via the **Ingest Feedback** page
3. Or test real tickets through the **How AI Works** pipeline

Once records are imported, I will automatically analyze customer sentiment, extract recurring problem themes, and cite specific customer quotes for you.`,
        citations: [],
        suggested_prompts: [
          'How does RICE prioritization work?',
          'How to write a PRD with user stories?',
          'What can this copilot do?'
        ]
      };
    }

    const matches = feedbacks.filter(f => {
      const text = ((f.feedback_text || (f as any).feedbackText || '') + ' ' + (f.category || '')).toLowerCase();
      const tokens = q.split(' ').filter(w => w.length > 3);
      return tokens.some(t => text.includes(t));
    });

    const targetList = matches.length > 0 ? matches : feedbacks;
    const sample = targetList.slice(0, 3);
    const sampleCitations = sample.map(s => s.feedback_id || (s as any).id || 'FB-1');

    return {
      content: `### Customer Feedback Investigation

Found **${targetList.length}** relevant feedback tickets:

${sample.map(s => {
        const id = s.feedback_id || (s as any).id || 'FB-TICKET';
        const name = s.customer_name || (s as any).customerName || 'Customer';
        const tier = s.customer_tier || 'User';
        const sent = s.sentiment || 'Neutral';
        const text = s.feedback_text || (s as any).feedbackText || '';
        return `* **[${id}]** (${name} • ${tier} • *${sent}*):  \n  "${text}"`;
      }).join('\n\n')}

**Strategic PM Recommendation:**  
Prioritize issues reported by Enterprise accounts first to safeguard recurring revenue, followed by performance and workflow friction reported across the user base.`,
      citations: sampleCitations,
      suggested_prompts: [
        'How does RICE prioritization work?',
        'Draft user stories for our highest priority theme',
        'Compare RICE scores for top backlog features'
      ]
    };
  }

  // 7. General Context-Aware Fallback
  return {
    content: `I analyzed your inquiry: **"${query}"**.

As your AI Product Manager Copilot, I can help you with:
- **Prioritization:** Evaluating Reach, Impact, Confidence, and Effort using the mathematical RICE formula.
- **Requirements:** Drafting comprehensive PRDs, Agile user personas, user stories, and executable Gherkin acceptance criteria.
- **Roadmapping:** Structuring features across Now, Next, and Later delivery horizons.
- **Feedback Triage:** Categorizing customer reviews and support tickets.

Try asking one of the recommended queries below or explore the **How AI Works** pipeline!`,
    citations: [],
    suggested_prompts: [
      'What are our biggest customer pain points?',
      'How does RICE prioritization work?',
      'How to structure a PRD with user stories?'
    ]
  };
}
