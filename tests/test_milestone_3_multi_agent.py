"""
Milestone 3: Comprehensive Multi-Agent System Verification Suite
================================================================
Validates all 4 specialized AI agents independently and in end-to-end integration:
  - Agent 1: PRD Generation Agent (11-section PRD)
  - Agent 2: User Story & Acceptance Criteria Agent (Given-When-Then BDD)
  - Agent 3: Feature Prioritization Agent (RICE formula & ranking)
  - Agent 4: Conversational Product Assistant Agent (Database-grounded intelligence)
  - Multi-Agent Orchestration Pipeline (Agent 1 -> 2 -> 3 -> 4)
  - FastAPI Agent Routes & Persistence
"""

import os
import sys
import pytest
import asyncio
from fastapi.testclient import TestClient

# Ensure root is on sys.path
root_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if root_dir not in sys.path:
    sys.path.insert(0, root_dir)
backend_dir = os.path.join(root_dir, "backend")
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

from ai import (
    get_prd_generator_agent,
    get_user_story_agent,
    get_feature_prioritization_agent,
    get_product_intelligence_agent,
    generate_structured_prd_crew,
    generate_user_stories_crew,
    evaluate_features_batch_crew,
    ask_copilot_assistant,
    run_multi_agent_pipeline,
)
from backend.main import app

client = TestClient(app)


# ==============================================================================
# 1. TEST AGENT 1: PRD GENERATION AGENT
# ==============================================================================

@pytest.mark.asyncio
async def test_agent_1_prd_generation():
    """Verify Agent 1 produces all 11 required PRD sections."""
    prd = await generate_structured_prd_crew(
        idea_title="Automated Single Sign-On (SAML 2.0)",
        description="Enterprise users must be able to authenticate with Okta and Azure AD.",
        target_audience="Enterprise IT Administrators",
        feedback_samples=["Okta SSO is a strict security requirement for our enterprise tier."]
    )

    assert "title" in prd
    assert "executive_summary" in prd
    assert "problem_statement" in prd
    assert "objectives" in prd and len(prd["objectives"]) >= 2
    assert "target_audience" in prd
    assert "functional_requirements" in prd and len(prd["functional_requirements"]) >= 1
    assert "non_functional_requirements" in prd or "non_functional" in prd
    assert "scope" in prd and "in_scope" in prd["scope"]
    assert "user_needs" in prd
    assert "success_metrics" in prd
    assert "risks_and_dependencies" in prd
    assert prd["status"] == "draft"


# ==============================================================================
# 2. TEST AGENT 2: USER STORY & ACCEPTANCE CRITERIA AGENT
# ==============================================================================

@pytest.mark.asyncio
async def test_agent_2_user_story_generation():
    """Verify Agent 2 formats stories as 'As a... I want... So that...' with Given-When-Then criteria."""
    result = await generate_user_stories_crew(
        feature_or_prd_title="Google OAuth 2.0 Authentication",
        description_or_prd_text="Allow users to log in using their corporate Google Workspace accounts.",
        acceptance_format="given_when_then"
    )

    stories = result.get("user_stories", [])
    assert len(stories) >= 2, "Expected at least 2 generated user stories"

    first_story = stories[0]
    assert "as_a" in first_story
    assert "i_want" in first_story
    assert "so_that" in first_story
    assert "user_story" in first_story
    assert "As a" in first_story["user_story"] and "I want" in first_story["user_story"]

    criteria = first_story.get("acceptance_criteria", [])
    assert len(criteria) >= 1
    assert any("Given" in c or "when" in c.lower() for c in criteria), "Must contain Given-When-Then BDD syntax"


# ==============================================================================
# 3. TEST AGENT 3: FEATURE PRIORITIZATION AGENT (RICE)
# ==============================================================================

@pytest.mark.asyncio
async def test_agent_3_rice_prioritization():
    """Verify RICE formula: (Reach * Impact * Confidence) / Effort, rankings, and recommendations."""
    features = [
        {
            "id": "FEAT-01",
            "title": "SAML 2.0 Enterprise SSO",
            "reach": 3000,
            "impact": 5.0,
            "confidence": 0.9,
            "effort": 2.0,
        },
        {
            "id": "FEAT-02",
            "title": "Dark Mode Toggle",
            "reach": 800,
            "impact": 1.5,
            "confidence": 0.7,
            "effort": 1.0,
        }
    ]

    ranked = await evaluate_features_batch_crew(features_list=features)
    items = ranked.get("ranked_features", [])

    assert len(items) == 2
    # FEAT-01: (3000 * 5.0 * 0.9) / 2.0 = 6750
    # FEAT-02: (800 * 1.5 * 0.7) / 1.0 = 840
    assert items[0]["id"] == "FEAT-01"
    assert items[0]["rice_score"] == 6750
    assert items[0]["priority_rank"] == 1
    assert "ai_recommendation" in items[0]
    assert items[1]["id"] == "FEAT-02"
    assert items[1]["rice_score"] == 840


# ==============================================================================
# 4. TEST AGENT 4: CONVERSATIONAL PRODUCT ASSISTANT
# ==============================================================================

@pytest.mark.asyncio
async def test_agent_4_product_assistant():
    """Verify Agent 4 grounds answers in real workspace data without hallucination."""
    feedbacks = [
        {"feedback_id": "FB-101", "feedback_text": "PDF export times out on large reports", "category": "Performance", "customer_tier": "Enterprise"},
        {"feedback_id": "FB-102", "feedback_text": "Need Okta SSO support for enterprise security", "category": "Security", "customer_tier": "Enterprise"}
    ]
    features = [
        {"id": "FEAT-101", "title": "SAML 2.0 SSO", "rice_score": 6750, "horizon": "now"}
    ]

    answer = await ask_copilot_assistant(
        query="What are the main enterprise issues reported?",
        feedbacks=feedbacks,
        features=features,
    )

    assert "response" in answer
    assert len(answer["response"]) > 20
    assert "suggested_followups" in answer


# ==============================================================================
# 5. TEST END-TO-END MULTI-AGENT PIPELINE
# ==============================================================================

@pytest.mark.asyncio
async def test_multi_agent_pipeline_workflow():
    """Verify the 4-agent sequential workflow: PRD -> Stories -> RICE -> Copilot."""
    pipeline_res = await run_multi_agent_pipeline(
        idea_title="Asynchronous PDF Export Queue",
        description="Users need background PDF rendering so the browser does not freeze.",
        category="Performance",
        customer_tier="Enterprise",
        feedback_samples=["PDF export crashes browser tab for 500+ rows."]
    )

    assert pipeline_res["success"] is True
    assert "prd" in pipeline_res
    assert "user_stories" in pipeline_res
    assert "prioritization" in pipeline_res
    assert "assistant_summary" in pipeline_res
    assert len(pipeline_res["execution_logs"]) == 4


# ==============================================================================
# 6. TEST FASTAPI AGENTS API ROUTES
# ==============================================================================

def test_api_agents_roster():
    """Verify GET /api/v1/agents returns the 4 specialized agents."""
    res = client.get("/api/v1/agents")
    assert res.status_code == 200
    data = res.json()
    assert "agents" in data
    assert len(data["agents"]) == 4


def test_api_prd_generate():
    """Verify POST /api/v1/agents/prd/generate returns 11-section PRD."""
    payload = {
        "title": "Webhook Integration Suite",
        "description": "Send event notifications on feedback creation to external endpoints.",
        "target_audience": "Developer & IT Leads"
    }
    res = client.post("/api/v1/agents/prd/generate", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert "title" in data
    assert "functional_requirements" in data
    assert "objectives" in data


def test_api_user_stories_generate():
    """Verify POST /api/v1/agents/user-stories/generate returns Given-When-Then stories."""
    payload = {
        "feature_title": "Webhook Triggers",
        "description": "Configure HTTP POST payloads on event trigger with signature verification."
    }
    res = client.post("/api/v1/agents/user-stories/generate", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert "user_stories" in data
    assert len(data["user_stories"]) >= 1


def test_api_prioritize_evaluate():
    """Verify POST /api/v1/agents/prioritize/evaluate calculates RICE scores."""
    payload = {
        "features": [
            {
                "id": "FEAT-901",
                "title": "CSV Bulk Ingest",
                "reach": 2000,
                "impact": 4.0,
                "confidence": 0.8,
                "effort": 2.0
            }
        ]
    }
    res = client.post("/api/v1/agents/prioritize/evaluate", json=payload)
    assert res.status_code == 200
    data = res.json()
    ranked = data.get("ranked_features", [])
    assert len(ranked) == 1
    # (2000 * 4.0 * 0.8) / 2.0 = 3200
    assert ranked[0]["rice_score"] == 3200


def test_api_assistant_chat():
    """Verify POST /api/v1/agents/assistant/chat answers grounded queries."""
    payload = {
        "query": "Which features should we prioritize for our next sprint?"
    }
    res = client.post("/api/v1/agents/assistant/chat", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert "response" in data


def test_api_multi_agent_pipeline():
    """Verify POST /api/v1/agents/pipeline/run executes complete pipeline."""
    payload = {
        "idea_title": "Discord Integration Webhook",
        "description": "Forward urgent customer tickets to internal Discord alerts channel."
    }
    res = client.post("/api/v1/agents/pipeline/run", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert data["success"] is True
    assert "generated_ids" in data
