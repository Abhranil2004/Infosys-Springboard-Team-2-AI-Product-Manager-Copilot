import { FeedbackItem, ThemeItem, FeatureItem, PRDDocument } from '../types';

export const INITIAL_FEEDBACK: FeedbackItem[] = [
  {
    feedback_id: 'FB-1001',
    timestamp: '2026-03-01T09:15:00Z',
    customer_name: 'Acme Corp',
    customer_tier: 'Enterprise',
    source: 'Zendesk',
    rating: 2,
    category: 'Performance',
    sentiment: 'Negative',
    feedback_text: 'Exporting monthly analytics reports to PDF takes over 4 minutes and frequently times out for large datasets.'
  },
  {
    feedback_id: 'FB-1002',
    timestamp: '2026-03-01T11:42:00Z',
    customer_name: 'TechNova Inc',
    customer_tier: 'Pro',
    source: 'Intercom',
    rating: 5,
    category: 'Integration',
    sentiment: 'Positive',
    feedback_text: 'The new Slack integration is fantastic! Would love to see support for custom webhook notifications as well.'
  },
  {
    feedback_id: 'FB-1003',
    timestamp: '2026-03-02T08:20:00Z',
    customer_name: 'Sarah Jenkins',
    customer_tier: 'Starter',
    source: 'G2',
    rating: 3,
    category: 'User Experience',
    sentiment: 'Neutral',
    feedback_text: 'The dashboard looks clean, but finding the user permissions tab in settings took me way too long. The navigation feels cluttered.'
  },
  {
    feedback_id: 'FB-1004',
    timestamp: '2026-03-02T14:05:00Z',
    customer_name: 'FinTech Global',
    customer_tier: 'Enterprise',
    source: 'Zendesk',
    rating: 1,
    category: 'Security',
    sentiment: 'Negative',
    feedback_text: 'We cannot roll this out company-wide until SAML / Okta Single Sign-On (SSO) is supported. This is a blocker for enterprise compliance.'
  },
  {
    feedback_id: 'FB-1005',
    timestamp: '2026-03-03T10:12:00Z',
    customer_name: 'DevSprint Labs',
    customer_tier: 'Pro',
    source: 'Slack Community',
    rating: 4,
    category: 'Feature Request',
    sentiment: 'Positive',
    feedback_text: 'Can we get dark mode support for the product roadmap view? Team works late nights and bright white is straining.'
  },
  {
    feedback_id: 'FB-1006',
    timestamp: '2026-03-03T16:30:00Z',
    customer_name: 'Apex Retail',
    customer_tier: 'Enterprise',
    source: 'Intercom',
    rating: 2,
    category: 'Billing',
    sentiment: 'Negative',
    feedback_text: 'Our invoice was charged twice this billing cycle. Also, downloading past receipts from the billing portal fails with a 500 error.'
  },
  {
    feedback_id: 'FB-1007',
    timestamp: '2026-03-04T09:45:00Z',
    customer_name: 'Liam Chen',
    customer_tier: 'Free',
    source: 'App Store',
    rating: 4,
    category: 'Mobile',
    sentiment: 'Positive',
    feedback_text: 'Mobile app works smoothly for viewing notifications, but I cannot edit task statuses or leave comments from my phone.'
  },
  {
    feedback_id: 'FB-1008',
    timestamp: '2026-03-04T13:22:00Z',
    customer_name: 'CloudScale Systems',
    customer_tier: 'Enterprise',
    source: 'Zendesk',
    rating: 3,
    category: 'Integration',
    sentiment: 'Neutral',
    feedback_text: 'Jira two-way sync is working, but sub-tasks created in Jira do not sync back to the roadmap board.'
  },
  {
    feedback_id: 'FB-1009',
    timestamp: '2026-03-05T15:10:00Z',
    customer_name: 'BioHealth Solutions',
    customer_tier: 'Pro',
    source: 'G2',
    rating: 5,
    category: 'AI Features',
    sentiment: 'Positive',
    feedback_text: 'The AI auto-summarization of feedback tickets has cut our triage time in half. Excellent productivity feature.'
  },
  {
    feedback_id: 'FB-1010',
    timestamp: '2026-03-05T17:40:00Z',
    customer_name: 'NextGen Logistics',
    customer_tier: 'Pro',
    source: 'Intercom',
    rating: 2,
    category: 'Data Import',
    sentiment: 'Negative',
    feedback_text: 'CSV import crashes if the uploaded file has more than 5,000 rows. We need batch uploading or pagination support.'
  },
  {
    feedback_id: 'FB-1011',
    timestamp: '2026-03-06T11:05:00Z',
    customer_name: 'Emily Davis',
    customer_tier: 'Starter',
    source: 'G2',
    rating: 4,
    category: 'Collaboration',
    sentiment: 'Positive',
    feedback_text: 'Really enjoy the real-time cursor collaboration feature on the canvas board. Makes sprint planning much more engaging.'
  },
  {
    feedback_id: 'FB-1012',
    timestamp: '2026-03-06T14:50:00Z',
    customer_name: 'Orbit Media',
    customer_tier: 'Pro',
    source: 'Zendesk',
    rating: 1,
    category: 'Performance',
    sentiment: 'Negative',
    feedback_text: 'Page load times in the reporting module degrade significantly during peak European business hours.'
  }
];

export const INITIAL_THEMES: ThemeItem[] = [
  {
    theme_id: 'TH-001',
    title: 'Enterprise Identity & SAML / Okta SSO Enforcement',
    description: 'Multiple high-value enterprise prospects and customers cannot deploy company-wide due to lack of central SAML 2.0 / Okta authentication.',
    category: 'Security',
    severity: 'critical',
    feedback_count: 5,
    sentiment_ratio: { positive: 0, neutral: 1, negative: 4 },
    enterprise_count: 4,
    representative_feedback: [
      'We cannot roll this out company-wide until SAML / Okta Single Sign-On (SSO) is supported. This is a blocker for enterprise compliance. (FinTech Global)',
      'Security audit flagged missing SCIM user de-provisioning and required Okta authentication.'
    ],
    status: 'converted',
    suggested_action: 'Fast-track to Q1 Roadmap. P0 compliance blocker for $240k pipeline.',
    created_at: '2026-03-02'
  },
  {
    theme_id: 'TH-002',
    title: 'High-Volume PDF Analytics Export Timeouts',
    description: 'Large datasets fail during client-side PDF rendering, causing browser freezes and 504 gateway timeouts for reporting dashboards.',
    category: 'Performance',
    severity: 'high',
    feedback_count: 8,
    sentiment_ratio: { positive: 0, neutral: 2, negative: 6 },
    enterprise_count: 3,
    representative_feedback: [
      'Exporting monthly analytics reports to PDF takes over 4 minutes and frequently times out for large datasets. (Acme Corp)',
      'Page load times in the reporting module degrade significantly during peak business hours. (Orbit Media)'
    ],
    status: 'unreviewed',
    suggested_action: 'Offload PDF generation to background worker queue with webhook notification.',
    created_at: '2026-03-03'
  },
  {
    theme_id: 'TH-003',
    title: 'Large Dataset CSV Batch Ingestion Resilience',
    description: 'In-memory CSV parser blows memory limit on files exceeding 5,000 rows, without providing user feedback or chunked progress.',
    category: 'Data Import',
    severity: 'high',
    feedback_count: 6,
    sentiment_ratio: { positive: 0, neutral: 1, negative: 5 },
    enterprise_count: 2,
    representative_feedback: [
      'CSV import crashes if the uploaded file has more than 5,000 rows. We need batch uploading or pagination support. (NextGen Logistics)'
    ],
    status: 'unreviewed',
    suggested_action: 'Implement streaming multipart file parser with chunked batch inserts.',
    created_at: '2026-03-04'
  },
  {
    theme_id: 'TH-004',
    title: 'Two-Way Integration Depth (Slack Webhooks & Jira Sub-tasks)',
    description: 'Users love existing integrations but demand bi-directional synchronization and customizable outbound webhooks.',
    category: 'Integration',
    severity: 'medium',
    feedback_count: 7,
    sentiment_ratio: { positive: 4, neutral: 3, negative: 0 },
    enterprise_count: 2,
    representative_feedback: [
      'The new Slack integration is fantastic! Would love to see support for custom webhook notifications as well. (TechNova Inc)',
      'Jira two-way sync is working, but sub-tasks created in Jira do not sync back to the roadmap board. (CloudScale Systems)'
    ],
    status: 'converted',
    suggested_action: 'Expand webhook trigger matrix & add child-task mapping to Jira integration.',
    created_at: '2026-03-04'
  },
  {
    theme_id: 'TH-005',
    title: 'Mobile App Write Capabilities & Quick Triage',
    description: 'Mobile users currently have read-only access. Product leaders and engineers need to update status, approve PRDs, and comment on the go.',
    category: 'Mobile',
    severity: 'medium',
    feedback_count: 4,
    sentiment_ratio: { positive: 2, neutral: 1, negative: 1 },
    enterprise_count: 0,
    representative_feedback: [
      'Mobile app works smoothly for viewing notifications, but I cannot edit task statuses or leave comments from my phone. (Liam Chen)'
    ],
    status: 'unreviewed',
    suggested_action: 'Add quick-action sheets and offline state sync for task updates.',
    created_at: '2026-03-05'
  }
];

export const INITIAL_FEATURES: FeatureItem[] = [
  {
    id: 'FEAT-101',
    title: 'SAML 2.0 & Okta Enterprise SSO Integration',
    description: 'Enterprise single sign-on enabling automatic provisioning, Okta/Azure AD compatibility, and SAML assertions.',
    category: 'Security',
    source_theme_id: 'TH-001',
    reach: 1800,
    impact: 5,       // Massive
    confidence: 0.9, // 90%
    effort: 3,       // 3 person-weeks
    rice_score: 2700, // (1800 * 5 * 0.9) / 3 = 2700
    status: 'in_development',
    horizon: 'now',
    target_quarter: 'Q1 2026',
    assigned_pm: 'Aedulla Harini',
    tags: ['Enterprise', 'Compliance', 'Security']
  },
  {
    id: 'FEAT-102',
    title: 'Asynchronous PDF & CSV Background Export Engine',
    description: 'Migrate report rendering to background worker queue with live progress bar and direct download link delivery.',
    category: 'Performance',
    source_theme_id: 'TH-002',
    reach: 3500,
    impact: 3,       // High
    confidence: 0.8, // 80%
    effort: 4,       // 4 person-weeks
    rice_score: 2100, // (3500 * 3 * 0.8) / 4 = 2100
    status: 'in_discovery',
    horizon: 'now',
    target_quarter: 'Q1 2026',
    assigned_pm: 'P.V Purushotham',
    tags: ['Performance', 'Reports', 'Scalability']
  },
  {
    id: 'FEAT-103',
    title: 'Bi-directional Jira Sub-task Sync & Webhook Studio',
    description: 'Complete sync between nested Jira issues and roadmap items with configurable trigger conditions for webhooks.',
    category: 'Integration',
    source_theme_id: 'TH-004',
    reach: 2200,
    impact: 2,       // Medium
    confidence: 0.85,
    effort: 2,
    rice_score: 1870,
    status: 'backlog',
    horizon: 'next',
    target_quarter: 'Q2 2026',
    assigned_pm: 'Divyaprabha B S',
    tags: ['Integration', 'Workflow', 'Developer API']
  },
  {
    id: 'FEAT-104',
    title: 'Streaming Batch CSV & Ticket Ingestion Pipeline',
    description: 'Streamed multipart file processing supporting up to 100,000 rows with field mapping previews and anomaly detection.',
    category: 'Data Import',
    source_theme_id: 'TH-003',
    reach: 1200,
    impact: 3,
    confidence: 0.75,
    effort: 2,
    rice_score: 1350,
    status: 'backlog',
    horizon: 'next',
    target_quarter: 'Q2 2026',
    assigned_pm: 'Abhranil Dutta',
    tags: ['Data Pipeline', 'Ingestion', 'Reliability']
  },
  {
    id: 'FEAT-105',
    title: 'Roadmap Dark Mode & High-Contrast Visual Overhauls',
    description: 'OLED dark palette, accessibility compliant contrast ratios, and theme switcher for late-night sprint planners.',
    category: 'User Experience',
    reach: 4000,
    impact: 1,
    confidence: 0.95,
    effort: 1,
    rice_score: 3800,
    status: 'shipped',
    horizon: 'now',
    target_quarter: 'Q1 2026',
    assigned_pm: 'P.V Purushotham',
    tags: ['UX', 'Themes', 'Accessibility']
  },
  {
    id: 'FEAT-106',
    title: 'Mobile App Triage & Status Quick-Actions',
    description: 'Native mobile sheets allowing product managers to review user feedback clusters and advance feature statuses on mobile.',
    category: 'Mobile',
    source_theme_id: 'TH-005',
    reach: 900,
    impact: 2,
    confidence: 0.6,
    effort: 5,
    rice_score: 216,
    status: 'backlog',
    horizon: 'later',
    target_quarter: 'Q3 2026',
    assigned_pm: 'Aditya Yadav',
    tags: ['Mobile', 'iOS', 'Android']
  }
];

export const INITIAL_PRDS: PRDDocument[] = [
  {
    id: 'PRD-2026-01',
    feature_id: 'FEAT-101',
    title: 'Enterprise SAML 2.0 & Okta Single Sign-On (SSO)',
    version: '1.2.0',
    status: 'approved',
    target_release: 'Q1 2026 (Sprint 4)',
    author: 'Aedulla Harini (Lead Backend & Security)',
    executive_summary: 'Enterprise customers with strict compliance standards require centralized identity access management (IAM). This document details requirements for supporting SAML 2.0 authentication, SP-initiated and IdP-initiated login flows, just-in-time (JIT) user provisioning, and role mapping directly from identity providers such as Okta, Azure Active Directory, and Google Workspace.',
    personas: [
      {
        name: 'Sarah Connor',
        role: 'Chief Information Security Officer (CISO)',
        company_tier: 'Enterprise (2,000+ employees)',
        pain_point: 'Cannot allow employees to create password-based logins without centralized corporate revoking power.',
        goal: 'Enforce MFA and immediate account termination upon employee departure via Okta.'
      },
      {
        name: 'Alex Mercer',
        role: 'Director of Product Management',
        company_tier: 'Enterprise',
        pain_point: 'Team members forget individual credentials and face onboarding friction.',
        goal: 'Single-click seamless login directly from the corporate Okta portal dashboard.'
      }
    ],
    functional_requirements: [
      {
        id: 'FR-01',
        title: 'SAML 2.0 SP-Initiated Login Flow',
        description: 'Users entering a corporate email domain on the login screen must be redirected to their configured Identity Provider (IdP) SSO login portal.',
        priority: 'P0'
      },
      {
        id: 'FR-02',
        title: 'IdP Metadata Upload & XML Configuration',
        description: 'Workspace admins can upload their IdP metadata XML or manually input SSO URL, Entity ID, and X.509 Certificate in Settings.',
        priority: 'P0'
      },
      {
        id: 'FR-03',
        title: 'Just-in-Time (JIT) User Provisioning',
        description: 'New employees authenticated through the IdP should have their account automatically provisioned with default Viewer permissions.',
        priority: 'P1'
      },
      {
        id: 'FR-04',
        title: 'Fallback Break-Glass Admin Access',
        description: 'Designated workspace owners can log in with master credentials in the event of an IdP outage or expired X.509 certificate.',
        priority: 'P0'
      }
    ],
    user_stories: [
      {
        id: 'US-01',
        as_a: 'Enterprise Workspace Administrator',
        i_want: 'to configure our Okta SSO metadata URL in the Security Settings',
        so_that: 'our entire 400-person team can authenticate using corporate credentials without creating separate passwords.',
        acceptance_criteria: [
          'Given a valid Okta metadata URL, when submitted, then the system validates the certificate expiry date.',
          'Given an unauthorized non-admin user, when attempting to view SSO settings, then access is denied with a 403 Forbidden message.'
        ]
      },
      {
        id: 'US-02',
        as_a: 'Enterprise Product Manager',
        i_want: 'to click "Sign in with Okta" from the login page',
        so_that: 'I am immediately logged into my workspace dashboard without entering a manual password.',
        acceptance_criteria: [
          'Given an authenticated Okta session, when redirected back to AI PM Copilot, then the user JWT token is issued within 300ms.',
          'Given an employee revoked in Okta, when they attempt login, then authentication fails and access is immediately revoked.'
        ]
      }
    ],
    non_functional: [
      'Authentication token verification latency must remain under 120ms at p95.',
      'All SAML assertion payloads must be encrypted in transit using TLS 1.3 and validated against cryptographic certificates.',
      'Full audit logging for all authentication attempts (IP address, user agent, timestamp, success/failure status).'
    ],
    edge_cases: [
      'Expired X.509 Certificate: Display friendly error message with automated email to workspace security contact 14 days prior to expiry.',
      'Email address mismatch between IdP assertion and existing local database: Require one-time email confirmation link.'
    ],
    created_at: '2026-03-02',
    updated_at: '2026-03-06'
  },
  {
    id: 'PRD-2026-02',
    feature_id: 'FEAT-102',
    title: 'Asynchronous PDF/CSV Report Generation Queue',
    version: '1.0.0',
    status: 'in_review',
    target_release: 'Q1 2026 (Sprint 5)',
    author: 'P.V Purushotham (Frontend & Dashboard)',
    executive_summary: 'Addresses severe 4-minute latency and 504 timeouts when generating monthly analytics and executive feedback reports for enterprise accounts with over 10,000 feedback records.',
    personas: [
      {
        name: 'David Vance',
        role: 'VP of Customer Experience',
        company_tier: 'Enterprise',
        pain_point: 'Exporting quarterly customer sentiment decks freezes the browser and times out.',
        goal: 'Receive a downloadable link or email when report processing completes.'
      }
    ],
    functional_requirements: [
      {
        id: 'FR-10',
        title: 'Asynchronous Background Task Dispatch',
        description: 'Report export requests immediately return a task tracking token (HTTP 202 Accepted) instead of keeping the HTTP connection open.',
        priority: 'P0'
      },
      {
        id: 'FR-11',
        title: 'Toast Notification with Download Link',
        description: 'When generation completes, a global in-app notification appears with a presigned S3 download link valid for 24 hours.',
        priority: 'P0'
      }
    ],
    user_stories: [
      {
        id: 'US-10',
        as_a: 'Product Operations Analyst',
        i_want: 'to request a 20,000-row feedback export and continue working on other pages',
        so_that: 'my workflow is not blocked by a spinning modal for several minutes.',
        acceptance_criteria: [
          'Given an export request, the system shows an in-app banner "Generating report... you can safely navigate away".',
          'Once ready, a sound alert and notification banner with "Download PDF" appears.'
        ]
      }
    ],
    non_functional: [
      'Max memory per PDF render worker capped at 512MB.',
      'Report download links must be signed HMAC URLs expiring in 24 hours.'
    ],
    edge_cases: [
      'Worker crash during rendering: Auto-retry up to 3 times before setting task status to "failed" with human-readable error.'
    ],
    created_at: '2026-03-04',
    updated_at: '2026-03-07'
  }
];
