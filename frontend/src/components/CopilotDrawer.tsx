import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, X, Send, Bot, User, ArrowRight } from 'lucide-react';
import { ChatMessage, FeedbackItem } from '../types';

interface CopilotDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  feedbacks: FeedbackItem[];
  onSelectFeedbackCitation?: (id: string) => void;
}

export const CopilotDrawer: React.FC<CopilotDrawerProps> = ({
  isOpen,
  onClose,
  feedbacks,
  onSelectFeedbackCitation
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-1',
      sender: 'assistant',
      content: 'Hello! I am your AI Product Manager Copilot. I analyze ingested customer sentiment, help synthesize recurring pain points into feature specs, compute RICE scores, and draft complete PRDs. What can I investigate for you today?',
      timestamp: 'Just now',
      suggested_prompts: [
        'Which complaints are from Enterprise customers?',
        'Why are users timing out on PDF exports?',
        'Draft user stories for SAML 2.0 SSO',
        'Compare RICE scores for top backlog features'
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

    // Generate intelligent AI PM Copilot response
    setTimeout(() => {
      let responseContent = '';
      let citations: string[] = [];

      const lower = query.toLowerCase();

      if (lower.includes('enterprise') || lower.includes('churn') || lower.includes('blocker')) {
        responseContent = `Based on your ingested dataset, the #1 enterprise blocker is **Enterprise Identity & SAML / Okta SSO Enforcement** [FB-1004]. FinTech Global reported that lack of SAML 2.0 is an active compliance blocker preventing company-wide rollout. Additionally, Acme Corp [FB-1001] and CloudScale Systems [FB-1008] reported performance and Jira sync issues respectively.`;
        citations = ['FB-1004', 'FB-1001', 'FB-1008'];
      } else if (lower.includes('pdf') || lower.includes('export') || lower.includes('performance')) {
        responseContent = `The analytics export failure is heavily concentrated in monthly enterprise reporting [FB-1001] and peak European business hours [FB-1012]. Large datasets (>10k rows) cause client-side rendering bottlenecks and 504 gateway timeouts. We have synthesized this into feature **FEAT-102 (Asynchronous PDF & CSV Background Export Engine)** with a RICE score of 2,100.`;
        citations = ['FB-1001', 'FB-1012'];
      } else if (lower.includes('saml') || lower.includes('sso') || lower.includes('user stor')) {
        responseContent = `Here are structured Gherkin user stories synthesized from customer request [FB-1004]:\n\n**Story 1: Enterprise SSO Redirect**\n- **Given** an unauthenticated enterprise user entering a corporate email domain,\n- **When** they click "Sign in with Okta",\n- **Then** they are redirected to their corporate IdP with SAML assertions.\n\n**Story 2: Automated JIT Provisioning**\n- **Given** a new employee with valid IdP assertions,\n- **When** authenticating for the first time,\n- **Then** their account is automatically provisioned with default Viewer role within 300ms.`;
        citations = ['FB-1004'];
      } else if (lower.includes('rice') || lower.includes('priority') || lower.includes('score')) {
        responseContent = `The top prioritized features in your backlog by RICE formula \`((Reach × Impact × Confidence) / Effort)\` are:\n\n1. **Roadmap Dark Mode** (RICE: 3,800) - Quick win (low effort, high reach)\n2. **SAML 2.0 & Okta SSO** (RICE: 2,700) - Strategic bet (P0 Enterprise blocker)\n3. **Asynchronous PDF Export** (RICE: 2,100) - High impact reliability fix\n4. **Jira Sub-task Sync** (RICE: 1,870) - Pro tier workflow enhancer.`;
      } else {
        responseContent = `I analyzed your ${feedbacks.length} active customer tickets and current roadmap. You currently have 5 major themes extracted by the clustering engine. 4 tickets are flagged with **Negative** sentiment requiring immediate PM triage, predominantly related to Compliance (FB-1004) and Performance (FB-1001, FB-1012).`;
        citations = ['FB-1004', 'FB-1001'];
      }

      const botMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        sender: 'assistant',
        content: responseContent,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        citations
      };

      setMessages(prev => [...prev, botMsg]);
      setIsTyping(false);
    }, 700);
  };

  return (
    <aside className={`copilot-drawer ${isOpen ? 'open' : ''}`}>
      {/* Header */}
      <div className="copilot-header">
        <div className="copilot-title-group">
          <div className="copilot-sparkle-icon">
            <Sparkles size={16} />
          </div>
          <div>
            <h4 style={{ fontSize: '0.92rem', fontWeight: 600 }}>Product Copilot</h4>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Powered by LangChain & Team 2 Engine</span>
          </div>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={onClose}>
          <X size={16} />
        </button>
      </div>

      {/* Body / Chat Thread */}
      <div className="copilot-body">
        {messages.map(msg => (
          <div key={msg.id} className={`copilot-message ${msg.sender}`}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              {msg.sender === 'assistant' ? <Bot size={13} style={{ color: '#818cf8' }} /> : <User size={13} />}
              <span>{msg.sender === 'assistant' ? 'Copilot Engine' : 'You'}</span>
              <span>•</span>
              <span>{msg.timestamp}</span>
            </div>

            <div className="message-bubble" style={{ whiteSpace: 'pre-line' }}>
              {msg.content}

              {msg.citations && msg.citations.length > 0 && (
                <div style={{ marginTop: '10px', paddingTop: '8px', borderTop: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Evidence:</span>
                  {msg.citations.map(cit => (
                    <button
                      key={cit}
                      className="citation-pill"
                      onClick={() => onSelectFeedbackCitation?.(cit)}
                      title={`Inspect ticket ${cit}`}
                    >
                      <span>{cit}</span>
                      <ArrowRight size={10} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {msg.suggested_prompts && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '4px' }}>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>Suggested Queries:</span>
                {msg.suggested_prompts.map((prompt, idx) => (
                  <button
                    key={idx}
                    className="prompt-chip"
                    onClick={() => handleSend(prompt)}
                    style={{ textAlign: 'left' }}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}

        {isTyping && (
          <div className="copilot-message assistant">
            <div className="message-bubble" style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)' }}>
              <Sparkles size={14} className="indicator-dot pulse" style={{ color: '#818cf8' }} />
              <span style={{ fontSize: '0.82rem' }}>Synthesizing feedback correlations...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Form */}
      <div className="copilot-input-area">
        <div className="copilot-prompt-chips">
          <button className="prompt-chip" onClick={() => handleSend('Why are enterprise users complaining about PDF export?')}>
            PDF export timeout
          </button>
          <button className="prompt-chip" onClick={() => handleSend('Draft user stories for SAML 2.0 SSO')}>
            SSO user stories
          </button>
          <button className="prompt-chip" onClick={() => handleSend('Compare RICE scores for top backlog features')}>
            RICE rankings
          </button>
        </div>

        <form 
          onSubmit={(e) => { e.preventDefault(); handleSend(); }}
          style={{ display: 'flex', gap: '8px' }}
        >
          <input
            type="text"
            className="input-text"
            placeholder="Ask anything about feedback, themes, or specs..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            style={{ paddingLeft: '12px' }}
          />
          <button 
            type="submit" 
            className="btn btn-primary"
            disabled={!input.trim()}
            style={{ padding: '8px 12px' }}
          >
            <Send size={15} />
          </button>
        </form>
      </div>
    </aside>
  );
};
