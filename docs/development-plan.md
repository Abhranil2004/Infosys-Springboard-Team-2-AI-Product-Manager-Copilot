# 📅 Development Plan & Module Roadmap

**Project Name**: AI Product Manager Copilot  
**Program**: Infosys Springboard Team 2  

This plan outlines the 10 core modules, phased milestones, and development sprint deliverables for the five-member team.

---

## 🧩 The 10 Core Modules

### Module 1: User Authentication and Workspace Management
- **Description**: Secure account creation, login, JWT token management, and multi-tenant workspace separation.
- **Key Tasks**:
  - Implement `/auth/register` and `/auth/login` endpoints with password hashing (bcrypt).
  - Configure JWT middleware for protecting API endpoints.
  - Workspace management to isolate data across different teams/products.

### Module 2: Customer Feedback and Support Ticket Ingestion
- **Description**: Ingest unstructured customer feedback from CSV uploads, Zendesk, Intercom, and survey sources.
- **Key Tasks**:
  - Build drag-and-drop CSV upload component in React.
  - Implement streaming/batch CSV parser in FastAPI.
  - Validate and normalize feedback fields into the MongoDB Atlas `feedbacks` collection.

### Module 3: Product Analytics Data Integration
- **Description**: Ingest quantitative usage signals (churn risks, event frequencies, user tiers, active user metrics) to complement qualitative reviews.
- **Key Tasks**:
  - Define product analytics schemas (session volume, feature usage drops).
  - Provide API endpoints for importing analytics event summaries.
  - Correlate customer tiers (Enterprise vs. Free) with feedback frequency.

### Module 4: Feedback Classification and Theme Extraction Engine
- **Description**: Use LangChain and LLMs to categorize feedback by sentiment and cluster recurring themes.
- **Key Tasks**:
  - Zero-shot / few-shot prompt pipeline for sentiment tagging (positive/neutral/negative) and issue categorization (UX, Performance, Bug, Security).
  - Semantic clustering to group related feedback items into overarching theme records in MongoDB.
  - Store extracted themes in `themes` collection with severity levels.

### Module 5: Feature Request Aggregation
- **Description**: Merge duplicate user requests and translate clustered problem themes into concrete feature backlog items.
- **Key Tasks**:
  - LLM-assisted deduplication and synthesis of multiple related user complaints into unified feature proposals.
  - Provide UI for product managers to review, merge, edit, or reject synthesized features.

### Module 6: AI-Based Prioritization and Impact Analysis Engine
- **Description**: Algorithmic scoring of proposed features using frameworks like RICE (Reach, Impact, Confidence, Effort) or MoSCoW.
- **Key Tasks**:
  - Implement RICE formula calculation: `(Reach * Impact * Confidence) / Effort`.
  - Use LLMs to recommend initial Impact and Reach scores based on customer tier weight and feedback frequency.
  - Provide interactive sliders and matrix scatter plot in frontend for PM adjustments.

### Module 7: PRD and User Story Generation
- **Description**: Automated generation of comprehensive Product Requirement Documents, user stories, and acceptance criteria.
- **Key Tasks**:
  - Design LangChain prompt chains to output structured PRDs (Problem, Target Persona, Functional Requirements, Non-Functional Requirements, Edge Cases).
  - Generate Gherkin or standard user stories (`As a... I want to... So that...`) with acceptance criteria.
  - Markdown preview and export (PDF / Markdown download) in the React UI.

### Module 8: Roadmap Planning and Visualization
- **Description**: Interactive visualization of feature backlog arranged into planning horizons (Now, Next, Later) and quarterly releases.
- **Key Tasks**:
  - Build kanban and timeline visualization components in React.
  - Support drag-and-drop status transitions (`Now` -> `Next` -> `Later`).
  - Persist roadmap scheduling in MongoDB Atlas.

### Module 9: Conversational Product Intelligence Assistant
- **Description**: Context-aware chat copilot enabling product managers to query customer feedback using natural language.
- **Key Tasks**:
  - Implement LangChain chat chain with conversational memory and prompt grounding.
  - Enable citation attribution (linking answers back to specific `feedback_id` records).
  - Floating chat drawer widget in React.

### Module 10: Reporting and Insights Dashboard
- **Description**: Executive dashboard summarizing sentiment trends, top complaint categories, high-impact features, and platform KPIs.
- **Key Tasks**:
  - Backend aggregation pipelines for fast KPI retrieval.
  - Frontend dashboard charts (sentiment pie charts, theme breakdown bar charts, trend lines).
  - Summary report export for stakeholder presentations.

---

## 🗓️ Phased Sprint Plan

### Phase 1: Foundation & Setup (Sprint 1)
- [x] Repository folder structure creation & documentation.
- [ ] MongoDB Atlas connection setup and environment variable configuration.
- [ ] Minimal FastAPI server and React Vite shell initialization.
- [ ] Module 1 (Auth skeleton) & Module 2 (CSV Upload & Sample Data Ingestion).

### Phase 2: AI Intelligence & Classification (Sprint 2)
- [ ] Module 4: Feedback classification and theme extraction using LangChain + Groq/Gemini.
- [ ] Module 5: Feature request aggregation from extracted themes.
- [ ] Module 3: Analytics data integration and tier weights.

### Phase 3: Prioritization & Documentation (Sprint 3)
- [ ] Module 6: RICE scoring engine and interactive frontend matrix.
- [ ] Module 7: PRD and user story generation engine with export.

### Phase 4: Roadmap, Assistant & Reporting (Sprint 4)
- [ ] Module 8: Interactive roadmap planning visualization.
- [ ] Module 9: Conversational product intelligence assistant.
- [ ] Module 10: Executive insights dashboard and KPI charts.

### Phase 5: Testing, Hardening & Final Presentation (Sprint 5)
- [ ] End-to-end integration testing and user validation.
- [ ] Documentation polish, demo video recording, and presentation slides.
