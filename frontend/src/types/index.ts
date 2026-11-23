export type Sentiment = 'Positive' | 'Neutral' | 'Negative';
export type CustomerTier = 'Enterprise' | 'Pro' | 'Starter' | 'Free';
export type FeedbackSource = 'Zendesk' | 'Intercom' | 'G2' | 'Slack Community' | 'App Store' | 'Manual';
export type Category = 
  | 'Performance' 
  | 'Security' 
  | 'User Experience' 
  | 'Integration' 
  | 'Feature Request' 
  | 'Billing' 
  | 'Mobile' 
  | 'Data Import' 
  | 'AI Features' 
  | 'Collaboration';

export interface FeedbackItem {
  feedback_id: string;
  timestamp: string;
  customer_name: string;
  customer_tier: CustomerTier;
  source: FeedbackSource;
  rating: number; // 1 to 5
  category: Category;
  sentiment: Sentiment;
  feedback_text: string;
  theme_id?: string;
  impact_score?: number;
}

export type Severity = 'critical' | 'high' | 'medium' | 'low';

export interface ThemeItem {
  theme_id: string;
  title: string;
  description: string;
  category: Category;
  severity: Severity;
  feedback_count: number;
  sentiment_ratio: {
    positive: number;
    neutral: number;
    negative: number;
  };
  enterprise_count: number;
  representative_feedback: string[];
  status: 'unreviewed' | 'synthesizing' | 'converted';
  suggested_action: string;
  created_at: string;
}

export type FeatureStatus = 'backlog' | 'in_discovery' | 'in_development' | 'shipped';
export type Horizon = 'now' | 'next' | 'later';

export interface FeatureItem {
  id: string;
  title: string;
  description: string;
  category: Category;
  source_theme_id?: string;
  reach: number;       // users/month (e.g. 1200)
  impact: number;      // 0.5 (minimal), 1 (low), 2 (medium), 3 (high), 5 (massive)
  confidence: number;  // 0.5 (50%), 0.8 (80%), 1.0 (100%)
  effort: number;      // person-weeks (e.g. 1 to 10)
  rice_score: number;  // (Reach * Impact * Confidence) / Effort
  status: FeatureStatus;
  horizon: Horizon;
  target_quarter: string;
  assigned_pm: string;
  tags: string[];
}

export interface UserStory {
  id: string;
  as_a: string;
  i_want: string;
  so_that: string;
  user_story?: string;
  acceptance_criteria: string[];
  functional_requirements?: string[];
  edge_cases?: string[];
  validation_rules?: string[];
  test_scenarios?: string[];
}

export interface Persona {
  name: string;
  role: string;
  company_tier: string;
  pain_point: string;
  goal: string;
}

export interface PRDDocument {
  id: string;
  feature_id?: string;
  title: string;
  version: string;
  status: 'draft' | 'in_review' | 'approved';
  target_release: string;
  author: string;
  executive_summary: string;
  problem_statement?: string;
  objectives?: string[];
  target_audience?: any[];
  personas?: Persona[];
  functional_requirements: {
    id: string;
    title: string;
    description: string;
    priority: 'P0' | 'P1' | 'P2';
  }[];
  non_functional: string[];
  non_functional_requirements?: string[];
  scope?: {
    in_scope: string[];
    out_of_scope: string[];
  };
  user_needs?: string[];
  success_metrics?: string[];
  risks_and_dependencies?: string[];
  user_stories: UserStory[];
  edge_cases?: string[];
  created_at: string;
  updated_at: string;
  workspace_id?: string;
  generated_by?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  content: string;
  timestamp: string;
  citations?: string[]; // IDs like 'FB-1004'
  suggested_prompts?: string[];
}

export type ThemeMode = 'light' | 'dark' | 'system';

export interface UserProfile {
  name: string;
  role: string;
  email: string;
  organization: string;
  bio: string;
  avatarInitials: string;
  avatarColor: string;
  theme: ThemeMode;
  accentColor?: string;
  compactDensity: boolean;
  enableNotifications: boolean;
}

export type UserRole = 'admin' | 'user';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarInitials: string;
  avatarColor: string;
  tier?: 'Enterprise' | 'Pro' | 'Starter' | 'Free';
  company?: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  customerName?: string;
  customerTier?: string;
  category?: string;
  timestamp: string;
  read: boolean;
  type: 'feedback_request' | 'system' | 'proposal';
  feedbackId?: string;
}

// Milestone 4: Roadmap Planning & Milestone Recommendations
export interface MilestoneItem {
  id: string;
  milestone_id?: string;
  title: string;
  target_quarter: string; // e.g., 'Q1 2027'
  target_date?: string;   // e.g., '2027-03-31'
  horizon: Horizon;        // 'now' | 'next' | 'later'
  status: 'planned' | 'in_progress' | 'achieved' | 'at_risk';
  progress: number;       // 0 to 100
  strategic_objective: string;
  recommended_features: string[]; // List of feature titles/IDs
  deliverables: string[];
  prerequisites: string[];
  risk_level: 'Low' | 'Medium' | 'High' | 'Critical';
  risk_mitigation: string;
}

// Milestone 4: Executive Summaries & Product Strategy Reports
export interface OpportunityThemeSummary {
  theme: string;
  feedback_count: number;
  sentiment: string;
  arr_at_risk_or_upsell: string;
  recommended_action: string;
}

export interface StrategyKpiTarget {
  metric: string;
  baseline: string;
  target: string;
  timeframe: string;
}

export interface StrategyRiskMitigation {
  risk: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  mitigation_strategy: string;
  contingency_owner: string;
}

export interface ProductStrategyReport {
  id: string;
  title: string;
  workspace_id?: string;
  timeframe: string;
  strategic_focus: string;
  generated_at: string;
  executive_summary: string;
  voc_sentiment_analysis: {
    total_analyzed: number;
    positive_pct: number;
    neutral_pct: number;
    negative_pct: number;
    nps_proxy: number;
    top_complaint_driver: string;
    top_satisfaction_driver: string;
  };
  opportunity_themes: OpportunityThemeSummary[];
  rice_priorities: Array<{
    rank: number;
    feature_name: string;
    rice_score: number;
    rationale: string;
    target_milestone: string;
  }>;
  milestone_schedule: Array<{
    milestone_id: string;
    title: string;
    quarter: string;
    primary_deliverables: string[];
    risk_level: string;
  }>;
  risks_and_tradeoffs: StrategyRiskMitigation[];
  kpi_targets: StrategyKpiTarget[];
  markdown_content: string;
}


