# 🗄️ Database Schema Specification (MongoDB Atlas)

This document describes the data collections, schema models, and indexes configured in **MongoDB Atlas** for the AI Product Manager Copilot platform.

Database Name: `pm_copilot`

---

## 1. Collections Overview

| Collection Name | Purpose | Primary Access Pattern |
| :--- | :--- | :--- |
| `users` | User credentials, roles, profile data | Indexed by `email` and `_id` |
| `workspaces` | Multi-tenant organization containers | Indexed by `workspace_id` |
| `feedbacks` | Ingested customer reviews, tickets, transcripts | Indexed by `workspace_id`, `sentiment`, `source` |
| `themes` | AI-extracted recurring themes & clusters | Indexed by `workspace_id`, `severity` |
| `features` | Aggregated feature proposals with RICE scoring | Indexed by `workspace_id`, `rice_score` |
| `prds` | AI-generated PRDs and user story records | Indexed by `workspace_id`, `feature_id` |
| `roadmap_items`| Scheduled roadmap timeline entries | Indexed by `workspace_id`, `horizon` |
| `chat_sessions` | Product intelligence assistant dialog history | Indexed by `workspace_id`, `session_id` |

---

## 2. Collection Schemas

### 2.1 `users` Collection
```json
{
  "_id": "ObjectId",
  "email": "user@example.com",
  "hashed_password": "string",
  "full_name": "string",
  "role": "admin | product_manager | viewer",
  "workspace_ids": ["string"],
  "created_at": "ISODate",
  "updated_at": "ISODate"
}
```

### 2.2 `feedbacks` Collection
```json
{
  "_id": "ObjectId",
  "workspace_id": "string",
  "feedback_id": "FB-1001",
  "customer_name": "Acme Corp",
  "customer_tier": "Enterprise | Pro | Starter | Free",
  "source": "Zendesk | Intercom | G2 | App Store | Slack",
  "rating": 2,
  "category": "Performance",
  "sentiment": "negative | neutral | positive",
  "feedback_text": "Exporting monthly analytics reports takes over 4 minutes...",
  "theme_ids": ["thm_01"],
  "metadata": {
    "device": "Web",
    "app_version": "2.4.1"
  },
  "created_at": "ISODate"
}
```
**Indexes**:
- `{ workspace_id: 1, created_at: -1 }`
- `{ feedback_id: 1 }` (Unique)
- Text index on `{ feedback_text: "text" }` for semantic/keyword search.

### 2.3 `themes` Collection
```json
{
  "_id": "ObjectId",
  "workspace_id": "string",
  "theme_id": "thm_01",
  "title": "Reporting Export Latency & Timeouts",
  "description": "High frequency of timeouts when generating heavy PDF reports.",
  "severity": "High | Medium | Low",
  "related_feedback_ids": ["FB-1001", "FB-1012"],
  "feedback_count": 8,
  "status": "active | addressed | archived",
  "created_at": "ISODate"
}
```

### 2.4 `features` Collection (Prioritization Matrix)
```json
{
  "_id": "ObjectId",
  "workspace_id": "string",
  "feature_id": "feat_101",
  "title": "Enterprise SSO / SAML Integration",
  "description": "Allow enterprise admins to log in via Okta / Azure AD.",
  "linked_theme_ids": ["thm_04"],
  "reach": 8,
  "impact": 9,
  "confidence": 9,
  "effort": 5,
  "rice_score": 129.6,
  "status": "backlog | planned | in_development | completed",
  "created_at": "ISODate"
}
```

### 2.5 `prds` Collection
```json
{
  "_id": "ObjectId",
  "workspace_id": "string",
  "prd_id": "prd_5501",
  "feature_id": "feat_101",
  "title": "PRD: Enterprise SAML Single Sign-On",
  "status": "draft | reviewed | approved",
  "generated_by_model": "llama-3.3-70b-versatile",
  "overview": "string",
  "problem_statement": "string",
  "user_stories": [
    {
      "id": "US-1",
      "as_a": "IT Administrator",
      "i_want_to": "upload metadata XML",
      "so_that": "authenticate team members",
      "acceptance_criteria": ["Validates XML", "Logs security events"]
    }
  ],
  "technical_notes": "string",
  "markdown_content": "Full markdown text...",
  "created_at": "ISODate",
  "updated_at": "ISODate"
}
```

### 2.6 `roadmap_items` Collection
```json
{
  "_id": "ObjectId",
  "workspace_id": "string",
  "feature_id": "feat_101",
  "horizon": "Now | Next | Later",
  "quarter": "Q3 2026",
  "order": 1,
  "assigned_team": "Core Platform",
  "progress_percentage": 30,
  "updated_at": "ISODate"
}
```

### 2.7 `chat_sessions` Collection (Assistant Memory)
```json
{
  "_id": "ObjectId",
  "workspace_id": "string",
  "session_id": "sess_8821",
  "user_id": "usr_67890",
  "messages": [
    {
      "role": "user | assistant",
      "content": "string",
      "citations": ["FB-1001"],
      "timestamp": "ISODate"
    }
  ],
  "created_at": "ISODate"
}
```
