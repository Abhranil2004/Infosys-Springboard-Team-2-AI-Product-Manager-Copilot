# GroqCloud & CrewAI Multi-Agent Integration Guide

## Project Information
- **Project Name**: AI Product Manager Copilot
- **Internship**: Infosys Springboard Virtual Internship 7.0
- **Team**: Team 2
- **AI Framework**: CrewAI
- **LLM Provider**: GroqCloud
- **LLM Integration**: LiteLLM

---

## 1. Overview & Architecture

The **AI Product Manager Copilot** uses **CrewAI** to orchestrate specialized autonomous agents powered by **GroqCloud** via **LiteLLM**. GroqCloud's Language Processing Units (LPUs) provide sub-second inference speeds, enabling real-time multi-agent product management workflows without lag.

```text
┌─────────────────────────────────────────────────────────────────┐
│                     FastAPI Backend Service                     │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │                CrewAI Multi-Agent Layer                   │  │
│  │                                                           │  │
│  │  1. Customer Feedback Analyst (VoC & Issue Categories)     │  │
│  │  2. Sentiment Analysis Agent (Emotion & Escalations)      │  │
│  │  3. Feature Prioritisation Agent (RICE Scoring & Impact)   │  │
│  │  4. PRD Generator Agent (User Stories & Tech Specs)       │  │
│  │  5. Product Roadmap Planner (Phased Delivery & Milestones)│  │
│  └─────────────────────────────┬─────────────────────────────┘  │
│                                │                                │
│                                ▼ LiteLLM                         │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │              GroqCloud LPU Inference Engine               │  │
│  │           Model: openai/gpt-oss-120b                      │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 2. Specialized CrewAI Agents

| Agent # | Agent Name | Role / Specialty | Key Responsibilities |
|---|---|---|---|
| **1** | **Customer Feedback Analyst** | `Senior Customer Feedback Analyst` | Ingests raw customer reviews, tickets, and survey responses; categorizes issues (`Bug`, `UX`, `Performance`, `Data Import`, etc.); identifies root causes; extracts actionable insights. |
| **2** | **Sentiment Analysis Agent** | `Lead Sentiment & Urgency Analysis Specialist` | Quantifies customer sentiment score (`-1.0` to `+1.0`), detects customer dissatisfaction and churn signals, evaluates urgency level (`low`, `medium`, `high`, `critical`). |
| **3** | **Feature Prioritisation Agent** | `Principal Feature Prioritisation & Impact Strategist` | Evaluates feature requests against customer demand, business impact, and engineering feasibility; calculates **RICE scores** (Reach × Impact × Confidence / Effort). |
| **4** | **PRD Generator Agent** | `Lead Technical PRD & Specification Architect` | Translates validated problem themes into complete, production-ready Product Requirement Documents (PRDs) with Agile user stories and acceptance criteria. |
| **5** | **Product Roadmap Planner** | `Senior Product Roadmap & Release Planner` | Sequences features into phased delivery horizons (**Now / Next / Later** or **Q1 / Q2**), maps cross-functional dependencies, and issues release recommendations. |

---

## 3. How to Set Up & Configure

### Step 1: Generate a GroqCloud API Key
1. Go to [GroqCloud Console](https://console.groq.com/).
2. Sign in or create a free account.
3. In the left navigation, navigate to **API Keys**.
4. Click **Create API Key**, name it `pm-copilot`, and copy the key (starts with `gsk_...`).

### Step 2: Configure Environment Variables
Copy `.env.example` to `.env` in the root and in `backend/.env`:

```env
# Primary LLM Configuration
DEFAULT_LLM_PROVIDER=groq
GROQ_API_KEY=gsk_your_groq_api_key_here
GROQ_MODEL=openai/gpt-oss-120b

# Database (MongoDB Atlas)
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/?retryWrites=true&w=majority
DATABASE_NAME=pm_copilot

# Server Configuration
BACKEND_HOST=0.0.0.0
BACKEND_PORT=8000
ENVIRONMENT=development
```

### Step 3: Install Dependencies
Install all required packages from `backend/requirements.txt`:

```powershell
pip install -r backend/requirements.txt
```

Core dependencies installed:
- `crewai>=1.15.0`: Multi-agent orchestration framework
- `litellm>=1.108.0`: Multi-provider LLM gateway powering CrewAI
- `fastapi>=0.115.0`: Asynchronous backend REST API
- `motor>=3.6.0` & `pymongo>=4.10.0`: Async MongoDB Atlas driver

---

## 4. Running and Testing

### Run the FastAPI Backend Server:
```powershell
python -m uvicorn backend.main:app --host 0.0.0.0 --port 8000 --reload
```
- **Swagger Documentation**: [http://localhost:8000/docs](http://localhost:8000/docs)
- **Agent Health Status**: [http://localhost:8000/api/v1/ai/status](http://localhost:8000/api/v1/ai/status)

### Run the Comprehensive Live Test Suite:
Run the end-to-end integration test against GroqCloud and MongoDB Atlas:

```powershell
python backend/test_groq_integration.py
```

This verifies all 9 core capabilities:
1. Feedback analysis via Agent 1
2. Sentiment scoring via Agent 2
3. Feedback categorization
4. RICE feature prioritization via Agent 3
5. PRD generation via Agent 4
6. User story generation
7. Product roadmap generation via Agent 5
8. Multi-agent crew collaboration
9. FastAPI endpoints integration

---

## 5. How to Change or Switch the LLM Model Later

To switch the active model on GroqCloud, simply update `GROQ_MODEL` in your `.env` file without modifying any application code:

```env
# Switch to another verified GroqCloud model
GROQ_MODEL=openai/gpt-oss-120b     # Default (High intelligence 120B reasoning model)
# or:
# GROQ_MODEL=openai/gpt-oss-20b    # Ultra-low latency 20B model
# GROQ_MODEL=qwen/qwen3.8-27b      # High-performance instruction model
```

The centralized LLM factory in [`backend/app/core/llm.py`](file:///backend/app/core/llm.py) automatically reads this variable, applies message sanitization, and injects it into all 5 CrewAI agents.

---

## 6. Rate Limiting & Token Optimization

1. **Exponential Backoff**: Transient errors and HTTP 429 rate limit responses are automatically caught and retried using exponential backoff with jitter (`execute_with_retry` in [`backend/app/core/llm.py`](file:///backend/app/core/llm.py)).
2. **Iteration Caps**: All agents have `max_iter=3` set to prevent runaway token expenditure.
3. **In-Memory Cache**: Repeated requests for the same feedback text are served from an in-memory response cache to minimize unnecessary API calls.
4. **Resilient Local Fallback**: If network fails or the rate limit is exceeded after retries, the system gracefully falls back to the heuristic classification engine so the application remains responsive.

