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
  acceptance_criteria: string[];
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
  feature_id: string;
  title: string;
  version: string;
  status: 'draft' | 'in_review' | 'approved';
  target_release: string;
  author: string;
  executive_summary: string;
  personas: Persona[];
  functional_requirements: {
    id: string;
    title: string;
    description: string;
    priority: 'P0' | 'P1' | 'P2';
  }[];
  user_stories: UserStory[];
  non_functional: string[];
  edge_cases: string[];
  created_at: string;
  updated_at: string;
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
  accentColor: string;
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


