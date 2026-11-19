import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Copy, 
  Download, 
  CheckCircle2, 
  User, 
  ShieldCheck,
  Save,
  RotateCw,
  Plus,
  FileCode,
  AlertTriangle,
  Target,
  BarChart3,
  ListCheck
} from 'lucide-react';
import { PRDDocument, UserStory } from '../types';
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
  const [activeTab, setActiveTab] = useState<
    'summary' | 'scope_objectives' | 'functional' | 'nonfunctional' | 'metrics_risks' | 'stories' | 'markdown'
  >('summary');
  const [copyToast, setCopyToast] = useState(false);
  const [saveToast, setSaveToast] = useState(false);
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [isStoryModalOpen, setIsStoryModalOpen] = useState(false);

  // New PRD generation form
  const [genTitle, setGenTitle] = useState('');
  const [genDescription, setGenDescription] = useState('');
  const [genTarget, setGenTarget] = useState('Q2 2026');
  const [genAudience, setGenAudience] = useState('Enterprise & Mid-Market SaaS Users');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGeneratingStories, setIsGeneratingStories] = useState(false);

  // Editable PRD State
  const currentPRD = prds.find(p => p.id === selectedId) || prds[0];
  const [isEditing, setIsEditing] = useState(false);
  const [editableDoc, setEditableDoc] = useState<PRDDocument | null>(null);

  // Sync editable document when selection changes
  useEffect(() => {
    if (currentPRD) {
      setEditableDoc(JSON.parse(JSON.stringify(currentPRD)));
    }
  }, [selectedId, currentPRD]);

  // Load from MongoDB backend on mount
  useEffect(() => {
    async function loadBackendPRDs() {
      const backendPrds = await api.fetchBackendPRDs();
      if (backendPrds && backendPrds.length > 0) {
        setPrds(backendPrds);
        if (!selectedId) {
          setSelectedId(backendPrds[0].id);
        }
      }
    }
    loadBackendPRDs();
  }, []);

  const generateMarkdownString = (doc: PRDDocument) => {
    const pStatement = doc.problem_statement || doc.executive_summary;
    const objs = doc.objectives && doc.objectives.length > 0
      ? doc.objectives.map(o => `- ${o}`).join('\n')
      : '- Eliminate primary customer friction points\n- Achieve sub-2s workflow latency\n- Increase CSAT by +20%';

    const inScope = doc.scope?.in_scope ? doc.scope.in_scope.map(s => `- ${s}`).join('\n') : '- Core UI and API implementation';
    const outScope = doc.scope?.out_of_scope ? doc.scope.out_of_scope.map(s => `- ${s}`).join('\n') : '- Legacy connector integrations';

    const metrics = doc.success_metrics && doc.success_metrics.length > 0
      ? doc.success_metrics.map(m => `- ${m}`).join('\n')
      : '- 80%+ adoption within 60 days\n- 40% reduction in related tickets';

    const risks = doc.risks_and_dependencies && doc.risks_and_dependencies.length > 0
      ? doc.risks_and_dependencies.map(r => `- ${r}`).join('\n')
      : '- Backend load limits; mitigation: exponential backoff';

    return `# ${doc.title} (${doc.id})
**Status:** ${(doc.status || 'draft').toUpperCase()} | **Version:** ${doc.version || '1.0.0'} | **Target:** ${doc.target_release || 'Q2 2026'}  
**Author:** ${doc.author || 'CrewAI PRD Generator Agent (Agent 1)'}  
**Last Updated:** ${doc.updated_at || new Date().toISOString().split('T')[0]}

---

## 1. Executive Summary
${doc.executive_summary}

---

## 2. Problem Statement
${pStatement}

---

## 3. Business Objectives
${objs}

---

## 4. Target User Personas
${(doc.personas || []).map(p => `### ${p.name} - ${p.role} (${p.company_tier})
- **Pain Point:** ${p.pain_point}
- **Primary Goal:** ${p.goal}`).join('\n\n')}

---

## 5. Functional Requirements
${(doc.functional_requirements || []).map(fr => `### [${fr.priority}] ${fr.id}: ${fr.title}
${fr.description}`).join('\n\n')}

---

## 6. Non-Functional & Security Requirements
${(doc.non_functional_requirements || doc.non_functional || []).map(nf => `- ${nf}`).join('\n')}

---

## 7. Scope Boundaries
### In Scope:
${inScope}

### Out of Scope:
${outScope}

---

## 8. User Needs
${(doc.user_needs || []).map(un => `- ${un}`).join('\n')}

---

## 9. Success Metrics (KPIs)
${metrics}

---

## 10. Risks & Technical Dependencies
${risks}

---

## 11. Agile User Stories & Acceptance Criteria (Agent 2)
${(doc.user_stories || []).map(us => `### ${us.id}: ${us.user_story || `As a ${us.as_a}, I want ${us.i_want}, so that ${us.so_that}.`}
#### Given-When-Then Acceptance Criteria:
${(us.acceptance_criteria || []).map(ac => `- ${ac}`).join('\n')}
${us.test_scenarios && us.test_scenarios.length > 0 ? `#### Test Scenarios:\n${us.test_scenarios.map(ts => `- ${ts}`).join('\n')}` : ''}
${us.edge_cases && us.edge_cases.length > 0 ? `#### Edge Cases:\n${us.edge_cases.map(ec => `- ${ec}`).join('\n')}` : ''}`).join('\n\n')}
`;
  };

  const handleCopyMarkdown = () => {
    if (!currentPRD) return;
    navigator.clipboard.writeText(generateMarkdownString(editableDoc || currentPRD));
    setCopyToast(true);
    setTimeout(() => setCopyToast(false), 3000);
  };

  const handleDownloadMarkdown = () => {
    if (!currentPRD) return;
    const text = generateMarkdownString(editableDoc || currentPRD);
    const blob = new Blob([text], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${currentPRD.id}-${currentPRD.title.toLowerCase().replace(/[^a-z0-9]/g, '-')}.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadJSON = () => {
    if (!currentPRD) return;
    const jsonStr = JSON.stringify(editableDoc || currentPRD, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${currentPRD.id}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSaveToBackend = async () => {
    if (!editableDoc) return;
    setSaveToast(true);
    await api.savePRDToBackend(editableDoc);
    const updated = prds.map(p => p.id === editableDoc.id ? editableDoc : p);
    setPrds(updated);
    api.savePRDs(updated);
    setIsEditing(false);
    setTimeout(() => setSaveToast(false), 3500);
  };

  const handleAIGeneratePRD = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!genTitle.trim()) return;

    setIsGenerating(true);

    try {
      const generated = await api.generatePRDWithAgent1({
        title: genTitle,
        description: genDescription || `Enterprise requirements and user feedback specifications for ${genTitle}`,
        target_audience: genAudience,
      });

      const newPRD: PRDDocument = {
        id: generated.id || `PRD-2026-0${prds.length + 1}`,
        feature_id: `FEAT-${Math.floor(100 + Math.random() * 900)}`,
        title: generated.title || `PRD: ${genTitle}`,
        version: generated.version || '1.0.0',
        status: (generated.status as any) || 'draft',
        target_release: genTarget,
        author: generated.author || 'CrewAI PRD Generation Agent (Agent 1)',
        executive_summary: generated.executive_summary || `Specifications for ${genTitle}`,
        problem_statement: generated.problem_statement || `Customers experience blockers with ${genTitle}`,
        objectives: generated.objectives || ['Deliver high-reliability execution', 'Improve user CSAT by +25%'],
        target_audience: generated.target_audience || [],
        personas: (generated.target_audience || []).map((ta: any) => ({
          name: typeof ta === 'string' ? ta : (ta.persona || 'Target User'),
          role: typeof ta === 'string' ? 'User' : (ta.role || 'Practitioner'),
          company_tier: 'Enterprise',
          pain_point: typeof ta === 'string' ? `Blockers with ${genTitle}` : (ta.pain_point || 'Manual steps'),
          goal: typeof ta === 'string' ? 'Streamlined workflows' : (ta.desired_outcome || 'Full automation')
        })),
        functional_requirements: (generated.functional_requirements || []).map((fr: any, idx: number) => ({
          id: fr.id || `FR-0${idx + 1}`,
          title: fr.title || `Requirement ${idx + 1}`,
          description: fr.description || `Functional scope for ${genTitle}`,
          priority: fr.priority || 'P0'
        })),
        non_functional: generated.non_functional_requirements || generated.non_functional || [
          'Sub-second query response time at 99th percentile.',
          'Enterprise SOC2 compliance and end-to-end token encryption.'
        ],
        non_functional_requirements: generated.non_functional_requirements || [
          'Sub-second query response time at 99th percentile.',
          'Enterprise SOC2 compliance and end-to-end token encryption.'
        ],
        scope: generated.scope || {
          in_scope: [`Core workflow implementation for ${genTitle}`, 'MongoDB Atlas persistence and state sync'],
          out_of_scope: ['Legacy on-premise hardware connectors']
        },
        user_needs: generated.user_needs || [
          'Immediate status transparency and zero unhandled errors',
          'Self-service execution with fast turnarounds'
        ],
        success_metrics: generated.success_metrics || [
          '90%+ adoption among enterprise accounts within 60 days',
          '40% reduction in support tickets'
        ],
        risks_and_dependencies: generated.risks_and_dependencies || [
          'Backend rate-limiting; mitigation: exponential backoff retries'
        ],
        user_stories: (generated.user_stories || []).length > 0
          ? generated.user_stories.map((us: any, idx: number) => ({
              id: us.id || `US-0${idx + 1}`,
              as_a: us.as_a || 'Product Team Member',
              i_want: us.i_want || `to utilize ${genTitle}`,
              so_that: us.so_that || 'I can work efficiently',
              user_story: us.user_story || `As a ${us.as_a || 'user'}, I want ${us.i_want || genTitle}, so that ${us.so_that || 'I work efficiently'}.`,
              acceptance_criteria: Array.isArray(us.acceptance_criteria) ? us.acceptance_criteria : [
                `Given authenticated session, when executing ${genTitle}, then complete with 200 OK.`
              ]
            }))
          : [
              {
                id: 'US-01',
                as_a: 'Enterprise Product Manager',
                i_want: `to configure and monitor ${genTitle} from my unified dashboard`,
                so_that: 'we can resolve customer blockers and protect revenue',
                user_story: `As an Enterprise Product Manager, I want to configure and monitor ${genTitle} from my unified dashboard, so that we can resolve customer blockers and protect revenue.`,
                acceptance_criteria: [
                  `Given authenticated credentials, when ${genTitle} is triggered, then processing starts within 500ms.`,
                  'Given invalid inputs, then actionable inline error guidance is returned.'
                ],
                test_scenarios: [
                  'Positive: Clean execution with verified output.',
                  'Negative: Network failure prompts auto-save and retry dialog.'
                ]
              }
            ],
        edge_cases: generated.edge_cases || [
          'Network timeout during execution: automatic retry with local state cache.',
          'Concurrent user edits: last-write-wins with audit log tracking.'
        ],
        created_at: new Date().toISOString().split('T')[0],
        updated_at: new Date().toISOString().split('T')[0],
        generated_by: 'CrewAI PRD Generation Agent (Agent 1)'
      };

      // Save to MongoDB
      await api.savePRDToBackend(newPRD);

      const updated = [newPRD, ...prds];
      setPrds(updated);
      api.savePRDs(updated);
      setSelectedId(newPRD.id);
      setIsGenerating(false);
      setIsGenerateModalOpen(false);
      setGenTitle('');
      setGenDescription('');
    } catch (err: any) {
      alert(`⚠️ Backend Server Offline: PRD Generation requires the FastAPI backend server running on http://127.0.0.1:8000. (${err.message})`);
      setIsGenerating(false);
    }
  };

  const handleGenerateUserStoriesWithAgent2 = async () => {
    if (!currentPRD) return;
    setIsGeneratingStories(true);

    try {
      const summaryText = `${currentPRD.title}. Problem: ${currentPRD.problem_statement || currentPRD.executive_summary}. Objectives: ${(currentPRD.objectives || []).join('; ')}`;
      const result = await api.generateUserStoriesWithAgent2({
        feature_title: currentPRD.title,
        description: summaryText,
        acceptance_format: 'given_when_then',
      });

      const rawStories = result.user_stories || [];
      const formattedStories: UserStory[] = rawStories.map((s: any, idx: number) => ({
        id: s.id || `US-0${idx + 1}`,
        as_a: s.as_a || 'user',
        i_want: s.i_want || 'to execute functionality',
        so_that: s.so_that || 'I achieve business goals',
        user_story: s.user_story || `As a ${s.as_a}, I want ${s.i_want}, so that ${s.so_that}.`,
        acceptance_criteria: s.acceptance_criteria || [
          `Given user is authorized, when they perform action, then receive expected result.`
        ],
        functional_requirements: s.functional_requirements || [],
        edge_cases: s.edge_cases || [],
        validation_rules: s.validation_rules || [],
        test_scenarios: s.test_scenarios || []
      }));

      // Update current PRD with Agent 2's stories
      const updatedPRD: PRDDocument = {
        ...(editableDoc || currentPRD),
        user_stories: formattedStories,
        updated_at: new Date().toISOString().split('T')[0]
      };

      setEditableDoc(updatedPRD);
      await api.savePRDToBackend(updatedPRD);
      await api.saveUserStoriesToBackend({
        feature_title: currentPRD.title,
        prd_id: currentPRD.id,
        user_stories: formattedStories
      });

      const updatedPrds = prds.map(p => p.id === updatedPRD.id ? updatedPRD : p);
      setPrds(updatedPrds);
      api.savePRDs(updatedPrds);

      setActiveTab('stories');
      setIsGeneratingStories(false);
      setIsStoryModalOpen(false);
      setSaveToast(true);
      setTimeout(() => setSaveToast(false), 3500);
    } catch (err: any) {
      alert(`⚠️ Backend Server Offline: User Story Generation requires the FastAPI backend server running on http://127.0.0.1:8000. (${err.message})`);
      setIsGeneratingStories(false);
    }
  };

  const docToRender = editableDoc || currentPRD;

  return (
    <div className="page-wrapper">
      {/* Toast Alert */}
      {saveToast && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '24px',
          zIndex: 9999,
          background: '#064e3b',
          color: '#ecfdf5',
          border: '1px solid #059669',
          padding: '12px 20px',
          borderRadius: '8px',
          boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
          fontSize: '0.88rem',
          display: 'flex',
          alignItems: 'center',
          gap: '10px'
        }}>
          <CheckCircle2 size={18} color="#34d399" />
          <span>PRD successfully saved to MongoDB Atlas!</span>
        </div>
      )}

      {/* ── Top Neo-Brutalist Cockpit Banner ── */}
      <div style={{
        background: 'var(--bg-card, #ffffff)',
        border: '2.5px solid var(--border-color, #121212)',
        borderRadius: '14px',
        padding: '24px 28px',
        boxShadow: '4px 4px 0px var(--border-color, #121212)',
        marginBottom: '24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '20px'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px', flexWrap: 'wrap' }}>
            <span className="retro-sticker-orange" style={{ transform: 'rotate(-1deg)' }}>
              11 STRUCTURED SECTIONS
            </span>
            <span className="retro-sticker-yellow" style={{ transform: 'rotate(1deg)' }}>
              CREWAI AGENTS 1 & 2
            </span>
            <span style={{
              fontFamily: 'Space Mono, monospace',
              fontSize: '0.72rem',
              color: 'var(--text-secondary, #64748b)',
              fontWeight: 700
            }}>
              {prds.length} AUTHORED PRDS
            </span>
          </div>

          <h1 className="font-bebas" style={{
            fontSize: 'clamp(2.2rem, 3.8vw, 3.2rem)',
            letterSpacing: '0.04em',
            color: 'var(--text-main, #121212)',
            margin: '0 0 6px 0',
            lineHeight: 1
          }}>
            PRD STUDIO & GHERKIN BDD STORIES
          </h1>
          <p style={{
            margin: 0,
            fontSize: '0.88rem',
            color: 'var(--text-secondary, #4b5563)',
            maxWidth: '750px',
            lineHeight: 1.5,
            fontWeight: 500
          }}>
            Autonomous multi-agent requirement authoring: 11-section structured PRDs and INVEST-compliant user stories with Given-When-Then BDD acceptance criteria.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <button
            className="retro-btn-brutalist"
            onClick={handleCopyMarkdown}
            title="Copy full markdown PRD"
            style={{
              background: 'var(--bg-card, #ffffff)',
              color: 'var(--text-main, #121212)',
              padding: '8px 14px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <Copy size={15} />
            <span className="font-bebas" style={{ letterSpacing: '0.04em', fontSize: '0.95rem' }}>
              {copyToast ? 'COPIED!' : 'COPY MARKDOWN'}
            </span>
          </button>

          <button
            className="retro-btn-brutalist"
            onClick={handleDownloadMarkdown}
            title="Download as .md file"
            style={{
              background: 'var(--bg-card, #ffffff)',
              color: 'var(--text-main, #121212)',
              padding: '8px 14px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <Download size={15} />
            <span className="font-bebas" style={{ letterSpacing: '0.04em', fontSize: '0.95rem' }}>
              EXPORT .MD
            </span>
          </button>

          <button
            className="retro-btn-brutalist"
            onClick={handleDownloadJSON}
            title="Download as JSON schema"
            style={{
              background: 'var(--bg-card, #ffffff)',
              color: 'var(--text-main, #121212)',
              padding: '8px 14px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <FileCode size={15} />
            <span className="font-bebas" style={{ letterSpacing: '0.04em', fontSize: '0.95rem' }}>
              EXPORT JSON
            </span>
          </button>

          <button
            className="retro-btn-brutalist"
            onClick={() => setIsGenerateModalOpen(true)}
            style={{
              background: '#B8F065',
              color: '#0a0d14',
              padding: '10px 18px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontWeight: 900
            }}
          >
            <Sparkles size={16} />
            <span className="font-bebas" style={{ letterSpacing: '0.04em', fontSize: '1rem' }}>
              GENERATE PRD WITH AGENT 1
            </span>
          </button>
        </div>
      </div>

      {/* Main Studio Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '24px', alignItems: 'flex-start' }}>
        
        {/* Left: PRD Documents Sidebar */}
        <div className="ref-card" style={{
          background: 'var(--bg-card, #ffffff)',
          border: '2.5px solid var(--border-color, #121212)',
          borderRadius: '14px',
          boxShadow: '4px 4px 0px var(--border-color, #121212)',
          padding: '18px'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '14px',
            paddingBottom: '10px',
            borderBottom: '2px solid var(--border-color, #121212)'
          }}>
            <span className="font-bebas" style={{ fontSize: '1.1rem', letterSpacing: '0.04em', color: 'var(--text-main, #121212)' }}>
              AUTHORED PRDS ({prds.length})
            </span>
            <button 
              className="retro-btn-brutalist" 
              onClick={() => setIsGenerateModalOpen(true)}
              title="Create new PRD"
              style={{
                padding: '4px 8px',
                background: '#B8F065',
                color: '#0a0d14',
                boxShadow: '1.5px 1.5px 0px var(--border-color, #121212)'
              }}
            >
              <Plus size={14} />
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {prds.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '24px 8px', color: 'var(--text-secondary, #64748b)', fontSize: '0.82rem', fontFamily: 'Space Mono, monospace' }}>
                No PRDs stored in database yet.<br />Click <strong>"GENERATE PRD"</strong> to author one.
              </div>
            ) : prds.map(doc => {
              const isSelected = doc.id === docToRender?.id;
              return (
                <button
                  key={doc.id}
                  onClick={() => {
                    setSelectedId(doc.id);
                    setIsEditing(false);
                  }}
                  className="retro-btn-brutalist"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px',
                    padding: '12px 14px',
                    borderRadius: '8px',
                    background: isSelected ? '#B8F065' : 'var(--bg-surface, #f8fafc)',
                    color: isSelected ? '#0a0d14' : 'var(--text-main, #121212)',
                    border: '2px solid var(--border-color, #121212)',
                    boxShadow: isSelected ? '2px 2px 0px var(--border-color, #121212)' : '1px 1px 0px var(--border-color, #121212)',
                    cursor: 'pointer',
                    textAlign: 'left'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                    <span style={{ fontFamily: 'Space Mono, monospace', fontWeight: 900, fontSize: '0.74rem' }}>{doc.id}</span>
                    <span style={{
                      fontFamily: 'Space Mono, monospace',
                      fontSize: '0.66rem',
                      fontWeight: 800,
                      padding: '2px 6px',
                      borderRadius: '4px',
                      border: '1px solid var(--border-color, #121212)',
                      background: doc.status === 'approved' ? '#10b981' : doc.status === 'in_review' ? '#f59e0b' : '#3b82f6',
                      color: '#ffffff'
                    }}>
                      {(doc.status || 'draft').toUpperCase()}
                    </span>
                  </div>
                  <span className="font-bebas" style={{ fontSize: '1.05rem', letterSpacing: '0.03em', lineHeight: 1.2, margin: '2px 0' }}>
                    {doc.title}
                  </span>
                  <span style={{ fontSize: '0.7rem', color: isSelected ? '#0a0d14' : 'var(--text-secondary, #64748b)', fontFamily: 'Space Mono, monospace' }}>
                    Release: {doc.target_release || 'Q2 2026'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: PRD Document Viewer & Editor */}
        {docToRender ? (
          <div className="ref-card" style={{
            background: 'var(--bg-card, #ffffff)',
            border: '2.5px solid var(--border-color, #121212)',
            borderRadius: '14px',
            boxShadow: '4px 4px 0px var(--border-color, #121212)',
            padding: '24px'
          }}>
            {/* PRD Header Bar */}
            <div style={{
              borderBottom: '2px solid var(--border-color, #121212)',
              paddingBottom: '16px',
              marginBottom: '20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              flexWrap: 'wrap',
              gap: '12px'
            }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                  <span style={{
                    fontFamily: 'Space Mono, monospace',
                    fontWeight: 900,
                    fontSize: '0.82rem',
                    background: 'var(--bg-surface, #f8fafc)',
                    border: '1.5px solid var(--border-color, #121212)',
                    padding: '2px 8px',
                    borderRadius: '4px'
                  }}>
                    {docToRender.id}
                  </span>
                  <span className="retro-sticker-yellow" style={{ fontSize: '0.68rem', padding: '2px 8px' }}>
                    VERSION {docToRender.version || '1.0.0'}
                  </span>
                  <span style={{
                    fontFamily: 'Space Mono, monospace',
                    fontSize: '0.7rem',
                    fontWeight: 900,
                    padding: '2px 8px',
                    borderRadius: '4px',
                    border: '1.5px solid var(--border-color, #121212)',
                    background: docToRender.status === 'approved' ? '#10b981' : docToRender.status === 'in_review' ? '#f59e0b' : '#3b82f6',
                    color: '#ffffff'
                  }}>
                    {(docToRender.status || 'draft').toUpperCase()}
                  </span>
                </div>
                <h2 className="font-bebas" style={{ fontSize: '1.75rem', letterSpacing: '0.04em', margin: '4px 0 6px', color: 'var(--text-main, #121212)' }}>
                  {docToRender.title}
                </h2>
                <div style={{ display: 'flex', gap: '14px', fontSize: '0.78rem', color: 'var(--text-secondary, #64748b)', fontFamily: 'Space Mono, monospace' }}>
                  <span><b>AUTHOR:</b> {docToRender.author || 'Agent 1 (PRD Architect)'}</span>
                  <span>•</span>
                  <span><b>TARGET:</b> {docToRender.target_release || 'Q2 2026'}</span>
                  <span>•</span>
                  <span><b>UPDATED:</b> {docToRender.updated_at || 'Just now'}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <button 
                  className="retro-btn-brutalist"
                  onClick={() => setIsStoryModalOpen(true)}
                  style={{
                    background: '#60a5fa',
                    color: '#ffffff',
                    padding: '8px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                  title="Generate Given-When-Then User Stories with Agent 2"
                >
                  <ListCheck size={14} />
                  <span className="font-bebas" style={{ letterSpacing: '0.04em', fontSize: '0.9rem' }}>AGENT 2: STORIES</span>
                </button>

                {isEditing ? (
                  <button
                    className="retro-btn-brutalist"
                    onClick={handleSaveToBackend}
                    style={{
                      background: '#B8F065',
                      color: '#0a0d14',
                      padding: '8px 14px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                  >
                    <Save size={14} />
                    <span className="font-bebas" style={{ letterSpacing: '0.04em', fontSize: '0.9rem' }}>SAVE CHANGES</span>
                  </button>
                ) : (
                  <button
                    className="retro-btn-brutalist"
                    onClick={() => setIsEditing(true)}
                    style={{
                      background: 'var(--bg-card, #ffffff)',
                      color: 'var(--text-main, #121212)',
                      padding: '8px 14px'
                    }}
                  >
                    <span className="font-bebas" style={{ letterSpacing: '0.04em', fontSize: '0.9rem' }}>EDIT DOCUMENT</span>
                  </button>
                )}
              </div>
            </div>

            {/* 11-Section Sub-Navigation Tabs */}
            <div style={{
              display: 'flex',
              gap: '8px',
              borderBottom: '2px solid var(--border-color, #121212)',
              paddingBottom: '12px',
              marginBottom: '20px',
              overflowX: 'auto'
            }}>
              <button
                className="retro-btn-brutalist"
                onClick={() => setActiveTab('summary')}
                style={{
                  background: activeTab === 'summary' ? '#E85A37' : 'var(--bg-surface, #f8fafc)',
                  color: activeTab === 'summary' ? '#ffffff' : 'var(--text-main, #121212)',
                  padding: '6px 12px',
                  fontSize: '0.82rem'
                }}
              >
                <span className="font-bebas" style={{ letterSpacing: '0.03em' }}>1. EXECUTIVE SUMMARY</span>
              </button>
              <button
                className="retro-btn-brutalist"
                onClick={() => setActiveTab('scope_objectives')}
                style={{
                  background: activeTab === 'scope_objectives' ? '#E85A37' : 'var(--bg-surface, #f8fafc)',
                  color: activeTab === 'scope_objectives' ? '#ffffff' : 'var(--text-main, #121212)',
                  padding: '6px 12px',
                  fontSize: '0.82rem'
                }}
              >
                <span className="font-bebas" style={{ letterSpacing: '0.03em' }}>2. SCOPE & OBJECTIVES</span>
              </button>
              <button
                className="retro-btn-brutalist"
                onClick={() => setActiveTab('functional')}
                style={{
                  background: activeTab === 'functional' ? '#E85A37' : 'var(--bg-surface, #f8fafc)',
                  color: activeTab === 'functional' ? '#ffffff' : 'var(--text-main, #121212)',
                  padding: '6px 12px',
                  fontSize: '0.82rem'
                }}
              >
                <span className="font-bebas" style={{ letterSpacing: '0.03em' }}>3. FUNCTIONAL ({(docToRender.functional_requirements || []).length})</span>
              </button>
              <button
                className="retro-btn-brutalist"
                onClick={() => setActiveTab('nonfunctional')}
                style={{
                  background: activeTab === 'nonfunctional' ? '#E85A37' : 'var(--bg-surface, #f8fafc)',
                  color: activeTab === 'nonfunctional' ? '#ffffff' : 'var(--text-main, #121212)',
                  padding: '6px 12px',
                  fontSize: '0.82rem'
                }}
              >
                <span className="font-bebas" style={{ letterSpacing: '0.03em' }}>4. NON-FUNCTIONAL</span>
              </button>
              <button
                className="retro-btn-brutalist"
                onClick={() => setActiveTab('metrics_risks')}
                style={{
                  background: activeTab === 'metrics_risks' ? '#E85A37' : 'var(--bg-surface, #f8fafc)',
                  color: activeTab === 'metrics_risks' ? '#ffffff' : 'var(--text-main, #121212)',
                  padding: '6px 12px',
                  fontSize: '0.82rem'
                }}
              >
                <span className="font-bebas" style={{ letterSpacing: '0.03em' }}>5. KPIS & RISKS</span>
              </button>
              <button
                className="retro-btn-brutalist"
                onClick={() => setActiveTab('stories')}
                style={{
                  background: activeTab === 'stories' ? '#E85A37' : 'var(--bg-surface, #f8fafc)',
                  color: activeTab === 'stories' ? '#ffffff' : 'var(--text-main, #121212)',
                  padding: '6px 12px',
                  fontSize: '0.82rem'
                }}
              >
                <span className="font-bebas" style={{ letterSpacing: '0.03em' }}>6. USER STORIES & BDD ({(docToRender.user_stories || []).length})</span>
              </button>
              <button
                className={`btn btn-sm ${activeTab === 'markdown' ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setActiveTab('markdown')}
              >
                7. Markdown Spec
              </button>
            </div>

            {/* TAB 1: Executive Summary & Problem Statement */}
            {activeTab === 'summary' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div>
                  <h4 style={{ fontSize: '0.92rem', fontWeight: 600, marginBottom: '6px', color: 'var(--accent-light)' }}>
                    1. Executive Summary
                  </h4>
                  {isEditing ? (
                    <textarea
                      className="input-text"
                      rows={4}
                      value={editableDoc?.executive_summary || ''}
                      onChange={e => setEditableDoc(prev => prev ? { ...prev, executive_summary: e.target.value } : null)}
                      style={{ width: '100%', fontSize: '0.88rem', padding: '12px' }}
                    />
                  ) : (
                    <p style={{ fontSize: '0.9rem', lineHeight: 1.7, color: 'var(--text-main)', background: 'var(--bg-surface)', padding: '16px', borderRadius: 'var(--radius-md)' }}>
                      {docToRender.executive_summary}
                    </p>
                  )}
                </div>

                <div>
                  <h4 style={{ fontSize: '0.92rem', fontWeight: 600, marginBottom: '6px', color: 'var(--accent-light)' }}>
                    2. Problem Statement
                  </h4>
                  {isEditing ? (
                    <textarea
                      className="input-text"
                      rows={3}
                      value={editableDoc?.problem_statement || ''}
                      onChange={e => setEditableDoc(prev => prev ? { ...prev, problem_statement: e.target.value } : null)}
                      style={{ width: '100%', fontSize: '0.88rem', padding: '12px' }}
                    />
                  ) : (
                    <p style={{ fontSize: '0.88rem', lineHeight: 1.6, color: 'var(--text-secondary)', background: 'var(--bg-surface)', padding: '14px', borderRadius: 'var(--radius-md)' }}>
                      {docToRender.problem_statement || docToRender.executive_summary}
                    </p>
                  )}
                </div>

                {/* Target User Personas */}
                <div>
                  <h4 style={{ fontSize: '0.92rem', fontWeight: 600, marginBottom: '10px', color: 'var(--accent-light)' }}>
                    3. Target Audience & Personas
                  </h4>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
                    {(docToRender.personas || []).map((persona, idx) => (
                      <div key={idx} style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: '14px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                          <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(99, 102, 241, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#818cf8' }}>
                            <User size={16} />
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{persona.name}</div>
                            <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{persona.role} • {persona.company_tier}</div>
                          </div>
                        </div>
                        <div style={{ fontSize: '0.82rem', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          <div><span style={{ color: '#f43f5e', fontWeight: 600 }}>Pain Point:</span> {persona.pain_point}</div>
                          <div><span style={{ color: '#10b981', fontWeight: 600 }}>Goal:</span> {persona.goal}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: Scope Boundaries & Business Objectives */}
            {activeTab === 'scope_objectives' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div>
                  <h4 style={{ fontSize: '0.92rem', fontWeight: 600, marginBottom: '8px', color: 'var(--accent-light)' }}>
                    Business Objectives
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {(docToRender.objectives || [
                      'Eliminate customer friction in core workflow',
                      'Maintain sub-2s execution latency under peak load',
                      'Drive +20% quarterly customer retention'
                    ]).map((obj, idx) => (
                      <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '0.88rem', background: 'var(--bg-surface)', padding: '10px 14px', borderRadius: 'var(--radius-md)' }}>
                        <Target size={16} color="#6366f1" style={{ marginTop: '2px', flexShrink: 0 }} />
                        <span>{obj}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div style={{ background: 'var(--bg-surface)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                    <h5 style={{ color: '#10b981', fontWeight: 600, fontSize: '0.86rem', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <CheckCircle2 size={16} /> In-Scope
                    </h5>
                    <ul style={{ paddingLeft: '18px', fontSize: '0.84rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {(docToRender.scope?.in_scope || [
                        'End-to-end user configuration interface',
                        'Real-time status updates and execution telemetry',
                        'Persistent audit logs in MongoDB Atlas'
                      ]).map((item, idx) => <li key={idx}>{item}</li>)}
                    </ul>
                  </div>

                  <div style={{ background: 'var(--bg-surface)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid rgba(244, 63, 94, 0.2)' }}>
                    <h5 style={{ color: '#f43f5e', fontWeight: 600, fontSize: '0.86rem', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <AlertTriangle size={16} /> Out-of-Scope
                    </h5>
                    <ul style={{ paddingLeft: '18px', fontSize: '0.84rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {(docToRender.scope?.out_of_scope || [
                        'Legacy on-premise hardware bridges',
                        'Custom non-standard third party export drivers'
                      ]).map((item, idx) => <li key={idx}>{item}</li>)}
                    </ul>
                  </div>
                </div>

                {/* User Needs */}
                <div>
                  <h4 style={{ fontSize: '0.92rem', fontWeight: 600, marginBottom: '8px', color: 'var(--accent-light)' }}>
                    Key User Needs
                  </h4>
                  <ul style={{ paddingLeft: '18px', fontSize: '0.86rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {(docToRender.user_needs || [
                      'Need for transparent visibility and instant validation on inputs',
                      'Need for self-service recovery from transient errors',
                      'Need to avoid repeated manual data entry'
                    ]).map((un, idx) => <li key={idx}>{un}</li>)}
                  </ul>
                </div>
              </div>
            )}

            {/* TAB 3: Functional Requirements */}
            {activeTab === 'functional' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {(docToRender.functional_requirements || []).map((req, idx) => (
                  <div key={req.id || idx} style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span className="mono-id">{req.id}</span>
                        <span style={{ fontWeight: 600, fontSize: '0.92rem' }}>{req.title}</span>
                      </div>
                      <span className={`pill ${req.priority === 'P0' ? 'pill-negative' : req.priority === 'P1' ? 'pill-neutral' : 'pill-starter'}`}>
                        Priority {req.priority}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                      {req.description}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* TAB 4: Non-Functional & Security Requirements */}
            {activeTab === 'nonfunctional' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ background: 'var(--bg-surface)', padding: '18px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', color: '#10b981' }}>
                    <ShieldCheck size={18} />
                    <span style={{ fontWeight: 600, fontSize: '0.94rem' }}>Performance, SLA & Security Requirements</span>
                  </div>
                  <ul style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                    {(docToRender.non_functional_requirements || docToRender.non_functional || [
                      'Performance: P95 API response latency < 800ms under standard operational load.',
                      'Security: Strict RBAC enforcement and token-based authentication on all routes.',
                      'Reliability: 99.9% uptime SLA with automated exponential retry mechanisms.',
                      'Accessibility: WCAG 2.1 AA compliant typography and high-contrast color palette.'
                    ]).map((nf, idx) => (
                      <li key={idx}>{nf}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* TAB 5: Success Metrics & Risks */}
            {activeTab === 'metrics_risks' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div style={{ background: 'var(--bg-surface)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', color: '#6366f1' }}>
                    <BarChart3 size={18} />
                    <span style={{ fontWeight: 600, fontSize: '0.92rem' }}>Success Metrics & Target KPIs</span>
                  </div>
                  <ul style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                    {(docToRender.success_metrics || [
                      'Achieve >85% adoption across enterprise customer tier within 60 days of general availability.',
                      'Reduce related customer escalation tickets by at least 40% quarter-over-quarter.',
                      'Maintain workflow satisfaction CSAT score above 4.5/5.0.'
                    ]).map((metric, idx) => (
                      <li key={idx}>{metric}</li>
                    ))}
                  </ul>
                </div>

                <div style={{ background: 'var(--bg-surface)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid rgba(245, 158, 11, 0.3)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', color: '#f59e0b' }}>
                    <AlertTriangle size={18} />
                    <span style={{ fontWeight: 600, fontSize: '0.92rem' }}>Risks, Assumptions & Technical Dependencies</span>
                  </div>
                  <ul style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                    {(docToRender.risks_and_dependencies || [
                      'Inference Rate Limits: GroqCloud quota constraints during bulk spikes; mitigated via exponential backoff.',
                      'Database Availability: Dependent on MongoDB Atlas replica connectivity.',
                      'Change Management: End-user resistance mitigated via inline guides and empty states.'
                    ]).map((risk, idx) => (
                      <li key={idx}>{risk}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* TAB 6: User Stories & Acceptance Criteria (Agent 2) */}
            {activeTab === 'stories' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(99, 102, 241, 0.08)', padding: '12px 16px', borderRadius: 'var(--radius-md)', border: '1px solid rgba(99, 102, 241, 0.2)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Sparkles size={16} color="#818cf8" />
                    <span style={{ fontSize: '0.86rem', fontWeight: 600, color: '#818cf8' }}>
                      Agent 2: User Story & BDD Acceptance Criteria Generator
                    </span>
                  </div>
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={handleGenerateUserStoriesWithAgent2}
                    disabled={isGeneratingStories}
                  >
                    <RotateCw size={13} className={isGeneratingStories ? 'indicator-dot pulse' : ''} />
                    <span>{isGeneratingStories ? 'Agent 2 Generating...' : 'Regenerate Stories with Agent 2'}</span>
                  </button>
                </div>

                {(docToRender.user_stories || []).length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '36px', color: 'var(--text-muted)' }}>
                    No user stories generated for this PRD yet.<br />
                    Click <strong>"Regenerate Stories with Agent 2"</strong> above.
                  </div>
                ) : (
                  docToRender.user_stories.map((story, sIdx) => (
                    <div key={story.id || sIdx} style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: '18px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                        <span className="mono-id" style={{ fontSize: '0.8rem' }}>{story.id}</span>
                        <span className="pill pill-pro" style={{ fontSize: '0.72rem' }}>INVEST Compliant</span>
                      </div>

                      {/* Standard User Story Format */}
                      <p style={{ fontSize: '0.94rem', fontWeight: 600, color: 'var(--text-main)', lineHeight: 1.6, background: 'var(--bg-card)', padding: '12px', borderRadius: 'var(--radius-sm)', borderLeft: '4px solid #6366f1' }}>
                        {story.user_story || `As a ${story.as_a}, I want ${story.i_want}, so that ${story.so_that}.`}
                      </p>

                      {/* Given-When-Then Acceptance Criteria */}
                      <div style={{ marginTop: '14px' }}>
                        <span style={{ fontSize: '0.74rem', textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--accent-light)', fontWeight: 700 }}>
                          Given-When-Then BDD Acceptance Criteria
                        </span>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '8px' }}>
                          {(story.acceptance_criteria || []).map((crit, cIdx) => (
                            <div key={cIdx} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                              <CheckCircle2 size={15} style={{ color: '#10b981', marginTop: '2px', flexShrink: 0 }} />
                              <span>{crit}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Test Scenarios & Edge Cases if present */}
                      {story.test_scenarios && story.test_scenarios.length > 0 && (
                        <div style={{ marginTop: '12px', paddingTop: '10px', borderTop: '1px solid var(--border-subtle)' }}>
                          <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 600 }}>
                            Test Scenarios (Positive / Negative / Boundary)
                          </span>
                          <ul style={{ paddingLeft: '18px', fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            {story.test_scenarios.map((ts, idx) => <li key={idx}>{ts}</li>)}
                          </ul>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {/* TAB 7: Raw Markdown Export */}
            {activeTab === 'markdown' && (
              <div style={{ position: 'relative' }}>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginBottom: '10px' }}>
                  <button className="btn btn-secondary btn-sm" onClick={handleCopyMarkdown}>
                    <Copy size={13} />
                    <span>Copy Markdown</span>
                  </button>
                  <button className="btn btn-secondary btn-sm" onClick={handleDownloadMarkdown}>
                    <Download size={13} />
                    <span>Download .md</span>
                  </button>
                </div>
                <pre style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  padding: '18px',
                  fontSize: '0.82rem',
                  color: 'var(--text-secondary)',
                  overflowX: 'auto',
                  lineHeight: 1.6,
                  maxHeight: '600px'
                }}>
                  {generateMarkdownString(docToRender)}
                </pre>
              </div>
            )}
          </div>
        ) : (
          <div className="card" style={{ textAlign: 'center', padding: '64px 24px', color: 'var(--text-muted)' }}>
            <Sparkles size={40} color="#6366f1" style={{ margin: '0 auto 16px', opacity: 0.8 }} />
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, margin: '0 0 8px', color: 'var(--text-main)' }}>
              No PRD Documents Yet
            </h3>
            <p style={{ margin: '0 auto 20px', fontSize: '0.88rem', color: 'var(--text-secondary)', maxWidth: '480px', lineHeight: 1.5 }}>
              Click <strong>"Generate PRD with Agent 1"</strong> to author a complete 11-section specification with AI.
            </p>
            <button className="btn btn-primary" onClick={() => setIsGenerateModalOpen(true)}>
              <Sparkles size={15} />
              <span>Generate PRD with Agent 1</span>
            </button>
          </div>
        )}
      </div>

      {/* AI Generate PRD Modal (Agent 1) */}
      {isGenerateModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsGenerateModalOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '540px' }}>
            <div style={{ padding: '18px 20px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Sparkles size={18} style={{ color: '#818cf8' }} />
                <h3 style={{ fontSize: '1.05rem', fontWeight: 600 }}>Agent 1: PRD Generation Agent</h3>
              </div>
            </div>

            <form onSubmit={handleAIGeneratePRD} style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                  Product Idea or Feature Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. SAML 2.0 & Okta Enterprise SSO Integration"
                  className="input-text"
                  value={genTitle}
                  onChange={e => setGenTitle(e.target.value)}
                  style={{ paddingLeft: '12px' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                  Problem Description & Context
                </label>
                <textarea
                  rows={3}
                  placeholder="Describe the customer pain point or feature requirements..."
                  className="input-text"
                  value={genDescription}
                  onChange={e => setGenDescription(e.target.value)}
                  style={{ padding: '10px 12px', fontSize: '0.84rem' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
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
                    <option value="Q1 2026 (Current Sprint)">Q1 2026 (Current Sprint)</option>
                    <option value="Q2 2026 (Next Horizon)">Q2 2026 (Next Horizon)</option>
                    <option value="H2 2026 (Later Horizon)">H2 2026 (Later Horizon)</option>
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                    Target Audience
                  </label>
                  <input
                    type="text"
                    className="input-text"
                    value={genAudience}
                    onChange={e => setGenAudience(e.target.value)}
                    style={{ paddingLeft: '12px' }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '12px' }}>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setIsGenerateModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={isGenerating}>
                  <Sparkles size={14} className={isGenerating ? 'indicator-dot pulse' : ''} />
                  <span>{isGenerating ? 'Agent 1 Authoring PRD...' : 'Author PRD with Agent 1'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* User Stories Modal (Agent 2) */}
      {isStoryModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsStoryModalOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '520px' }}>
            <div style={{ padding: '18px 20px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <ListCheck size={18} style={{ color: '#818cf8' }} />
                <h3 style={{ fontSize: '1.05rem', fontWeight: 600 }}>Agent 2: User Story Generator</h3>
              </div>
            </div>

            <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                Agent 2 will convert the current PRD specification <strong>"{currentPRD?.title}"</strong> into multiple INVEST-compliant Agile user stories with Given-When-Then BDD acceptance criteria, edge cases, and test scenarios.
              </p>

              <div style={{ background: 'var(--bg-surface)', padding: '12px', borderRadius: 'var(--radius-sm)', fontSize: '0.82rem' }}>
                <b>Acceptance Format:</b> Given-When-Then (Gherkin BDD)<br />
                <b>Output:</b> As a [user], I want [action], so that [benefit].
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setIsStoryModalOpen(false)}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={handleGenerateUserStoriesWithAgent2}
                  disabled={isGeneratingStories}
                >
                  <Sparkles size={14} className={isGeneratingStories ? 'indicator-dot pulse' : ''} />
                  <span>{isGeneratingStories ? 'Agent 2 Generating Stories...' : 'Generate User Stories'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
