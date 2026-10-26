# 📡 API Contracts & Endpoint Specifications

This document outlines the standard RESTful API contracts between the **React Frontend** and the **FastAPI Backend**.

Base URL: `http://localhost:8000/api/v1`
Interactive Swagger Documentation: `http://localhost:8000/docs`

---

## 1. Authentication & Workspace Management

### `POST /auth/register`
- **Description**: Register a new user account.
- **Request Body**:
  ```json
  {
    "email": "user@example.com",
    "password": "SecurePassword123!",
    "full_name": "Alex Mercer"
  }
  ```
- **Response** (`201 Created`):
  ```json
  {
    "user_id": "usr_67890",
    "email": "user@example.com",
    "message": "User registered successfully"
  }
  ```

### `POST /auth/login`
- **Description**: Authenticate user and receive JWT access token.
- **Request Body**: Form URL-encoded or JSON with `username` / `password`.
- **Response** (`200 OK`):
  ```json
  {
    "access_token": "eyJhbGciOi...",
    "token_type": "bearer",
    "user": {
      "user_id": "usr_67890",
      "email": "user@example.com",
      "workspace_id": "ws_12345"
    }
  }
  ```

---

## 2. Customer Feedback Ingestion

### `POST /feedback/upload-csv`
- **Description**: Bulk ingest customer feedback via CSV file.
- **Form Data**: `file` (multipart/form-data)
- **Response** (`200 OK`):
  ```json
  {
    "total_rows_parsed": 12,
    "successful_ingestions": 12,
    "batch_id": "batch_9871"
  }
  ```

### `GET /feedback`
- **Description**: Retrieve paginated list of ingested feedback.
- **Query Params**: `page=1&limit=20&sentiment=negative&source=Zendesk`
- **Response** (`200 OK`):
  ```json
  {
    "data": [
      {
        "feedback_id": "FB-1001",
        "customer_name": "Acme Corp",
        "customer_tier": "Enterprise",
        "source": "Zendesk",
        "rating": 2,
        "sentiment": "negative",
        "category": "Performance",
        "feedback_text": "Exporting monthly analytics reports to PDF takes over 4 minutes..."
      }
    ],
    "total": 1,
    "page": 1,
    "limit": 20
  }
  ```

---

## 3. Feedback Classification & Theme Extraction

### `POST /ai/themes/extract`
- **Description**: Trigger LangChain clustering to extract themes from feedback pool.
- **Request Body**:
  ```json
  {
    "workspace_id": "ws_12345",
    "timeframe_days": 30
  }
  ```
- **Response** (`200 OK`):
  ```json
  {
    "themes": [
      {
        "theme_id": "thm_01",
        "title": "Reporting Export Latency & Timeouts",
        "description": "Enterprise customers experiencing severe timeouts during PDF generation.",
        "feedback_count": 8,
        "severity": "High",
        "sample_feedback_ids": ["FB-1001", "FB-1012"]
      }
    ]
  }
  ```

---

## 4. Feature Aggregation & Prioritization

### `GET /features/backlog`
- **Description**: List aggregated feature candidates with calculated priority scores.
- **Response** (`200 OK`):
  ```json
  {
    "features": [
      {
        "feature_id": "feat_101",
        "title": "Enterprise SSO / SAML Integration",
        "reach": 8,
        "impact": 9,
        "confidence": 9,
        "effort": 5,
        "rice_score": 129.6,
        "status": "Under Review"
      }
    ]
  }
  ```

### `POST /features/prioritize`
- **Description**: Request AI impact evaluation and RICE score recalculation.
- **Request Body**:
  ```json
  {
    "feature_id": "feat_101",
    "business_goal": "Enterprise Expansion Q3"
  }
  ```

---

## 5. PRD & User Story Generation

### `POST /ai/prd/generate`
- **Description**: Generate a complete PRD using configured LLM.
- **Request Body**:
  ```json
  {
    "feature_id": "feat_101",
    "target_audience": "Enterprise IT Administrators",
    "constraints": "Must integrate with Okta and Azure AD via SAML 2.0"
  }
  ```
- **Response** (`200 OK`):
  ```json
  {
    "prd_id": "prd_5501",
    "title": "PRD: Enterprise SAML Single Sign-On",
    "overview": "Implement standards-compliant SAML 2.0 authentication...",
    "user_stories": [
      {
        "id": "US-1",
        "as_a": "IT Administrator",
        "i_want_to": "configure Okta as an Identity Provider in team settings",
        "so_that": "our employees can authenticate via our enterprise identity portal",
        "acceptance_criteria": [
          "Admin can upload IdP metadata XML",
          "SP-initiated and IdP-initiated SSO supported"
        ]
      }
    ],
    "markdown_content": "# PRD: Enterprise SAML Single Sign-On\n..."
  }
  ```

---

## 6. Roadmap Planning & Visualization

### `GET /roadmap`
- **Description**: Fetch roadmap items mapped to planning horizons (Now, Next, Later).
- **Response** (`200 OK`):
  ```json
  {
    "now": [{"id": "feat_101", "title": "SAML SSO", "progress": 45}],
    "next": [{"id": "feat_102", "title": "Asynchronous PDF Export Service"}],
    "later": [{"id": "feat_103", "title": "Mobile Commenting Support"}]
  }
  ```

---

## 7. Conversational Assistant

### `POST /ai/assistant/chat`
- **Description**: Ask conversational questions about customer feedback and product metrics.
- **Request Body**:
  ```json
  {
    "message": "What are our top 3 enterprise customer complaints this month?",
    "session_id": "sess_8821"
  }
  ```
- **Response** (`200 OK`):
  ```json
  {
    "response": "Based on 12 recent feedback entries, the top 3 complaints are: 1) Report export timeouts, 2) Lack of SAML/Okta SSO, and 3) Billing portal duplicate charges.",
    "citations": ["FB-1001", "FB-1004", "FB-1006"]
  }
  ```

---

## 8. Reporting & Insights Dashboard

### `GET /dashboard/summary`
- **Description**: Aggregated KPI metrics for executive overview.
- **Response** (`200 OK`):
  ```json
  {
    "total_feedback_count": 125,
    "sentiment_breakdown": {
      "positive": 55,
      "neutral": 25,
      "negative": 45
    },
    "top_themes": ["Export Timeouts", "Authentication", "Integrations"],
    "active_features_in_progress": 4
  }
  ```
