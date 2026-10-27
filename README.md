<p align="center">
  <img src="assets/infosys-springboard-logo.png" alt="Infosys Springboard" width="320" />
</p>

<h1 align="center">AI Product Manager Copilot</h1>

<p align="center">
  <strong>Infosys Springboard Team 2</strong>
</p>

<p align="center">
  AI-powered customer feedback analysis, feature prioritization, requirements generation, and product roadmap planning.
</p>

---

## 📌 About the Project

AI Product Manager Copilot is an AI-powered platform designed to help product teams understand customer feedback and turn it into actionable product decisions.

The system analyzes customer reviews, support tickets, and feature requests to identify recurring pain points, prioritize improvements, generate Product Requirement Documents (PRDs), create user stories, and support roadmap planning.

## 🎯 Project Objectives

- Analyze customer feedback from multiple sources.
- Identify recurring user pain points, themes, and trends.
- Aggregate similar feature requests.
- Prioritize features using configurable scoring and impact analysis.
- Generate PRDs, user stories, and acceptance criteria.
- Support product roadmap planning and reporting.
- Provide a conversational assistant for product-related questions.

## ✨ Planned Features

- **Feedback ingestion:** Import customer feedback and support tickets.
- **Feedback intelligence:** Classify feedback and extract common themes.
- **Feature prioritization:** Rank feature requests using demand and impact signals.
- **AI documentation:** Generate PRDs, user stories, and acceptance criteria.
- **Roadmap planning:** Organize proposed features into development stages.
- **Insights dashboard:** Present trends, summaries, and product insights.
- **Conversational assistant:** Ask questions about collected feedback and analysis.

## 🧰 Technology Stack

| Layer | Technology |
|---|---|
| Frontend | ReactJS + Vite + TypeScript |
| Backend | Python FastAPI (Unified REST API & AI Orchestration) |
| Database | MongoDB Atlas |
| AI Framework | LangChain |
| LLM Providers | Groq (Llama-3.3-70b), Google Gemini, OpenRouter |

## 🏗️ Folder Structure

```text
Infosys-Springboard-Team-2-AI-Product-Manager-Copilot/
│
├── README.md                          # Project documentation and setup guide
├── CONTRIBUTING.md                    # Git workflow and team guidelines
├── .gitignore                         # Git exclusion rules (secrets, venv, node_modules)
├── .env.example                       # Template for environment configuration
│
├── frontend/                          # React + Vite + TypeScript application
│   ├── public/                        # Static assets (favicons, icons)
│   ├── src/
│   │   ├── assets/                    # Media and images
│   │   ├── components/                # Reusable UI widgets
│   │   ├── layouts/                   # Page shell layouts
│   │   ├── pages/                     # Full-page views
│   │   ├── features/                  # Module feature components
│   │   ├── hooks/                     # Custom React hooks
│   │   ├── services/                  # API client & backend service bridges
│   │   ├── types/                     # Shared TypeScript interfaces
│   │   ├── utils/                     # Helper functions
│   │   ├── App.tsx                    # Main App component
│   │   ├── main.tsx                   # Frontend entry point
│   │   └── index.css                  # Design tokens & styling
│   ├── package.json                   # Frontend dependencies
│   ├── tsconfig.json                  # TypeScript compiler settings
│   └── vite.config.ts                 # Vite bundler configuration
│
├── backend/                           # Unified Python FastAPI backend
│   ├── app/
│   │   ├── api/                       # REST endpoint routers (v1)
│   │   ├── core/                      # Config (pydantic-settings), database client, security
│   │   ├── models/                    # MongoDB data models
│   │   ├── schemas/                   # Pydantic validation schemas
│   │   └── services/                  # LangChain AI pipelines & business logic
│   ├── main.py                        # FastAPI server entry point & CORS
│   └── requirements.txt               # Python package dependencies
│
├── docs/                              # Project architecture & team specifications
│   ├── architecture.md                # System design and component interactions
│   ├── api-contracts.md               # REST endpoint specifications & schemas
│   ├── database-schema.md             # MongoDB Atlas collections and indexes
│   ├── development-plan.md            # 10 core modules and phased sprint plan
│   └── team-roles.md                  # 5-member division of responsibilities
│
├── sample-data/                       # Fictional customer feedback dataset for testing
│   └── customer-feedback-sample.csv
│
└── tests/                             # Test suite and smoke tests
    └── README.md
```

## 👥 Team

**Infosys Springboard Team 2**

| Team Member | Responsibility | Focus |
|---|---|---|
| P.V Purushotham | Frontend and Dashboard | UI system, charts, KPIs (Module 1 UI, Module 10) |
| Aedulla Harini | Backend and Database | FastAPI server, Mongo Atlas, Auth, CSV ingestion (Modules 1, 2, 3) |
| Abhranil Dutta | AI Feedback Analysis | LangChain clustering & sentiment engine (Module 4) |
| Divyaprabha B S | Feature Aggregation and Prioritization | Backlog deduplication & RICE scoring engine (Modules 5, 6) |
| Aditya Yadav | PRD Generation, Roadmap, and AI Assistant | PRD generator, roadmap kanban & chat copilot (Modules 7, 8, 9) |

*(Refer to [docs/team-roles.md](docs/team-roles.md) for detailed task breakdowns.)*

## 🚀 Getting Started (Beginner Guide)

### Prerequisites

Make sure the following are installed on your machine:
- **Git**: [https://git-scm.com/](https://git-scm.com/)
- **Node.js (v18+) & npm**: [https://nodejs.org/](https://nodejs.org/)
- **Python (v3.10+)**: [https://www.python.org/](https://www.python.org/)
- Free **MongoDB Atlas** account: [https://www.mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
- Free API key from **Groq** ([console.groq.com](https://console.groq.com)) or **Google AI Studio** ([aistudio.google.com](https://aistudio.google.com))

---

### Step 1: Clone and Set Up Environment Variables

```bash
# Clone the repository
git clone <YOUR_REPOSITORY_URL>
cd Infosys-Springboard-Team-2-AI-Product-Manager-Copilot

# Create your local .env from the template
cp .env.example .env
```

Open `.env` and fill in your connection strings and API keys:
- `MONGODB_URI`: Your MongoDB Atlas connection string.
- `GROQ_API_KEY`: Your Groq API key (or `GEMINI_API_KEY`).

---

### Step 2: Set Up and Run the Backend (Python FastAPI)

Open a terminal in the project root:

```bash
# Navigate to backend
cd backend

# Create a virtual environment
python -m venv .venv

# Activate the virtual environment
# On Windows (PowerShell):
.venv\Scripts\Activate.ps1
# On Windows (Command Prompt):
.venv\Scripts\activate.bat
# On macOS/Linux:
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run the FastAPI development server
python main.py
```

The backend will start at `http://localhost:8000`.  
Visit the interactive Swagger API documentation at: **`http://localhost:8000/docs`**

---

### Step 3: Set Up and Run the Frontend (React + Vite)

Open a second terminal window in the project root:

```bash
# Navigate to frontend
cd frontend

# Install Node dependencies
npm install

# Start Vite development server
npm run dev
```

Open your browser at **`http://localhost:5173`**. You should see the AI Product Manager Copilot starter interface indicating backend connection status.

## 🚀 Milestone 1 Showcase & Monday Demo Guide

Milestone 1 (Week 1–2) delivers the complete customer feedback ingestion, validation, cleaning, categorization, and dashboard analytics pipeline.

### Quick Start (Windows PowerShell)

#### 1. Backend Server (FastAPI + MongoDB Engine)
Open a terminal in the project root:
```powershell
cd backend
python -m pip install -r requirements.txt
python -m uvicorn main:app --port 8000 --reload
```
API runs on **`http://127.0.0.1:8000`** (Swagger docs at **`http://127.0.0.1:8000/docs`**).

#### 2. Frontend Development Server (React + Vite + TypeScript)
Open a second terminal:
```powershell
cd frontend
npm install
npm run dev
```
Open **`http://localhost:5173`** in your browser.

#### 3. Run Automated Tests
```powershell
pytest
```
Executes all 21 automated unit and integration tests verifying CSV ingestion, blank text rejection, duplicate detection, malformed header handling, and categorization fallbacks.

---

### 📋 Monday Live Demonstration Script (Step-by-Step)

Follow this 5-minute walkthrough during your showcase:

1. **Screen 1: Executive Dashboard (`/dashboard`)**
   - Point out the dark navy sidebar with `AI Product Manager Copilot` and the clean SaaS canvas.
   - Showcase the 4 KPI cards: **Total Feedback (248)**, **Processed (220 with 88.7% success rate)**, **Pending (18)**, and **Invalid / Rejected (10)**.
   - Show the **Feedback by Category Donut Chart** (7-category breakdown) and **Feedback by Source Bar Chart** (Reviews, Support Tickets, Feature Requests, General).
   - Show the **Recent Activity timeline** and **Recent Feedback table**. Click the eye icon on any row to open the feedback details modal.

2. **Screen 2: Customer Feedback Import (`/import`)**
   - Click **"Import Feedback"** in the sidebar.
   - Click **"Download Sample CSV"** to demonstrate one-click test file generation.
   - Show the **CSV Format Requirements** guide.
   - Toggle to **"Add Manually"** to show single feedback submission.
   - In the **Import History** table at the bottom, click the blue **Eye** button on `customer_feedback_nov.csv` (or drag and drop a CSV into the dropzone).

3. **Screen 3: Preview & Validate CSV (`/preview`)**
   - Explain the 3 summary metric cards: **Valid Records (220)**, **Invalid Records (10)**, and **Duplicate Records (18)**.
   - Scroll through the validation data grid: show how empty feedback text (`Row 4`) and corrupted date formats (`Row 5`) are flagged with red `Invalid` badges and clear error explanations, while duplicate submissions (`Row 6`) are flagged with amber `Duplicate` badges.
   - Click **"Import 220 Valid Records"**. Point out the success toast notification.

4. **Screen 4: Feedback Analysis & Cleaning (`/feedback`)**
   - Demonstrate the side-by-side comparison between **Original Feedback Text** and **Cleaned & Normalized Text** (whitespace collapsed, quotes normalized).
   - Filter by category (e.g., *Bug / Technical* or *Performance*), source (e.g., *Support Ticket*), or use the search box.
   - Click on any row to inspect the full NLP classification, sentiment score, and metadata.

5. **Screen 5: System Architecture & Requirements (`/documentation`)**
   - Click **"Documentation"** in the sidebar.
   - **Architecture Tab**: Walk through the 3-tier diagram (React TS $\to$ FastAPI $\to$ MongoDB Atlas + LLM Services) and review the Key Components checklist.
   - **Database Schema Tab**: Present the document schemas for `feedbacks` and `import_history`.
   - **Data Pipeline Tab**: Explain the 5-stage ingestion, cleaning, deduplication, categorization, and persistence pipeline.
   - **Requirements Tab**: Confirm 100% completion of Milestone 1 objectives.

---

## 🔐 Security & Configuration

- Copy `.env.example` to `.env` in the project root or backend folder.
- MongoDB Atlas connection string (`MONGODB_URI`) is optional for local development; when unconfigured, the system automatically uses an in-memory database engine so demonstrations never crash.
- Supported LLM API keys: `GROQ_API_KEY` or `GEMINI_API_KEY`. When unconfigured, heuristic rule-based categorization executes with zero errors.

---

<p align="center">
  <sub>Built by Infosys Springboard Team 2</sub>
</p>
