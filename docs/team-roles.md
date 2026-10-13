# 👥 Team Roles & Responsibilities

**Infosys Springboard Team 2 — AI Product Manager Copilot**

This document establishes the responsibilities, module ownership, and key deliverables for each of the five team members.

---

## 📋 Role Matrix Overview

| Team Member | Primary Role | Modules Owned | Key Technologies |
| :--- | :--- | :--- | :--- |
| **Member 1** | Frontend & Dashboard | Module 1 (UI), Module 10 | React, Vite, TypeScript, Tailwind CSS, Chart.js / Recharts |
| **Member 2** | Backend & Database | Module 1 (Auth), Module 2, Module 3 | Python, FastAPI, Motor, MongoDB Atlas, Pydantic |
| **Member 3** | AI Feedback Analysis | Module 4 | LangChain, Groq / Gemini, Prompt Engineering, Text Clustering |
| **Member 4** | Feature Aggregation & Prioritization | Module 5, Module 6 | Python, LangChain, RICE Algorithm, Scoring Engines |
| **Member 5** | PRD Generation, Roadmap & Assistant | Module 7, Module 8, Module 9 | LangChain, Prompt Chains, React Markdown, Conversational Memory |

---

## 🔍 Detailed Member Breakdown

### Member 1: Frontend and Dashboard
- **Name**: `[Member 1 Name]`
- **GitHub Username**: `@[username-1]`
- **Primary Responsibilities**:
  - Set up and maintain the ReactJS + Vite + TypeScript frontend framework.
  - Design the design system, navigation bar, layouts, and responsive pages.
  - Implement the **Module 10: Reporting and Insights Dashboard** with interactive charts (sentiment distribution, theme frequency, feedback velocity).
  - Collaborate with backend teammates to integrate REST API endpoints.

---

### Member 2: Backend and Database
- **Name**: `[Member 2 Name]`
- **GitHub Username**: `@[username-2]`
- **Primary Responsibilities**:
  - Maintain the unified FastAPI backend server, database connections, and middleware.
  - Set up and configure the **MongoDB Atlas** cluster and define database collections.
  - Implement **Module 1: User Authentication & Workspaces** (JWT auth, register, login).
  - Implement **Module 2: Customer Feedback Ingestion** (file upload handling, CSV parsing, data validation).
  - Implement **Module 3: Product Analytics Data Integration**.

---

### Member 3: AI Feedback Analysis
- **Name**: `[Member 3 Name]`
- **GitHub Username**: `@[username-3]`
- **Primary Responsibilities**:
  - Lead the AI pipeline for **Module 4: Feedback Classification and Theme Extraction Engine**.
  - Configure LangChain prompts and LLM provider drivers (Groq, Gemini, OpenRouter).
  - Build classification logic for sentiment analysis (positive, neutral, negative) and categorizing topics (UX, Performance, Bug, Security, Integration).
  - Develop semantic clustering logic to group individual feedback tickets into overarching problem themes.

---

### Member 4: Feature Aggregation and Prioritization
- **Name**: `[Member 4 Name]`
- **GitHub Username**: `@[username-4]`
- **Primary Responsibilities**:
  - Build **Module 5: Feature Request Aggregation** to synthesize user feedback clusters into actionable feature proposals.
  - Implement **Module 6: AI-Based Prioritization and Impact Analysis Engine**.
  - Formulate and code the RICE scoring model `(Reach * Impact * Confidence) / Effort` and impact weights.
  - Design API endpoints for retrieving the prioritized backlog and adjusting criteria weights.

---

### Member 5: PRD Generation, Roadmap, and AI Assistant
- **Name**: `[Member 5 Name]`
- **GitHub Username**: `@[username-5]`
- **Primary Responsibilities**:
  - Implement **Module 7: PRD and User Story Generation** (generating structured PRDs with acceptance criteria).
  - Build **Module 8: Roadmap Planning and Visualization** (Now / Next / Later kanban scheduling).
  - Develop **Module 9: Conversational Product Intelligence Assistant** (LangChain conversational retrieval agent to answer product queries with feedback citations).

---

## 🤝 Collaboration Agreement
- **Daily Check-ins**: Share daily 5-minute progress updates and blockers.
- **Code Reviews**: Every pull request must be reviewed by at least one teammate before merging into `main`.
- **API Alignment**: Changes to endpoints or data models must be documented in `docs/api-contracts.md` before coding.
