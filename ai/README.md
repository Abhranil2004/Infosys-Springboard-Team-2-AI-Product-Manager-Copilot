# AI Module (`ai/`) - AI Product Manager Copilot

This folder contains the **isolated AI & Multi-Agent subsystem** for the AI Product Manager Copilot project.

It is completely separated from the **backend web APIs** and **frontend user interface**, making it simple for teammates to configure, test, and maintain AI agents and LLM prompts independently.

---

## Folder Structure

```text
ai/
├── __init__.py      # Package export for agents and crew workflows
├── llm.py           # Centralized GroqCloud & LiteLLM LLM factory and retry handling
├── agents.py        # 5 Specialized CrewAI Product Management Agents
├── crews.py         # Multi-agent collaboration workflows & prompt tasks
├── test_crew.py     # Standalone test runner for direct AI verification
└── README.md        # AI module documentation
```

---

## The 5 Specialized CrewAI Agents

1. **Agent 1: Customer Feedback Analyst** (`ai/agents.py`)
   - Analyzes customer feedback tickets and surveys.
   - Categorizes issues (`Bug`, `UX`, `Performance`, `Data Import`, etc.).
   - Extracts root problems and actionable insights.

2. **Agent 2: Sentiment Analysis Agent** (`ai/agents.py`)
   - Measures emotional sentiment score (`-1.0` to `+1.0`).
   - Detects customer dissatisfaction and churn risks.
   - Assesses SLA urgency (`low`, `medium`, `high`, `critical`).

3. **Agent 3: Feature Prioritisation Agent** (`ai/agents.py`)
   - Analyzes feature requests against customer demand and business impact.
   - Ranks backlog items using the **RICE Framework** (Reach × Impact × Confidence / Effort).

4. **Agent 4: PRD Generator Agent** (`ai/agents.py`)
   - Drafts comprehensive Product Requirement Documents (PRDs).
   - Generates Agile user stories and formal acceptance criteria.

5. **Agent 5: Product Roadmap Planner** (`ai/agents.py`)
   - Structures product initiatives into phased delivery horizons (**Now / Next / Later**).
   - Identifies cross-initiative dependencies and issues release recommendations.

---

## How to Test the AI Module Directly

You can test the AI module independently from anywhere in the terminal:

```powershell
python ai/test_crew.py
```

---

## How to Switch or Change Models

To change the model used across all agents, update `GROQ_MODEL` in your `.env` file:

```env
GROQ_MODEL=openai/gpt-oss-120b    # Default flagship 120B reasoning model
# or:
# GROQ_MODEL=openai/gpt-oss-20b   # Ultra-fast 20B model
```

`ai/llm.py` automatically reads this setting and configures all CrewAI agents.

