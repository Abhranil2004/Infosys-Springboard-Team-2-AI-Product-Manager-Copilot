# 📋 Comprehensive Project Report: AI Product Manager Copilot
**Project Name:** AI Product Manager Copilot  
**Initiative:** Infosys Springboard — Team 2  
**Date:** March 2025  
**Version:** 2.4.0 (Production-Ready Modern SaaS)

---

## 1. Executive Summary & Vision

The **AI Product Manager Copilot** is an enterprise-grade SaaS intelligence platform built to bridge the gap between high-volume raw customer feedback and strategic product execution. Modern product management teams are overwhelmed by thousands of fragmented customer inputs arriving across Zendesk tickets, Discord channels, email threads, Salesforce CRM cases, G2 reviews, and community portals. 

This platform automates the entire product lifecycle:
1. **Ingesting & Normalizing** multi-channel unstructured feedback.
2. **Clustering & Synthesizing** customer pain points into coherent thematic clusters using autonomous AI agents.
3. **Evidence-Based RICE Prioritization** (Reach, Impact, Confidence, Effort) driven by actual customer ticket counts and sentiment intensity.
4. **Autonomous PRD & User Story Generation** with acceptance criteria and technical implementation considerations.
5. **Interactive Strategic Roadmap Planning** across Now / Next / Later delivery horizons.
6. **AI Copilot Assistance** providing an interactive conversational interface grounded in ingested feedback and backlog evidence.

---

## 2. System Architecture & End-to-End Workflow

```mermaid
flowchart TD
    subgraph DataCollection["1. Data Collection & Ingestion Layer"]
        UserPortal["Customer Feedback Portal"]
        CSVUpload["Bulk CSV / Excel Import"]
        APIHook["Direct Webhook / REST API"]
    end

    subgraph BackendGateway["2. Backend API & Ingestion Engine (FastAPI)"]
        FastAPI["FastAPI 0.110 Async Gateway"]
        Pydantic["Pydantic v2 Schema Validation"]
        NotificationMgr["Real-time Notification Dispatcher"]
        MongoStorage["MongoDB Atlas Storage (motor)"]
    end

    subgraph AIAgents["3. CrewAI + GroqCloud Multi-Agent Pipeline"]
        A1["Agent 1: Feedback Analysis Specialist"]
        A2["Agent 2: Sentiment & Emotion Classifier"]
        A3["Agent 3: Feature Prioritisation Strategist"]
        A4["Agent 4: PRD & User Story Architect"]
        A5["Agent 5: Strategic Roadmap Planner"]
        A6["Agent 6: Product Intelligence Copilot"]
    end

    subgraph FrontendApp["4. Modern SaaS React Frontend (Vite + TS + Tailwind)"]
        Dashboard["Overview Dashboard"]
        PipelineUI["How AI Works (Real-time Pipeline)"]
        FeedbackBacklog["Feedback Ingestion & Explorer"]
        ThemesClusters["Themes & Clusters"]
        Prioritization["RICE Prioritizer (Manual + AI)"]
        PRDStudio["PRD Studio & Story Generator"]
        RoadmapKanban["Strategic Roadmap Horizons"]
        CopilotChat["AI Copilot Interactive Chat"]
    end

    DataCollection --> FastAPI
    FastAPI --> Pydantic
    Pydantic --> MongoStorage
    Pydantic --> NotificationMgr
    NotificationMgr --> FrontendApp
    
    FastAPI --> AIAgents
    AIAgents --> MongoStorage
    MongoStorage --> FrontendApp
```

### End-to-End Data Lifecycle:
1. **Ingestion First (Zero Fake Data)**:
   - The application strictly operates on ingested data. Default mock databases and auto-populated seeds have been eliminated to ensure that analytics and metrics reflect real-world inputs.
2. **Notification Dispatch**:
   - As incoming feedback is posted (via the public submission portal or bulk import), backend and frontend events instantly notify the user via the unread badge and dropdown menu.
3. **Multi-Agent Orchestration**:
   - The **CrewAI** engine initiates sequential or hierarchical crews powered by **GroqCloud LLaMA-3.3-70b-Versatile** inference for ultra-low latency sub-second processing.
4. **Interactive Validation & Refinement**:
   - AI outputs are never blindly committed: PRDs, user stories, and RICE feature proposals must be explicitly approved and saved by the human Product Manager before moving onto the roadmap.

---

## 3. The 6 Autonomous AI Agents (CrewAI)

| Agent Name | Role | Primary Responsibility | Backed Tools & Engine |
| :--- | :--- | :--- | :--- |
| **Agent 1: Feedback Analysis Specialist** | Senior Product Researcher | Cleans, deduplicates, and extracts core user pain points and feature requests from raw unstructured text. | Python regex, MongoDB query filters, GroqCloud |
| **Agent 2: Sentiment & Emotion Classifier** | Customer Sentiment Analyst | Analyzes emotional tone (Frustrated, Delighted, Neutral), calculates urgency, and tags NPS/CSAT impact. | GroqCloud NLP, VADER/Zero-shot sentiment evaluation |
| **Agent 3: Prioritisation Strategist** | Product Operations & Strategy Lead | Evaluates customer reach, financial impact, and engineering confidence to suggest mathematically grounded RICE scores with verifiable justifications. | RICE algorithm engine, GroqCloud structured JSON output |
| **Agent 4: PRD Architect** | Principal Technical Product Manager | Synthesizes approved backlog features into comprehensive Product Requirement Documents (PRDs), including user stories, acceptance criteria, and technical constraints. | Markdown synthesizer, GroqCloud LLaMA-3.3-70b |
| **Agent 5: Roadmap Planner** | Agile Delivery Director | Evaluates team velocity, dependencies, and business horizon readiness to organize features into Now (Current Sprint), Next (Upcoming Quarter), and Later (Future Exploration). | Horizon mapping engine, milestone calculator |
| **Agent 6: Product Intelligence Copilot** | Senior PM Advisor & Chatbot | Answers real-time questions about customer trends, feature trade-offs, and competitor gaps based strictly on stored evidence. | Contextual vector retrieval, conversational chat engine |

---

## 4. Comprehensive Inventory of What Has Been Done

### A. Clean Modern Navigation & SaaS Layout
- **Revamped Sidebar**: Restructured from an overloaded 10+ item list into 4 logical product workflow sections:
  - *Main Navigation*: Dashboard, Ingest Feedback, Feedback Backlog.
  - *AI Analysis*: How AI Works (Live Execution Pipeline), Themes & Clusters, Prioritization (RICE).
  - *Product Planning*: PRD Studio & Stories, Roadmap Planner.
  - *AI Assistant*: AI Copilot Chat.
- **Removed Deprecated Specs Section**: Purged "System Specs" from the navigation, eliminating clutter.
- **Persistent Header**: Equipped with dark/light mode switcher, search bar, active status indicator, and interactive Notification Center.

### B. High-Contrast Light & Dark Theme Overhaul
- **Roadmap Kanban**: Replaced hardcoded dark slate backgrounds with high-contrast, theme-aware CSS classes (`bg-slate-100` / `dark:bg-slate-800/60`).
- **Data Table Readability**: Repaired RICE priority table headers and rows so text, labels, and numbers are crisp and legible in light mode.
- **Empty State Graphics**: Custom SVGs and clean typography for columns and lists with zero records.

### C. Pure Data-Driven Architecture (Removed All Mock Data)
- **Eliminated Fake/Seed Data**: Emptied `INITIAL_FEEDBACK`, `INITIAL_THEMES`, `INITIAL_FEATURES`, `INITIAL_PRDS` in mock utilities.
- **Storage Cleanup**: Reset `localStorage` caching to guarantee zero leftover placeholder rows.
- **Dynamic Empty States**: Dashboard metric tiles display true `0` counts and prompt users to begin ingestion rather than showing artificial demo numbers.

### D. Real-Time Request Notification System
- **Notification Bell & Badge**: Added a dynamic notification trigger to the header displaying live unread counts (`1`, `2`, `3+`).
- **Interactive Flyout**:
  - Displays customer name, company tier (Enterprise, Mid-Market, SMB), channel, urgency, and timestamp.
  - "Mark All as Read" and "Clear All" actions.
  - Direct click-to-view navigation leading directly to the new feedback record.
- **Live In-App Toasts**: Subtle popups triggered whenever new feedback is submitted via the portal or imported from CSV.

### E. Dual-Method "Create Backlog Feature" Modal (Prioritization Studio)
- **1. Manual Creation**: Full control over title, category, description, Reach, Impact, Confidence, and Effort with instant RICE score calculation.
- **2. AI-Assisted Creation**:
  - Dedicated *"Generate with AI"* trigger.
  - Users select an existing customer theme/cluster from real feedback.
  - Backend invokes `synthesize_feature_with_rice_crew` on GroqCloud.
  - Returns suggested title, category, description, and individual RICE parameters.
  - **Explainability**: Every RICE parameter displays an evidence-backed justification box.
  - **Confidence Badging**: Displays "Needs manual estimation" whenever data is sparse.
  - **Supporting Feedback Citations**: Shows verbatim customer quotes behind the score.
  - **Mandatory Human Approval**: Requires explicit review and approval before persisting to MongoDB.

### F. Dynamic AI Pipeline Visualization ("How AI Works")
- Replaced static diagrams with an interactive step-by-step visual execution board.
- Shows live agent cards with execution states: `Waiting`, `Processing`, `Completed`, `Failed`.
- Visual workflow arrows and task progress logs tracking data transformation in real time.

---

## 5. Technology Stack & Tools

### Frontend
- **Framework:** React 18 with TypeScript
- **Bundler & Build Tool:** Vite 5 (sub-3-second production builds)
- **Styling:** Tailwind CSS with custom CSS variables for dark/light themes
- **Icons:** Lucide React
- **HTTP Client:** Fetch API with typed async wrappers
- **Routing & State:** Single-Page State-driven routing with localStorage persistence and live notification hooks

### Backend
- **Framework:** FastAPI 0.110+ (Python 3.11)
- **ASGI Server:** Uvicorn with auto-reload
- **Validation:** Pydantic v2 schemas
- **Database Driver:** Motor (async Python driver for MongoDB)
- **CORS & Middleware:** Configured for cross-origin enterprise frontend integration

### AI & Agent Orchestration
- **Agent Framework:** CrewAI 0.28+
- **Inference Engine:** GroqCloud API (LLaMA-3.3-70b-Versatile)
- **Task Management:** Sequential & hierarchical multi-agent crews
- **Prompt Engineering:** Strict JSON extraction, role-playing product personas, and zero-hallucination validation

### Database & Storage
- **Database:** MongoDB Atlas (NoSQL)
- **Collections:** `feedback`, `themes`, `features`, `prds`, `roadmaps`
- **Indexing:** Text search indices on feedback title, body, and customer tier

---

## 6. What is Currently in Progress & Next Steps

```mermaid
flowchart LR
    Completed["Completed Milestones\n(Core MVP, UI/UX, AI Pipeline,\nRICE Synthesizer, Notifications)"]
    Phase1["In Progress: Integrations\n(Jira & GitHub Sync)"]
    Phase2["Next: Atlas Vector Search\n(Automated Semantic Deduplication)"]
    Phase3["Next: Multi-Tenant RBAC\n(Enterprise Roles & Audit Logs)"]

    Completed --> Phase1 --> Phase2 --> Phase3
```

### 1. External Project Management Integrations (In Progress)
- **Jira Software Sync:** One-click export of approved PRD user stories to Jira Epics and Issues.
- **GitHub Issues Integration:** Syncing technical acceptance criteria directly to developer repos.

### 2. MongoDB Atlas Vector Search Embeddings (Scheduled Next)
- Transitioning cluster matching from text matching to semantic embeddings (`text-embedding-3-small` / open-source embeddings).
- Automatic identification of duplicate feedback across disparate channels even when phrasing differs.

### 3. Customer Sentiment Trend Forecasting (Scheduled Next)
- Predictive drift detection alerting PMs when negative sentiment on a specific module rises by >15% week-over-week.

---

## 7. How to Run the Application Locally

### Prerequisites
- Node.js 18+ & npm
- Python 3.10+
- MongoDB instance (local or Atlas URI)
- GroqCloud API Key

### Step 1: Start Backend
```powershell
cd backend
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### Step 2: Start Frontend
```powershell
cd frontend
npm install
npm run dev
```
Open your browser at `http://localhost:5173`.

---
*Report prepared for Infosys Springboard Team 2 evaluation and stakeholder review.*

