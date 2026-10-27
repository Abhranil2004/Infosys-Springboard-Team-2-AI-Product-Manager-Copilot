import React, { useState } from 'react';
import { 
  Sparkles, 
  Copy, 
  Download, 
  CheckCircle2, 
  User, 
  ShieldCheck 
} from 'lucide-react';
import { PRDDocument } from '../types';
import { api } from '../services/api';

interface PRDStudioPageProps {
  prds: PRDDocument[];
  setPrds: React.Dispatch<React.SetStateAction<PRDDocument[]>>;
  features?: any[];
  activePRDId?: string;
}

export const PRDStudioPage: React.FC<PRDStudioPageProps> = ({
  prds,
  setPrds,
  activePRDId
}) => {
  const [selectedId, setSelectedId] = useState<string>(activePRDId || prds[0]?.id || '');
  const [activeTab, setActiveTab] = useState<'summary' | 'personas' | 'functional' | 'stories' | 'nonfunctional' | 'markdown'>('summary');
  const [copyToast, setCopyToast] = useState(false);
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);

  // New PRD generation form
  const [genTitle, setGenTitle] = useState('');
  const [genTarget, setGenTarget] = useState('Q2 2026');
  const [isGenerating, setIsGenerating] = useState(false);

  const currentPRD = prds.find(p => p.id === selectedId) || prds[0];

  const generateMarkdownString = (doc: PRDDocument) => {
    return `# ${doc.title} (${doc.id})
**Status:** ${doc.status.toUpperCase()} | **Version:** ${doc.version} | **Target:** ${doc.target_release}  
**Author:** ${doc.author}  
**Last Updated:** ${doc.updated_at}

---

## 1. Executive Summary
${doc.executive_summary}

---

## 2. Target User Personas
${doc.personas.map(p => `### ${p.name} - ${p.role} (${p.company_tier})
- **Pain Point:** ${p.pain_point}
- **Primary Goal:** ${p.goal}`).join('\n\n')}

---

## 3. Functional Requirements
${doc.functional_requirements.map(fr => `### [${fr.priority}] ${fr.id}: ${fr.title}
${fr.description}`).join('\n\n')}

---

## 4. User Stories & Acceptance Criteria
${doc.user_stories.map(us => `### ${us.id}
**As a** ${us.as_a}  
**I want to** ${us.i_want}  
**So that** ${us.so_that}

#### Acceptance Criteria (Gherkin):
${us.acceptance_criteria.map(ac => `- ${ac}`).join('\n')}`).join('\n\n')}

---

## 5. Non-Functional & Security Requirements
${doc.non_functional.map(nf => `- ${nf}`).join('\n')}

---

## 6. Edge Cases & Exception Handling
${doc.edge_cases.map(ec => `- ${ec}`).join('\n')}
`;
  };

  const handleCopyMarkdown = () => {
    if (!currentPRD) return;
    navigator.clipboard.writeText(generateMarkdownString(currentPRD));
    setCopyToast(true);
    setTimeout(() => setCopyToast(false), 3000);
  };

  const handleDownloadMarkdown = () => {
    if (!currentPRD) return;
    const text = generateMarkdownString(currentPRD);
    const blob = new Blob([text], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${currentPRD.id}-${currentPRD.title.toLowerCase().replace(/[^a-z0-9]/g, '-')}.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleAIGeneratePRD = (e: React.FormEvent) => {
    e.preventDefault();
    if (!genTitle.trim()) return;

    setIsGenerating(true);
    setTimeout(() => {
      const newPRD: PRDDocument = {
        id: `PRD-2026-0${prds.length + 1}`,
        feature_id: `FEAT-${Math.floor(100 + Math.random() * 900)}`,
        title: genTitle,
        version: '1.0.0',
        status: 'draft',
        target_release: genTarget,
        author: 'AI Product Copilot (Synthesized)',
        executive_summary: `Synthesized product specification defining functional architecture, user stories, and acceptance criteria for ${genTitle}.`,
        personas: [
          {
            name: 'Jordan Lee',
            role: 'Product Lead',
            company_tier: 'Enterprise',
            pain_point: `Manual workarounds required due to absence of ${genTitle}.`,
            goal: `Automate workflow and improve turnaround time.`
          }
        ],
        functional_requirements: [
          {
            id: 'FR-01',
            title: 'Core System Initialization',
            description: `Provide centralized UI and backend orchestration for ${genTitle}.`,
            priority: 'P0'
          },
          {
            id: 'FR-02',
            title: 'Audit Logging & Monitoring',
            description: 'Log all operations and dispatch alerts on service thresholds.',
            priority: 'P1'
          }
        ],
        user_stories: [
          {
            id: 'US-01',
            as_a: 'Product Manager',
            i_want: `to utilize ${genTitle} from our unified workspace`,
            so_that: 'we can fulfill customer commitments and prevent contract churn.',
            acceptance_criteria: [
              `Given authenticated workspace credentials, when configured, then ${genTitle} executes within 500ms.`,
              'Given network interruption, the system retries with exponential backoff.'
            ]
          }
        ],
        non_functional: [
          'Sub-second query response time at 99th percentile.',
          'Adherence to SOC2 compliance and zero-trust API credential encryption.'
        ],
        edge_cases: [
          'Partial data payload recovery upon timeout.',
          'User permission revocation mid-session.'
        ],
        created_at: new Date().toISOString().split('T')[0],
        updated_at: new Date().toISOString().split('T')[0]
      };

      const updated = [newPRD, ...prds];
      setPrds(updated);
      api.savePRDs(updated);
      setSelectedId(newPRD.id);
      setIsGenerating(false);
      setIsGenerateModalOpen(false);
      setGenTitle('');
    }, 1000);
  };

  return (
    <div className="page-wrapper">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">PRD & User Story Requirements Studio</h1>
          <p className="page-subtitle">
            AI-assisted Product Requirement Documents with structured user personas, Gherkin acceptance criteria, non-functional constraints, and instant Markdown export.
          </p>
        </div>
        <div className="page-actions">
          <button className="btn btn-secondary" onClick={handleCopyMarkdown}>
            <Copy size={15} />
            <span>{copyToast ? 'Copied to Clipboard!' : 'Copy Markdown'}</span>
          </button>
          <button className="btn btn-secondary" onClick={handleDownloadMarkdown}>
            <Download size={15} />
            <span>Export .md</span>
          </button>
          <button className="btn btn-primary" onClick={() => setIsGenerateModalOpen(true)}>
            <Sparkles size={15} />
            <span>Generate PRD with AI</span>
          </button>
        </div>
      </div>

      {/* Main Studio Layout: Left Document Index + Right Document Viewer */}
      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '24px', alignItems: 'flex-start' }}>
        {/* Left: PRD Documents Sidebar */}
        <div className="card" style={{ padding: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', paddingBottom: '8px', borderBottom: '1px solid var(--border-subtle)' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              PRD Documents ({prds.length})
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {prds.map(doc => (
              <button
                key={doc.id}
                onClick={() => setSelectedId(doc.id)}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '4px',
                  padding: '12px',
                  borderRadius: 'var(--radius-md)',
                  background: doc.id === currentPRD?.id ? 'rgba(99, 102, 241, 0.12)' : 'transparent',
                  border: doc.id === currentPRD?.id ? '1px solid rgba(99, 102, 241, 0.3)' : '1px solid transparent',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.15s ease'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="mono-id" style={{ fontSize: '0.74rem' }}>{doc.id}</span>
                  <span className={`pill ${
                    doc.status === 'approved' ? 'pill-positive' :
                    doc.status === 'in_review' ? 'pill-neutral' : 'pill-starter'
                  }`}>
                    {doc.status}
                  </span>
                </div>
                <span style={{ fontWeight: 600, fontSize: '0.86rem', color: doc.id === currentPRD?.id ? 'var(--accent-light)' : 'var(--text-main)' }}>
                  {doc.title}
                </span>
                <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                  Target: {doc.target_release}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Right: PRD Document Viewer */}
        {currentPRD ? (
          <div className="card" style={{ padding: '28px' }}>
            {/* PRD Document Header */}
            <div style={{ borderBottom: '1px solid var(--border-subtle)', paddingBottom: '20px', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                <span className="mono-id" style={{ fontSize: '0.84rem' }}>{currentPRD.id}</span>
                <span className="pill pill-pro">Version {currentPRD.version}</span>
                <span className={`pill ${
                  currentPRD.status === 'approved' ? 'pill-positive' :
                  currentPRD.status === 'in_review' ? 'pill-neutral' : 'pill-starter'
                }`}>
                  {currentPRD.status.toUpperCase()}
                </span>
              </div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 700, lineHeight: 1.3 }}>
                {currentPRD.title}
              </h2>
              <div style={{ display: 'flex', gap: '16px', fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '8px' }}>
                <span><b>Author:</b> {currentPRD.author}</span>
                <span>•</span>
                <span><b>Target:</b> {currentPRD.target_release}</span>
                <span>•</span>
                <span><b>Updated:</b> {currentPRD.updated_at}</span>
              </div>
            </div>

            {/* Sub-Tabs */}
            <div style={{ display: 'flex', gap: '6px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '12px', marginBottom: '24px', overflowX: 'auto' }}>
              <button
                className={`btn btn-sm ${activeTab === 'summary' ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setActiveTab('summary')}
              >
                Executive Summary
              </button>
              <button
                className={`btn btn-sm ${activeTab === 'personas' ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setActiveTab('personas')}
              >
                User Personas ({currentPRD.personas.length})
              </button>
              <button
                className={`btn btn-sm ${activeTab === 'functional' ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setActiveTab('functional')}
              >
                Functional Requirements ({currentPRD.functional_requirements.length})
              </button>
              <button
                className={`btn btn-sm ${activeTab === 'stories' ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setActiveTab('stories')}
              >
                User Stories & Gherkin ({currentPRD.user_stories.length})
              </button>
              <button
                className={`btn btn-sm ${activeTab === 'nonfunctional' ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setActiveTab('nonfunctional')}
              >
                Non-Functional & Security
              </button>
              <button
                className={`btn btn-sm ${activeTab === 'markdown' ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setActiveTab('markdown')}
              >
                Raw Markdown Export
              </button>
            </div>

            {/* TAB CONTENT: Executive Summary */}
            {activeTab === 'summary' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: '8px', color: 'var(--accent-light)' }}>
                    Problem Statement & Scope
                  </h4>
                  <p style={{ fontSize: '0.92rem', lineHeight: 1.7, color: 'var(--text-main)', background: 'var(--bg-surface)', padding: '16px', borderRadius: 'var(--radius-md)' }}>
                    {currentPRD.executive_summary}
                  </p>
                </div>

                <div>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: '8px', color: 'var(--accent-light)' }}>
                    Edge Cases & Failure Recovery
                  </h4>
                  <ul style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                    {currentPRD.edge_cases.map((ec, idx) => (
                      <li key={idx}>{ec}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* TAB CONTENT: User Personas */}
            {activeTab === 'personas' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' }}>
                {currentPRD.personas.map((persona, idx) => (
                  <div key={idx} style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                      <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'rgba(99, 102, 241, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#818cf8' }}>
                        <User size={18} />
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.94rem' }}>{persona.name}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{persona.role} • {persona.company_tier}</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.84rem' }}>
                      <div>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.74rem', textTransform: 'uppercase', fontWeight: 600 }}>Pain Point:</span>
                        <p style={{ color: '#f43f5e', marginTop: '2px' }}>"{persona.pain_point}"</p>
                      </div>
                      <div>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.74rem', textTransform: 'uppercase', fontWeight: 600 }}>Goal:</span>
                        <p style={{ color: '#10b981', marginTop: '2px' }}>{persona.goal}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TAB CONTENT: Functional Requirements */}
            {activeTab === 'functional' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {currentPRD.functional_requirements.map(req => (
                  <div key={req.id} style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span className="mono-id">{req.id}</span>
                        <span style={{ fontWeight: 600, fontSize: '0.94rem' }}>{req.title}</span>
                      </div>
                      <span className={`pill ${req.priority === 'P0' ? 'pill-negative' : req.priority === 'P1' ? 'pill-neutral' : 'pill-starter'}`}>
                        Priority {req.priority}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                      {req.description}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* TAB CONTENT: User Stories & Gherkin Acceptance Criteria */}
            {activeTab === 'stories' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {currentPRD.user_stories.map(story => (
                  <div key={story.id} style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: '18px' }}>
                    <div style={{ marginBottom: '10px' }}>
                      <span className="mono-id" style={{ fontSize: '0.78rem' }}>{story.id}</span>
                      <p style={{ fontSize: '0.94rem', fontWeight: 500, marginTop: '4px', lineHeight: 1.5 }}>
                        <b>As an</b> {story.as_a},<br />
                        <b>I want</b> {story.i_want},<br />
                        <b>So that</b> {story.so_that}.
                      </p>
                    </div>

                    <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid var(--border-subtle)' }}>
                      <span style={{ fontSize: '0.74rem', textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--accent-light)', fontWeight: 600 }}>
                        Acceptance Criteria (Gherkin Syntax)
                      </span>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '6px' }}>
                        {story.acceptance_criteria.map((crit, cIdx) => (
                          <div key={cIdx} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                            <CheckCircle2 size={14} style={{ color: '#10b981', marginTop: '3px', flexShrink: 0 }} />
                            <span>{crit}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TAB CONTENT: Non-Functional & Security */}
            {activeTab === 'nonfunctional' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ background: 'var(--bg-surface)', padding: '18px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', color: '#10b981' }}>
                    <ShieldCheck size={18} />
                    <span style={{ fontWeight: 600, fontSize: '0.94rem' }}>Performance, SLA & Security Guardrails</span>
                  </div>
                  <ul style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                    {currentPRD.non_functional.map((nf, idx) => (
                      <li key={idx}>{nf}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* TAB CONTENT: Raw Markdown */}
            {activeTab === 'markdown' && (
              <div style={{ position: 'relative' }}>
                <pre style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  padding: '20px',
                  fontSize: '0.82rem',
                  color: 'var(--text-secondary)',
                  overflowX: 'auto',
                  lineHeight: 1.6
                }}>
                  {generateMarkdownString(currentPRD)}
                </pre>
              </div>
            )}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
            No PRD selected.
          </div>
        )}
      </div>

      {/* AI Generate PRD Modal */}
      {isGenerateModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsGenerateModalOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '520px' }}>
            <div style={{ padding: '20px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Sparkles size={18} style={{ color: '#818cf8' }} />
                <h3 style={{ fontSize: '1.05rem', fontWeight: 600 }}>Generate PRD with Copilot</h3>
              </div>
            </div>

            <form onSubmit={handleAIGeneratePRD} style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                  Feature or Theme Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Asynchronous CSV Batch Importer with Streaming"
                  className="input-text"
                  value={genTitle}
                  onChange={e => setGenTitle(e.target.value)}
                  style={{ paddingLeft: '12px' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                  Target Release Horizon
                </label>
                <select
                  className="select-dropdown"
                  style={{ width: '100%' }}
                  value={genTarget}
                  onChange={e => setGenTarget(e.target.value)}
                >
                  <option value="Q1 2026 (Sprint 4)">Q1 2026 (Sprint 4)</option>
                  <option value="Q2 2026 (Sprint 7)">Q2 2026 (Sprint 7)</option>
                  <option value="H2 2026">H2 2026</option>
                </select>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setIsGenerateModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={isGenerating}>
                  <Sparkles size={14} className={isGenerating ? 'indicator-dot pulse' : ''} />
                  <span>{isGenerating ? 'Drafting PRD...' : 'Generate Spec'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
