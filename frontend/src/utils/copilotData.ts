/**
 * Real application data & pipeline logic matching the visual reference design.
 * Provides realistic demo data, CSV validation, text cleaning, and categorization.
 */

export interface FeedbackRecord {
  id: string;
  feedbackText: string;
  cleanedText: string;
  source: 'Support Ticket' | 'Feature Request' | 'Review' | 'General';
  category: 'Bug / Technical' | 'Feature Request' | 'Usability / UI' | 'Performance' | 'Pricing / Billing' | 'Customer Support' | 'General Feedback';
  status: 'Processed' | 'Pending' | 'In Review' | 'Planned' | 'Resolved' | 'Invalid';
  date: string;
  product: string;
  rating?: number;
  sentiment: 'Positive' | 'Neutral' | 'Negative';
  error?: string;
  isDuplicate?: boolean;
  customerName?: string;
}

export interface ImportHistoryRecord {
  id: string;
  fileName: string;
  totalRecords: number;
  processed: number;
  failed: number;
  importedAt: string;
  status: 'Completed' | 'Processing' | 'Failed';
}

export interface CSVRowPreview {
  row: number;
  id?: string;
  feedbackText: string;
  source: string;
  date: string;
  product: string;
  rating: string;
  status: 'Valid' | 'Invalid' | 'Duplicate';
  error: string;
  cleanedText?: string;
  category?: FeedbackRecord['category'];
}

// ── Real Customer Feedback Dataset (Clean State - populated strictly from backend) ─────
export const INITIAL_FEEDBACK_RECORDS: FeedbackRecord[] = [];
export const INITIAL_IMPORT_HISTORY: ImportHistoryRecord[] = [];
export const DEFAULT_PREVIEW_ROWS: CSVRowPreview[] = [];


// ── Text Cleaning Helper ────────────────────────────────────────────────────────
export function cleanFeedbackText(raw: string): string {
  if (!raw) return '';
  let cleaned = raw
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/^["']|["']$/g, '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
  return cleaned;
}

// ── Categorizer Helper ──────────────────────────────────────────────────────────
export function categorizeFeedback(text: string): FeedbackRecord['category'] {
  const lower = text.toLowerCase();
  if (lower.includes('crash') || lower.includes('bug') || lower.includes('error') || lower.includes('fail') || lower.includes('broken')) {
    return 'Bug / Technical';
  }
  if (lower.includes('feature') || lower.includes('add') || lower.includes('integrate') || lower.includes('slack') || lower.includes('webhook') || lower.includes('dark mode')) {
    return 'Feature Request';
  }
  if (lower.includes('slow') || lower.includes('load') || lower.includes('latency') || lower.includes('time out') || lower.includes('performance')) {
    return 'Performance';
  }
  if (lower.includes('confusing') || lower.includes('ui') || lower.includes('layout') || lower.includes('design') || lower.includes('button') || lower.includes('navigation')) {
    return 'Usability / UI';
  }
  if (lower.includes('price') || lower.includes('pricing') || lower.includes('cost') || lower.includes('billing') || lower.includes('invoice') || lower.includes('subscription')) {
    return 'Pricing / Billing';
  }
  if (lower.includes('support') || lower.includes('agent') || lower.includes('ticket') || lower.includes('helpdesk')) {
    return 'Customer Support';
  }
  return 'General Feedback';
}

// ── CSV Parser & Validator ──────────────────────────────────────────────────────
export function parseAndValidateCSV(content: string, existingFeedbacks: FeedbackRecord[] = []): {
  rows: CSVRowPreview[];
  validCount: number;
  invalidCount: number;
  duplicateCount: number;
} {
  const lines = content.trim().split(/\r?\n/);
  if (lines.length <= 1) {
    return { rows: [], validCount: 0, invalidCount: 0, duplicateCount: 0 };
  }

  // Parse header
  const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/^["']|["']$/g, ''));
  const textIdx = headers.findIndex(h => h.includes('feedback') || h.includes('text') || h.includes('content') || h.includes('comment'));
  const sourceIdx = headers.findIndex(h => h.includes('source') || h.includes('channel'));
  const dateIdx = headers.findIndex(h => h.includes('date') || h.includes('timestamp') || h.includes('created'));
  const productIdx = headers.findIndex(h => h.includes('product') || h.includes('platform'));
  const ratingIdx = headers.findIndex(h => h.includes('rating') || h.includes('score'));

  const seenTexts = new Set<string>();
  existingFeedbacks.forEach(f => seenTexts.add(f.feedbackText.trim().toLowerCase()));

  const rows: CSVRowPreview[] = [];
  let validCount = 0;
  let invalidCount = 0;
  let duplicateCount = 0;

  for (let i = 1; i < lines.length; i++) {
    const rawLine = lines[i].trim();
    if (!rawLine) continue;

    // Split CSV columns handling quotes
    const cols: string[] = [];
    let match;
    const regex = /(?:^|,)(?:"([^"]*(?:""[^"]*)*)"|([^",]*))/g;
    while ((match = regex.exec(rawLine)) !== null) {
      const val = match[1] !== undefined ? match[1].replace(/""/g, '"') : match[2] || '';
      cols.push(val.trim());
    }

    const rawText = textIdx >= 0 && cols[textIdx] !== undefined ? cols[textIdx] : (cols[1] || cols[0] || '');
    const sourceVal = sourceIdx >= 0 && cols[sourceIdx] ? cols[sourceIdx] : 'Support Ticket';
    const dateVal = dateIdx >= 0 && cols[dateIdx] ? cols[dateIdx] : new Date().toISOString().split('T')[0];
    const productVal = productIdx >= 0 && cols[productIdx] ? cols[productIdx] : 'Web App';
    const ratingVal = ratingIdx >= 0 && cols[ratingIdx] ? cols[ratingIdx] : '-';

    const cleaned = cleanFeedbackText(rawText);
    const normalizedKey = cleaned.toLowerCase();

    let status: 'Valid' | 'Invalid' | 'Duplicate' = 'Valid';
    let error = '-';

    if (!cleaned || cleaned.length < 3) {
      status = 'Invalid';
      error = 'Feedback text is empty';
      invalidCount++;
    } else if (dateVal.toLowerCase().includes('invalid') || (dateVal.length > 4 && !dateVal.match(/\d{4}/))) {
      status = 'Invalid';
      error = 'Invalid date format';
      invalidCount++;
    } else if (seenTexts.has(normalizedKey)) {
      status = 'Duplicate';
      error = 'Duplicate feedback';
      duplicateCount++;
    } else {
      status = 'Valid';
      error = '-';
      seenTexts.add(normalizedKey);
      validCount++;
    }

    rows.push({
      row: i,
      id: `FB-${1000 + i}`,
      feedbackText: rawText,
      cleanedText: cleaned,
      source: sourceVal,
      date: dateVal,
      product: productVal,
      rating: ratingVal,
      status,
      error,
      category: categorizeFeedback(cleaned)
    });
  }

  return { rows, validCount, invalidCount, duplicateCount };
}

// ── Sample CSV File Generator ───────────────────────────────────────────────────
export function generateSampleCSVString(): string {
  return `feedback_id,feedback_text,source,date,product,rating
FB-1001,"App crashes when uploading files",Support Ticket,2024-11-16,Web App,1
FB-1002,"Please add dark mode option",Feature Request,2024-11-16,Web App,5
FB-1003,"Great platform, very easy to use!",Review,2024-11-15,Mobile App,4
FB-1004,"",Support Ticket,2024-11-15,Web App,
FB-1005,"Slow loading time on dashboard",Review,Invalid date,Web App,2
FB-1006,"App crashes when uploading files",Support Ticket,2024-11-16,Web App,1
FB-1007,"The app is very slow to load on mobile",Review,2024-11-15,Mobile App,2
FB-1008,"Billing page is confusing",Support Ticket,2024-11-14,Web App,3
FB-1009,"Please integrate with Slack",Feature Request,2024-11-14,Web App,4
FB-1010,"Pricing is too high for small teams",Review,2024-11-13,Web App,2
FB-1011,"Customer support resolved my issue in under 5 minutes",Support Ticket,2024-11-13,Web App,5
FB-1012,"Need automated export to CSV every Monday",Feature Request,2024-11-12,Web App,4
FB-1013,"Search bar returns 500 error when searching special characters",Support Ticket,2024-11-12,Web App,1
FB-1014,"Smooth onboarding experience for our enterprise team",Review,2024-11-11,Web App,5
FB-1015,"Please support single sign-on with Azure AD",Feature Request,2024-11-10,Web App,5
`;
}
