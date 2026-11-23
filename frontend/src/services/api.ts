import { FeedbackItem, ThemeItem, FeatureItem, PRDDocument, MilestoneItem, ProductStrategyReport } from '../types';

const API_BASE_URL = 'http://localhost:8000/api/v1';

class ApiService {
  async checkBackendStatus(): Promise<boolean> {
    try {
      const res = await fetch('http://127.0.0.1:8000/api/v1/health', { method: 'GET', signal: AbortSignal.timeout(1500) });
      return res.ok;
    } catch {
      return false;
    }
  }

  async getAgentsHealth(): Promise<any> {
    try {
      const res = await fetch('http://127.0.0.1:8000/api/v1/agents/health', { method: 'GET', signal: AbortSignal.timeout(2000) });
      if (res.ok) {
        return await res.json();
      }
    } catch {
      // Backend offline
    }
    return null;
  }

  // Get initial feedback items (persisted to localStorage for stateful session interactivity)
  getFeedback(): FeedbackItem[] {
    const cached = localStorage.getItem('copilot_real_feedbacks_v3');
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      } catch {
        // Fallback
      }
    }
    return [];
  }

  saveFeedback(feedbacks: FeedbackItem[]): void {
    localStorage.setItem('copilot_real_feedbacks_v3', JSON.stringify(feedbacks));
  }

  // Themes
  getThemes(): ThemeItem[] {
    const cached = localStorage.getItem('copilot_clean_themes_v1');
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      } catch {
        // Fallback
      }
    }
    return [];
  }

  saveThemes(themes: ThemeItem[]): void {
    localStorage.setItem('copilot_clean_themes_v1', JSON.stringify(themes));
  }

  // Features (RICE Backlog)
  getFeatures(): FeatureItem[] {
    const cached = localStorage.getItem('copilot_clean_features_v1');
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      } catch {
        // Fallback
      }
    }
    return [];
  }

  saveFeatures(features: FeatureItem[]): void {
    localStorage.setItem('copilot_clean_features_v1', JSON.stringify(features));
  }

  // PRD Documents
  getPRDs(): PRDDocument[] {
    const cached = localStorage.getItem('copilot_clean_prds_v1');
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      } catch {
        // Fallback
      }
    }
    return [];
  }

  savePRDs(prds: PRDDocument[]): void {
    localStorage.setItem('copilot_clean_prds_v1', JSON.stringify(prds));
  }

  // Helper to parse CSV string into FeedbackItem array
  parseCSV(content: string): FeedbackItem[] {
    const lines = content.trim().split(/\r?\n/);
    if (lines.length < 2) return [];

    const results: FeedbackItem[] = [];

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      // Handle quotes in CSV
      const regex = /(?:^|,)(?:"([^"]*(?:""[^"]*)*)"|([^",]*))/g;
      const values: string[] = [];
      let match;
      while ((match = regex.exec(line)) !== null) {
        let val = match[1] !== undefined ? match[1].replace(/""/g, '"') : match[2];
        values.push(val.trim());
      }

      if (values.length >= 4) {
        const id = values[0] || `FB-${Math.floor(1000 + Math.random() * 9000)}`;
        const timestamp = values[1] || new Date().toISOString();
        const customer_name = values[2] || 'Anonymous';
        const customer_tier = (values[3] as any) || 'Starter';
        const source = (values[4] as any) || 'Manual';
        const rating = parseInt(values[5], 10) || 3;
        const category = (values[6] as any) || 'Feature Request';
        const sentiment = (values[7] as any) || (rating >= 4 ? 'Positive' : rating <= 2 ? 'Negative' : 'Neutral');
        const feedback_text = values[8] || values.slice(7).join(', ') || 'No content provided';

        results.push({
          feedback_id: id,
          timestamp,
          customer_name,
          customer_tier,
          source,
          rating,
          category,
          sentiment,
          feedback_text
        });
      }
    }

    return results;
  }

  // ── AI Processing Pipeline & Multi-Agent Architecture API ──
  async getPipelineAgents(): Promise<any[]> {
    try {
      const res = await fetch(`${API_BASE_URL}/pipeline/agents`, { signal: AbortSignal.timeout(3000) });
      if (res.ok) {
        const data = await res.json();
        return data.agents || [];
      }
    } catch {
      // Fallback to static actual metadata
    }
    return [
      {
        id: "agent_1",
        name: "Customer Feedback Analyst",
        role: "Senior Customer Feedback Analyst",
        avatar: "🔍",
        color: "#6366f1",
        goal: "Analyse customer feedback tickets, categorize issues, and extract actionable product insights.",
        responsibilities: [
          "Parses unstructured user tickets and reviews",
          "Identifies recurring product complaints and friction points",
          "Categorises feedback into functional domains (Performance, Security, UI, etc.)",
          "Extracts high-signal domain keywords and root causes"
        ],
        framework: "CrewAI Agent",
        tools: ["Text Preprocessing Filter", "Domain Lexicon Classifier", "Entity Keyword Extractor"],
        status: "ready"
      },
      {
        id: "agent_2",
        name: "Sentiment Analysis Agent",
        role: "Lead Sentiment & Urgency Analysis Specialist",
        avatar: "📊",
        color: "#06b6d4",
        goal: "Determine emotional sentiment, quantify satisfaction score, and flag critical customer escalations.",
        responsibilities: [
          "Evaluates emotional valence (-1.0 negative to +1.0 positive)",
          "Detects subtle customer dissatisfaction patterns",
          "Assesses urgency based on customer tier (Enterprise, Pro, Starter)",
          "Flags SLA breaches, compliance blockers, and churn risks"
        ],
        framework: "CrewAI Agent",
        tools: ["Sentiment Scoring Engine", "Urgency Heuristics Evaluator", "Enterprise Tier Weighting"],
        status: "ready"
      },
      {
        id: "agent_3",
        name: "Feature Prioritisation Agent",
        role: "Principal Feature Prioritisation & Impact Strategist",
        avatar: "⚖️",
        color: "#a855f7",
        goal: "Rank product opportunities and feature requests based on business impact, customer demand, and urgency.",
        responsibilities: [
          "Evaluates business impact against engineering complexity",
          "Synthesizes clusters into cohesive product themes",
          "Calculates mathematical RICE scores: (Reach × Impact × Confidence) / Effort",
          "Applies MoSCoW prioritization (Must have, Should have, Could have)"
        ],
        framework: "CrewAI Agent",
        tools: ["RICE Mathematical Scoring Engine", "TF-IDF Cluster Evaluator", "Strategic Impact Matrix"],
        status: "ready"
      },
      {
        id: "agent_4",
        name: "PRD Generator Agent",
        role: "Lead Technical PRD & Specification Architect",
        avatar: "📝",
        color: "#10b981",
        goal: "Produce comprehensive, unambiguous Product Requirement Documents with Agile user stories and acceptance criteria.",
        responsibilities: [
          "Transforms synthesized themes into structured PRD specifications",
          "Drafts Agile user personas and user stories ('As a... I want... So that...')",
          "Defines executable Gherkin acceptance criteria ('Given... When... Then...')",
          "Outlines non-functional constraints, security requirements, and edge cases"
        ],
        framework: "CrewAI Agent",
        tools: ["Agile Story Synthesizer", "Gherkin Acceptance Formatter", "Markdown Spec Generator"],
        status: "ready"
      },
      {
        id: "agent_5",
        name: "Product Roadmap Planner",
        role: "Senior Product Roadmap & Release Planner",
        avatar: "🗺️",
        color: "#f59e0b",
        goal: "Construct structured strategic roadmaps, organize initiatives into phased timelines, and map dependencies.",
        responsibilities: [
          "Organises prioritized features into development phases (Now / Next / Later)",
          "Calculates release quarter targets (e.g. Q1 2026, Q2 2026)",
          "Flags technical blockers and cross-agent dependencies",
          "Validates scope against capacity and sprint deadlines"
        ],
        framework: "CrewAI Agent",
        tools: ["Horizon Phasing Sequencer", "Dependency Graph Resolver", "Milestone Delivery Mapper"],
        status: "ready"
      }
    ];
  }

  async getPipelineArchitecture(): Promise<any> {
    try {
      const res = await fetch(`${API_BASE_URL}/pipeline/architecture`, { signal: AbortSignal.timeout(3000) });
      if (res.ok) {
        return await res.json();
      }
    } catch {
      // Return default
    }
    return null;
  }

  async getPipelineLogs(): Promise<any[]> {
    try {
      const res = await fetch(`${API_BASE_URL}/pipeline/logs`, { signal: AbortSignal.timeout(3000) });
      if (res.ok) {
        const data = await res.json();
        return data.logs || [];
      }
    } catch {
      // Fallback
    }
    return [];
  }

  async runPipelineSynchronous(params: {
    feedback_text: string;
    customer_name?: string;
    customer_tier?: string;
    source?: string;
    rating?: number;
  }): Promise<any> {
    const res = await fetch(`${API_BASE_URL}/pipeline/run`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params)
    });
    if (!res.ok) {
      throw new Error(`Pipeline execution failed: ${res.statusText}`);
    }
    return await res.json();
  }

  getPipelineStreamUrl(params: {
    feedback_text: string;
    customer_name?: string;
    customer_tier?: string;
    rating?: number;
  }): string {
    const query = new URLSearchParams({
      feedback_text: params.feedback_text,
      customer_name: params.customer_name || 'Enterprise Lead',
      customer_tier: params.customer_tier || 'Enterprise',
      rating: String(params.rating || 2)
    });
    return `${API_BASE_URL}/pipeline/execute-stream?${query.toString()}`;
  }

  async synthesizeFeatureWithAI(params: {
    theme_title: string;
    description?: string;
    category?: string;
    theme_id?: string;
    feedback_samples?: any[];
    customer_tier?: string;
  }): Promise<any> {
    const res = await fetch(`${API_BASE_URL}/ai/features/synthesize`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params)
    });
    if (!res.ok) {
      throw new Error(`AI Feature synthesis failed: ${res.statusText}`);
    }
    return await res.json();
  }

  // ============================================================================
  // MILESTONE 3: FOUR SPECIALIZED AI AGENTS API METHODS
  // ============================================================================

  async getAgentsRoster(): Promise<any> {
    try {
      const res = await fetch(`${API_BASE_URL}/agents`);
      if (res.ok) return await res.json();
    } catch {}
    return null;
  }

  async getAgentExecutions(): Promise<any[]> {
    try {
      const res = await fetch(`${API_BASE_URL}/agents/executions`);
      if (res.ok) return await res.json();
    } catch {}
    return [];
  }

  // Agent 1: PRD Generation Agent
  async generatePRDWithAgent1(params: {
    title: string;
    description: string;
    target_audience?: string;
    feedback_samples?: string[];
  }): Promise<any> {
    const res = await fetch(`${API_BASE_URL}/agents/prd/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || `PRD Generation failed: ${res.statusText}`);
    }
    return await res.json();
  }

  async fetchBackendPRDs(): Promise<any[]> {
    try {
      const res = await fetch(`${API_BASE_URL}/agents/prd`);
      if (res.ok) return await res.json();
    } catch {}
    return [];
  }

  async savePRDToBackend(prd: any): Promise<any> {
    try {
      const res = await fetch(`${API_BASE_URL}/agents/prd/save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(prd),
      });
      if (res.ok) return await res.json();
    } catch {}
    return null;
  }

  async deletePRDFromBackend(prdId: string): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE_URL}/agents/prd/${prdId}`, {
        method: 'DELETE',
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  // Agent 2: User Story & Acceptance Criteria Agent
  async generateUserStoriesWithAgent2(params: {
    feature_title: string;
    description: string;
    acceptance_format?: string;
  }): Promise<any> {
    const res = await fetch(`${API_BASE_URL}/agents/user-stories/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || `User Story generation failed: ${res.statusText}`);
    }
    return await res.json();
  }

  async fetchBackendUserStories(): Promise<any[]> {
    try {
      const res = await fetch(`${API_BASE_URL}/agents/user-stories`);
      if (res.ok) return await res.json();
    } catch {}
    return [];
  }

  async saveUserStoriesToBackend(storiesPayload: any): Promise<any> {
    try {
      const res = await fetch(`${API_BASE_URL}/agents/user-stories/save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(storiesPayload),
      });
      if (res.ok) return await res.json();
    } catch {}
    return null;
  }

  // Agent 3: Feature Prioritization Agent (RICE Scoring)
  async evaluateFeaturesWithAgent3(params: {
    features: any[];
    weights?: { reach?: number; impact?: number; confidence?: number; effort?: number };
  }): Promise<any> {
    const res = await fetch(`${API_BASE_URL}/agents/prioritize/evaluate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || `Feature prioritization failed: ${res.statusText}`);
    }
    return await res.json();
  }

  async fetchBackendFeatures(): Promise<any[]> {
    try {
      const res = await fetch(`${API_BASE_URL}/agents/features`);
      if (res.ok) return await res.json();
    } catch {}
    return [];
  }

  async saveFeatureToBackend(feature: any): Promise<any> {
    try {
      const res = await fetch(`${API_BASE_URL}/agents/features/save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(feature),
      });
      if (res.ok) return await res.json();
    } catch {}
    return null;
  }

  async deleteFeatureFromBackend(featureId: string): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE_URL}/agents/features/${featureId}`, {
        method: 'DELETE',
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  // Agent 4: Conversational Product Assistant Agent
  async chatWithProductAssistant(params: {
    query: string;
    chat_history?: any[];
    conversation_id?: string;
  }): Promise<any> {
    const res = await fetch(`${API_BASE_URL}/agents/assistant/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || `Assistant chat failed: ${res.statusText}`);
    }
    return await res.json();
  }

  // Multi-Agent Pipeline (Agents 1, 2, 3, 4 Orchestration)
  async runFullMultiAgentPipeline(params: {
    idea_title: string;
    description: string;
    category?: string;
    customer_tier?: string;
    feedback_samples?: string[];
  }): Promise<any> {
    const res = await fetch(`${API_BASE_URL}/agents/pipeline/run`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || `Multi-Agent Pipeline failed: ${res.statusText}`);
    }
    return await res.json();
  }

  // ============================================================================
  // Milestone 4: Roadmap Planning & Milestone Recommendations
  // ============================================================================
  getMilestones(): MilestoneItem[] {
    const cached = localStorage.getItem('copilot_clean_milestones_v1');
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch {}
    }
    return [];
  }

  saveMilestonesLocally(milestones: MilestoneItem[]): void {
    localStorage.setItem('copilot_clean_milestones_v1', JSON.stringify(milestones));
  }

  async generateMilestones(params?: {
    workspace_id?: string;
    timeframe?: string;
    features?: any[];
    provider?: string;
  }): Promise<{
    milestones: MilestoneItem[];
    roadmap_velocity?: string;
    strategic_theme?: string;
    total_milestones?: number;
    recommended_initiatives_count?: number;
  }> {
    const res = await fetch(`${API_BASE_URL}/ai/roadmap/milestones`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params || {}),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || `Milestone recommendation generation failed: ${res.statusText}`);
    }
    return await res.json();
  }

  async fetchMilestones(workspaceId: string = 'default_ws'): Promise<MilestoneItem[]> {
    try {
      const res = await fetch(`${API_BASE_URL}/ai/roadmap/milestones?workspace_id=${encodeURIComponent(workspaceId)}`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          this.saveMilestonesLocally(data);
          return data;
        }
      }
    } catch {}
    return this.getMilestones();
  }

  async saveMilestones(milestones: MilestoneItem[], workspaceId: string = 'default_ws'): Promise<boolean> {
    this.saveMilestonesLocally(milestones);
    try {
      const res = await fetch(`${API_BASE_URL}/ai/roadmap/milestones/save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workspace_id: workspaceId, milestones }),
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  // ============================================================================
  // Milestone 4: Executive Summaries & Product Strategy Reports
  // ============================================================================
  getStrategyReports(): ProductStrategyReport[] {
    const cached = localStorage.getItem('copilot_clean_strategy_reports_v1');
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch {}
    }
    return [];
  }

  saveStrategyReportsLocally(reports: ProductStrategyReport[]): void {
    localStorage.setItem('copilot_clean_strategy_reports_v1', JSON.stringify(reports));
  }

  async generateStrategyReport(params?: {
    workspace_id?: string;
    timeframe?: string;
    strategic_focus?: string;
    provider?: string;
  }): Promise<ProductStrategyReport> {
    const res = await fetch(`${API_BASE_URL}/ai/strategy/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params || {}),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || `Executive Strategy Report generation failed: ${res.statusText}`);
    }
    const report: ProductStrategyReport = await res.json();
    const existing = this.getStrategyReports();
    const updated = [report, ...existing.filter((r) => r.id !== report.id)];
    this.saveStrategyReportsLocally(updated);
    return report;
  }

  async fetchStrategyReports(workspaceId: string = 'default_ws'): Promise<ProductStrategyReport[]> {
    try {
      const res = await fetch(`${API_BASE_URL}/ai/strategy/reports?workspace_id=${encodeURIComponent(workspaceId)}`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          this.saveStrategyReportsLocally(data);
          return data;
        }
      }
    } catch {}
    return this.getStrategyReports();
  }

  async saveStrategyReport(report: ProductStrategyReport, workspaceId: string = 'default_ws'): Promise<boolean> {
    const existing = this.getStrategyReports();
    const updated = [report, ...existing.filter((r) => r.id !== report.id)];
    this.saveStrategyReportsLocally(updated);
    try {
      const res = await fetch(`${API_BASE_URL}/ai/strategy/save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workspace_id: workspaceId, report }),
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  async deleteStrategyReport(reportId: string, workspaceId: string = 'default_ws'): Promise<boolean> {
    const existing = this.getStrategyReports();
    this.saveStrategyReportsLocally(existing.filter((r) => r.id !== reportId));
    try {
      const res = await fetch(`${API_BASE_URL}/ai/strategy/${encodeURIComponent(reportId)}?workspace_id=${encodeURIComponent(workspaceId)}`, {
        method: 'DELETE',
      });
      return res.ok;
    } catch {
      return false;
    }
  }
}

export const api = new ApiService();
