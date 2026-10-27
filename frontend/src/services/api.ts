import { FeedbackItem, ThemeItem, FeatureItem, PRDDocument } from '../types';
import { INITIAL_FEEDBACK, INITIAL_THEMES, INITIAL_FEATURES, INITIAL_PRDS } from '../utils/mockData';

const API_BASE_URL = 'http://localhost:8000/api/v1';

class ApiService {
  async checkBackendStatus(): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE_URL}/ai/status`, { method: 'GET', signal: AbortSignal.timeout(1500) });
      return res.ok;
    } catch {
      return false;
    }
  }

  // Get initial feedback items (persisted to localStorage for stateful session interactivity)
  getFeedback(): FeedbackItem[] {
    const cached = localStorage.getItem('pm_copilot_feedbacks');
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch {
        // Fallback to initial
      }
    }
    localStorage.setItem('pm_copilot_feedbacks', JSON.stringify(INITIAL_FEEDBACK));
    return INITIAL_FEEDBACK;
  }

  saveFeedback(feedbacks: FeedbackItem[]): void {
    localStorage.setItem('pm_copilot_feedbacks', JSON.stringify(feedbacks));
  }

  // Themes
  getThemes(): ThemeItem[] {
    const cached = localStorage.getItem('pm_copilot_themes');
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch {
        // Fallback
      }
    }
    localStorage.setItem('pm_copilot_themes', JSON.stringify(INITIAL_THEMES));
    return INITIAL_THEMES;
  }

  saveThemes(themes: ThemeItem[]): void {
    localStorage.setItem('pm_copilot_themes', JSON.stringify(themes));
  }

  // Features (RICE Backlog)
  getFeatures(): FeatureItem[] {
    const cached = localStorage.getItem('pm_copilot_features');
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch {
        // Fallback
      }
    }
    localStorage.setItem('pm_copilot_features', JSON.stringify(INITIAL_FEATURES));
    return INITIAL_FEATURES;
  }

  saveFeatures(features: FeatureItem[]): void {
    localStorage.setItem('pm_copilot_features', JSON.stringify(features));
  }

  // PRD Documents
  getPRDs(): PRDDocument[] {
    const cached = localStorage.getItem('pm_copilot_prds');
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch {
        // Fallback
      }
    }
    localStorage.setItem('pm_copilot_prds', JSON.stringify(INITIAL_PRDS));
    return INITIAL_PRDS;
  }

  savePRDs(prds: PRDDocument[]): void {
    localStorage.setItem('pm_copilot_prds', JSON.stringify(prds));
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
}

export const api = new ApiService();
