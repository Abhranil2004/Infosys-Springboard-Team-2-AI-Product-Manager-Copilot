# 🏗️ System Architecture

## 1. Executive Overview

**AI Product Manager Copilot** is designed to streamline customer feedback analysis, automate feature extraction, score product priorities, generate Product Requirement Documents (PRDs), and assist product managers through an intelligent conversational interface.

Based on the project evaluation, the team has chosen a **unified Python FastAPI backend** paired with a **ReactJS + Vite + TypeScript frontend** and **MongoDB Atlas** database.

---

## 2. Architecture Rationale

### Why Unified Python FastAPI?
1. **Native LangChain Integration**: LangChain has first-class Python support with immediate access to state-of-the-art LLM provider drivers (`langchain-groq`, `langchain-google-genai`, etc.).
2. **Simplified Team Collaboration**: As a 5-member student team, maintaining a single unified backend prevents cross-service network orchestration complexity, duplicate deployment steps, and microservice overhead while delivering high asynchronous performance via ASGI (Uvicorn/Starlette).
3. **Pydantic Validation**: Strong end-to-end data validation and automatic OpenAPI / Swagger documentation (`/docs`) makes frontend-backend integration fast and transparent.

---

## 3. High-Level System Architecture Diagram

```text
┌──────────────────────────────────────────────────────────────┐
│                    Frontend Layer (ReactJS)                  │
│       Vite + TypeScript + Modern UI Components (Tailwind/CSS)│
└──────────────────────────────┬───────────────────────────────┘
                               │
                               │ HTTPS / JSON REST API
                               ▼
┌──────────────────────────────────────────────────────────────┐
│             Unified Backend Layer (Python FastAPI)            │
│  ┌───────────────────────┐         ┌───────────────────────┐ │
│  │   API Routers (v1)    │         │ Business Core Services│ │
│  │  - /auth & /workspaces│         │  - Feedback Ingestion │ │
│  │  - /feedback          │         │  - Theme Clustering   │ │
│  │  - /features          │<───────>│  - Priority Scoring   │ │
│  │  - /prd               │         │  - PRD Generation     │ │
│  │  - /roadmap           │         │  - Assistant Agent    │ │
│  │  - /dashboard         │         │  - Analytics Engine   │ │
│  └───────────────────────┘         └───────────┬───────────┘ │
└──────────────┬─────────────────────────────────┼─────────────┘
               │                                 │
               ▼                                 ▼
┌──────────────────────────────┐   ┌───────────────────────────┐
│     Database Storage         │   │   AI & LLM Orchestration  │
│       MongoDB Atlas          │   │      (LangChain Core)     │
│  - Users / Workspaces        │   ├───────────────────────────┤
│  - Customer Feedback         │   │ Multi-Provider LLM Router:│
│  - Themes & Feature Backlog  │   │  • Groq (Fast Inference)  │
│  - PRDs & User Stories       │   │  • Gemini (Deep Context)  │
│  - Roadmaps & Chat History   │   │  • OpenRouter (Aggregator)│
└──────────────────────────────┘   └───────────────────────────┘
```

---

## 4. Key Architectural Layers

### 4.1 Frontend Layer (`frontend/`)
- **Technology**: React 18, Vite, TypeScript.
- **Responsibilities**:
  - User authentication and role/workspace switching.
  - CSV/JSON feedback upload interface with drag-and-drop.
  - Interactive visualization dashboards (charts for sentiment, theme distributions, feature priority matrices).
  - Markdown editor and renderer for generated PRDs and user stories.
  - Real-time conversational interface with product intelligence copilot.

### 4.2 Unified Backend Layer (`backend/`)
- **Technology**: FastAPI, Uvicorn, Motor (Async MongoDB Driver), Pydantic v2.
- **Responsibilities**:
  - Exposes RESTful endpoints conforming to OpenAPI standards.
  - Coordinates data ingestion, CSV parsing, and validation.
  - Houses the AI pipelines and prompt management.
  - Handles JWT-based authentication and secure session state.

### 4.3 Database Layer (MongoDB Atlas)
- **Technology**: MongoDB Atlas (NoSQL Document Store).
- **Responsibilities**:
  - Flexible document schemas for unstructured feedback, varied ticket formats, nested PRD sections, and dynamic scoring matrices.
  - Native full-text and vector indexing for contextual similarity retrieval.

### 4.4 AI & LangChain Layer
- **Technology**: LangChain, Groq SDK, Google Generative AI SDK, OpenRouter API.
- **Responsibilities**:
  - Prompt templates for zero-shot and few-shot feedback classification.
  - Semantic clustering to aggregate duplicate customer requests.
  - Weighted impact scoring algorithms (RICE / MoSCoW framework augmentation).
  - Generation of structured PRDs with user stories, acceptance criteria, and edge cases.
  - Chat memory management for context-aware copilot conversations.
