# 🚀 AI Product Manager Copilot
**Infosys Springboard Virtual Internship 7.0 — Team 2**

[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688.svg?style=flat&logo=fastapi)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/Frontend-React%20%2B%20TypeScript%20%2B%20Vite-61DAFB.svg?style=flat&logo=react)](https://react.dev/)
[![CrewAI](https://img.shields.io/badge/Multi--Agent-CrewAI-FF4B4B.svg?style=flat)](https://www.crewai.com/)
[![GroqCloud](https://img.shields.io/badge/Inference-GroqCloud%20LLaMA--3-F55036.svg?style=flat)](https://groq.com/)
[![MongoDB](https://img.shields.io/badge/Database-MongoDB%20Atlas-47A248.svg?style=flat&logo=mongodb)](https://www.mongodb.com/atlas)
[![SMTP](https://img.shields.io/badge/Email-Resend%20SMTP%20TLS-000000.svg?style=flat)](https://resend.com/)

An autonomous, multi-agent AI product management copilot designed to bridge the gap between customer feedback and engineering execution. The platform ingests multi-channel customer reviews, classifies sentiment, clusters recurring themes, mathematically prioritizes backlogs with explainable RICE scoring, generates 11-section PRDs with Gherkin BDD user stories, schedules strategic roadmap horizons, and provides a conversational copilot grounded in workspace data.

------
## Key Features

- 🤖 **Multi-Agent AI System:** Four specialized CrewAI agents for automated product management.
- 📊 **Sentiment Analysis:** Classifies customer feedback into positive, negative, and neutral categories.
- 🧠 **AI Theme Clustering:** Identifies recurring customer problems using NLP and TF-IDF.
- 🎯 **RICE Prioritization:** Ranks feature requests using Reach, Impact, Confidence, and Effort.
- 📝 **Automated PRD Generation:** Generates structured 11-section Product Requirement Documents.
- 👨‍💻 **BDD User Stories:** Creates INVEST-based user stories with Gherkin acceptance criteria.
- 🗺️ **Strategic Roadmap Planning:** Organizes initiatives into Now, Next, and Later horizons.
- 💬 **AI Product Copilot:** Answers product-related questions using verified customer feedback.
- 📈 **Executive Strategy Reports:** Generates business insights, risk assessments, and KPI targets.
- 🔐 **Secure Authentication:** Provides role-based access control and email OTP verification.


## 📸 Visual Product Walkthrough & Screenshots

Explore the end-to-end user experience across both the **Product Manager Admin Studio** and the **Customer Self-Service Portal**:

### 1. Enterprise Authentication & Security Gateway
Secure entry with role-based routing (Admin vs Customer), Bcrypt salted password hashing, and live 6-digit email OTP verification via Resend SMTP.

![Authentication Gateway](screenshorts/1.png)

* **Features**: Live backend health probe, strict RBAC isolation, 6-digit OTP verification with 30s resend cooldown, and responsive neo-brutalist UI.

---

### 2. Customer Voice & Feedback Portal (Self-Service)
Allows enterprise and pro customers to submit feature requests, track ticket lifecycle, and explore how feedback informs product decisions.

| Submit Customer Feedback | Ticket Lifecycle Tracker |
|:---:|:---:|
| ![Submit Idea](screenshorts/2.png) | ![My Tickets](screenshorts/3.png) |
| *Category selection, module tagging, and star rating* | *Real-time 4-step pipeline execution tracker* |

#### Customer Knowledge Base & FAQs
Educational guide explaining automated sentiment extraction, mathematical RICE weighting, and customer tier multipliers.

![Knowledge Base](screenshorts/4.png)

---

### 3. Executive Product Dashboard & Triage Cockpit
Central command center for Product Managers showing real-time agent fleet health, ingestion volume, and category gravity.

![Executive Dashboard](screenshorts/5.png)

* **Telemetry**: Live status of 4 CrewAI agents, zero-shot classification precision, multi-channel distribution (Customer Portal, Zendesk, G2, Slack), and recent ticket activity.

---

### 4. Multi-Channel Ingestion & Backlog Triage
Ingest bulk feedback via CSV or manual entry with schema normalization, deduplication, and automated sentiment tagging.

| Ingest Customer Feedback Tickets | Customer Feedback Backlog & Triage |
|:---:|:---:|
| ![Ingest Feedback](screenshorts/6.png) | ![Feedback Backlog](screenshorts/7.png) |
| *Drag-and-drop CSV upload with schema validation* | *Master backlog with urgency coefficients and filtering* |

---

### 5. AI Theme Clustering & Mathematical Prioritization
Transform raw tickets into high-signal problem clusters and rank features using objective mathematical formulas.

| AI Theme Clustering & Problem Extraction | Mathematical RICE Prioritization Engine |
|:---:|:---:|
| ![Theme Clustering](screenshorts/8.png) | ![RICE Prioritization](screenshorts/9.png) |
| *NLP semantic clusters with enterprise ARR risk weighting* | *Interactive RICE formula sliders and 2×2 Value vs Effort matrix* |

---

### 6. PRD Studio & Strategic Roadmap Horizons
Convert top-priority clusters into comprehensive PRDs, Gherkin BDD user stories, and strategic Now / Next / Later roadmaps.

| PRD Studio & Gherkin BDD Stories | Strategic Roadmap Horizons Planner |
|:---:|:---:|
| ![PRD Studio](screenshorts/10.png) | ![Roadmap Planner](screenshorts/11.png) |
| *11-section PRDs with INVEST stories & Gherkin criteria* | *Now (Sprint), Next (Q2), and Later (H2) horizons* |

---

### 7. Grounded Conversational AI Product Copilot
A slide-out assistant that answers product queries strictly grounded in authorized customer feedback tickets with exact ID citations (`[FB-3184]`). Accessible anywhere from the dashboard card, top header, sidebar, or bottom-right floating badge.

![AI Product Copilot Drawer](screenshorts/12.png)

---

### 8. Milestone 4: Strategic Roadmap Planning & Milestone Recommendations
Sequences backlog initiatives into phased quarterly targets with intelligent dependency tracking and risk mitigation.

* **Multi-View Cockpit**:
  1. **Horizons Board**: Now (Current Sprint), Next (Q2), and Later (H2) Kanban board.
  2. **Milestones & Timeline (M1–M4)**: Interactive quarterly targets with progress velocity sliders, status dropdowns (`Planned`, `In Progress`, `Achieved`, `At Risk`), deliverable checklists, and risk tags.
  3. **Dependency Matrix**: Visual matrix tracing cross-milestone architectural prerequisites.
* **`[ ⚡ AI RECOMMEND MILESTONES ]`**: Autonomous CrewAI Roadmap Planner Agent evaluates features and schedules M1–M4 targets with 1-click apply and JSON export.

---

### 9. Milestone 4: Executive Summaries & Product Strategy Studio
Board-ready product strategy dossier generator powered by collaborative CrewAI multi-agent synthesis.

* **Executive Strategic Thesis**: High-level problem statement, market positioning, and core strategic objectives.
* **Voice of Customer (VoC) Sentiment Health**: Positive/Neutral/Negative ratios, NPS proxy score, and primary churn vs. advocacy drivers.
* **Strategic Opportunity Themes**: Thematic customer pain clusters mapped to customer mentions, ARR at risk / upsell potential, and recommended plays.
* **RICE-Ranked Roadmap Priorities**: Priority ranking with Reach, Impact, Confidence, Effort, and strategic rationale.
* **Phased Milestone Schedule (M1–M4)**: Release timeline with quarterly deliverables.
* **Strategic Risks & Contingency Playbook**: Severity breakdown, mitigation strategies, and assigned contingency owners.
* **Executive Board KPI Targets**: Measurable metrics, baseline figures, target goals, and target quarters.
* **Multi-Format Export**: 1-click `COPY .MD`, `DOWNLOAD .MD`, `EXPORT JSON`, and `PRINT` view.

---

## 🏛️ System Architecture

```text
Infosys-Springboard-Team-2-AI-Product-Manager-Copilot-general/
│
├── screenshorts/                    # Visual Product Screenshots (1.png - 12.png)
│
├── ai/                              # Standalone CrewAI Multi-Agent Architecture
│   ├── agents.py                    # 4 Core CrewAI Autonomous Agents
│   ├── crews.py                     # Multi-Agent Collaboration Crews & Tasks
│   ├── llm.py                       # Centralized GroqCloud & LiteLLM Gateway
│   └── README.md                    # Detailed Multi-Agent Pipeline Documentation
│
├── backend/                         # FastAPI REST API Backend
│   ├── app/
│   │   ├── api/v1/
│   │   │   ├── ai.py                # AI endpoints (classify, PRDs, roadmaps, copilot chat)
│   │   │   ├── auth.py              # MongoDB Atlas RBAC Auth, Resend SMTP OTP
│   │   │   ├── agents.py            # Agent fleet telemetry and task triggering
│   │   │   └── ingestion.py         # Multi-channel CSV ingestion and preprocessing
│   │   ├── core/
│   │   │   ├── config.py            # Pydantic v2 settings & environment manager
│   │   │   └── database.py          # Motor async driver for MongoDB Atlas
│   │   ├── schemas/                 # Pydantic request & response validation schemas
│   │   └── services/                # Business logic, CrewManager, TF-IDF clustering
│   ├── main.py                      # FastAPI Application Entrypoint
│   └── .env                         # Backend Environment Credentials (Git-Ignored)
│
├── frontend/                        # Modern React 18 + TypeScript + Vite UI
│   ├── src/
│   │   ├── components/              # Sidebar, Header, CopilotDrawer, SettingsModal
│   │   ├── pages/                   # 11 Module Pages (Dashboard, PRD Studio, StrategyReportsPage, etc.)
│   │   ├── services/api.ts          # Unified REST API Client
│   │   ├── types/index.ts           # Domain models and TypeScript interfaces
│   │   └── App.tsx                  # Root state coordinator and router
│   └── package.json                 # Node dependencies and build scripts
│
├── .env.example                     # Environment configuration template
└── README.md                        # Primary Project Documentation
```

---

## 🤖 CrewAI Multi-Agent System

The platform coordinates **4 specialized autonomous AI agents** powered by **GroqCloud LLaMA-3 LPU inference**:

```mermaid
flowchart LR
    A["Raw Customer Feedback\n(CSV / Portal / Slack)"] --> B["Agent 1: PRD Studio Agent"]
    A --> C["Agent 2: User Story & BDD Agent"]
    A --> D["Agent 3: RICE Prioritization Agent"]
    A --> E["Agent 4: Product Copilot Assistant"]
    
    B --> F["11-Section PRD Specification"]
    C --> G["Gherkin BDD Acceptance Criteria"]
    D --> H["Mathematical RICE Scores (R×I×C)/E"]
    E --> I["Grounded Chat Answers with [FB-ID] Citations"]
```

1. **PRD Studio Agent**: Analyzes problem statements, customer segments, and business goals to draft structured 11-section PRDs.
2. **BDD User Story Agent**: Generates agile user stories following the INVEST framework with executable Gherkin syntax (`Given-When-Then`).
3. **RICE Prioritization Agent**: Mathematically computes priority scores using `(Reach × Impact × Confidence) / Effort`, incorporating customer tier weighting.
4. **Product Intelligence Assistant**: Grounded conversational assistant that answers product questions using verified workspace feedback as citations.

---

## 📦 Supported Application Modules

| Module | Core Functionality | Target User |
|---|---|---|
| **Module 1: Authentication & RBAC** | MongoDB Atlas authentication, Bcrypt hashing, 6-digit email OTP reset via Resend SMTP | All Users |
| **Module 2: Customer Self-Service Portal** | Feature request submission, rating feedback, live 4-stage pipeline execution tracker | Customer / User |
| **Module 3: Feedback Ingestion & Cleansing** | CSV drag-and-drop batch upload, schema validation preview, multi-channel normalization | Product Manager |
| **Module 4: Feedback Backlog & Triage** | Central repository with sentiment classification, urgency coefficients, and search filters | Product Manager |
| **Module 5: Semantic Theme Clustering** | TF-IDF and NLP clustering into recurring problem areas with ARR risk estimation | Product Manager |
| **Module 6: Explainable RICE Prioritization** | Interactive sliders, 2×2 Value vs Effort scatter matrix, scenario planning | Product Manager |
| **Module 7: PRD Studio & Gherkin BDD** | 11-section PRDs, agile user stories, Given-When-Then criteria, Markdown / JSON export | Product Manager / Dev |
| **Module 8: Strategic Roadmap & Milestone Planning (Milestone 4)** | Horizons (Now/Next/Later), M1–M4 quarterly timeline, dependency matrix, and AI recommendations | Product Manager / Exec |
| **Module 9: Conversational AI Copilot** | Slide-out assistant grounded in workspace feedback citing exact ticket IDs | All Users |
| **Module 10: Executive Insights Dashboard** | Real-time agent status, category gravity, channel breakdown, and exportable reports | Product Manager / Exec |
| **Module 11: Executive Strategy Studio & Dossiers (Milestone 4)** | VoC sentiment health, opportunity themes with ARR risk, RICE rankings, risk playbook, and board KPIs | Product Manager / Leadership |

---

## 📡 Milestone 4 Strategic Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/v1/ai/roadmap/milestones` | Generate M1–M4 quarterly milestone recommendations via CrewAI Roadmap Planner |
| `GET` | `/api/v1/ai/roadmap/milestones` | Fetch stored roadmap milestones for workspace (MongoDB / in-memory) |
| `POST` | `/api/v1/ai/roadmap/milestones/save` | Upsert roadmap milestones and deliverables to MongoDB Atlas |
| `POST` | `/api/v1/ai/strategy/generate` | Synthesize full Executive Strategy Report with VoC, opportunity themes, and board KPIs |
| `GET` | `/api/v1/ai/strategy/reports` | List saved executive strategy dossiers for workspace |
| `POST` | `/api/v1/ai/strategy/save` | Save or modify an executive strategy dossier |
| `DELETE` | `/api/v1/ai/strategy/{report_id}` | Remove a strategy report by ID |

---

## 🔑 Default Roles & Access Credentials

Credentials stored and verified against **MongoDB Atlas** (`pm_copilot.users` collection):

| Role | Email | Password | Access Scope |
|---|---|---|---|
| **Product Manager (Admin)** | `admin@copilot.com` | `Admin@2026` | Full Access: Executive Dashboard, Ingestion, Themes, RICE, PRDs, Roadmaps, Copilot |
| **Customer User** | `customer@copilot.com` | `User@2026` | Customer Portal: Submit Ideas, Ticket Lifecycle Tracker, Knowledge Base |

*Note: You can also register a new account on the Sign In page. The first registered account automatically receives Admin privileges.*

---

## 🚀 Quickstart Guide

### 1. Prerequisites
- **Python 3.11+**
- **Node.js 18+** and **npm**
- **MongoDB Atlas** Cluster Connection String
- **GroqCloud API Key** ([console.groq.com](https://console.groq.com/keys))
- **Resend SMTP API Key** ([resend.com](https://resend.com/)) (for live email OTP delivery)

---

### 2. Environment Configuration

Create `backend/.env` (and root `.env`):

```env
# Database Configuration
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/pm_copilot?retryWrites=true&w=majority
DATABASE_NAME=pm_copilot

# LLM & AI Engine
DEFAULT_LLM_PROVIDER=groq
GROQ_API_KEY=gsk_your_groq_api_key_here
GROQ_MODEL=openai/gpt-oss-120b

# Security & Session
SECRET_KEY=pm_copilot_secret_jwt_key_32_characters_minimum_development

# Live Email Delivery (Resend SMTP)
SMTP_HOST=smtp.resend.com
SMTP_PORT=587
SMTP_USERNAME=resend
SMTP_PASSWORD=re_your_resend_api_key_here
SMTP_FROM_EMAIL=onboarding@resend.dev
SMTP_USE_TLS=True
```

---

### 3. Backend Setup & Startup

```bash
# Navigate to backend directory
cd backend

# Install Python dependencies
pip install -r requirements.txt

# Start FastAPI server with live reload
python -m uvicorn main:app --reload --port 8000
```

* API Docs (Swagger UI): `http://127.0.0.1:8000/docs`
* Health Endpoint: `http://127.0.0.1:8000/api/v1/health`

---

### 4. Frontend Setup & Startup

```bash
# Navigate to frontend directory
cd frontend

# Install Node dependencies
npm install

# Start Vite dev server
npm run dev
```

* Frontend Application: `http://localhost:5173/`

---

## 🛡️ Enterprise Security & Data Integrity

1. **Production-Ready Email Delivery**: OTPs are generated as cryptographically secure 6-digit random codes (`secrets.randbelow`) and dispatched over TLS via Resend SMTP.
2. **Zero OTP or Secret Exposure**: OTPs are hashed using SHA-256 with per-record salts and server secrets before storage. Neither the plaintext OTP nor SMTP credentials are ever returned in API responses, logs, or frontend state.
3. **Multi-Window Resend Support**: A 30-second cooldown timer prevents abuse while retaining recent unexpired codes within a 10-minute validity window.
4. **Grounded AI Guardrails**: The Product Copilot references authorized MongoDB feedback IDs (`[FB-3184]`) and explicitly refuses to fabricate evidence when query context is absent.
5. **Fail-Safe Offline Mode**: Full local fallbacks ensure seamless UI testing and demonstration even if external cloud services experience network disruptions.

---


## 👥 Infosys Springboard Team 2
* **Project**: AI Product Manager Copilot
* **Internship**: Infosys Springboard Virtual Internship 7.0
* **Domain**: Artificial Intelligence & Autonomous Product Operations
