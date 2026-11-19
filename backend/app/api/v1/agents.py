"""
Milestone 3: Specialized 4-Agent Product Management API Router
==============================================================
Exposes endpoints for the 4 autonomous CrewAI agents:
  - Agent 1: PRD Generation Agent
  - Agent 2: User Story & Acceptance Criteria Agent
  - Agent 3: Feature Prioritization Agent (RICE Scoring)
  - Agent 4: Conversational Product Assistant Agent
  - Multi-Agent Orchestration Pipeline (Agent 1 -> 2 -> 3 -> 4)
  - Execution History & Logging
  - MongoDB Atlas Persistence for PRDs, User Stories, Features, and Conversations
"""

import os
import time
import logging
from datetime import datetime, timezone
from typing import List, Optional, Dict, Any, Union
from fastapi import APIRouter, HTTPException, Query, Path, status
from pydantic import BaseModel, Field

from app.core.database import get_database, is_connected
from ai import (
    generate_structured_prd_crew,
    generate_user_stories_crew,
    evaluate_features_batch_crew,
    synthesize_feature_with_rice_crew,
    ask_copilot_assistant,
    run_multi_agent_pipeline,
    get_ai_status,
)

logger = logging.getLogger("pm_copilot.api.agents")
router = APIRouter(prefix="/agents", tags=["Milestone 3 - Four Specialized AI Agents"])

# In-memory storage fallbacks if MongoDB is offline
_IN_MEMORY_PRDS: Dict[str, Dict[str, Any]] = {}
_IN_MEMORY_STORIES: Dict[str, Dict[str, Any]] = {}
_IN_MEMORY_FEATURES: Dict[str, Dict[str, Any]] = {}
_IN_MEMORY_EXECUTIONS: List[Dict[str, Any]] = []
_IN_MEMORY_CONVERSATIONS: Dict[str, List[Dict[str, Any]]] = {}


# ==============================================================================
# SCHEMAS
# ==============================================================================

class PRDGenerateRequest(BaseModel):
    title: str = Field(..., description="Product idea or feature title")
    description: str = Field(..., description="Detailed description of feature or customer problem")
    target_audience: Optional[str] = Field(default="Enterprise & Mid-Market SaaS Users")
    feedback_samples: Optional[List[str]] = Field(default=[])
    workspace_id: Optional[str] = Field(default="default_ws")
    provider: Optional[str] = Field(default=None)


class UserStoryGenerateRequest(BaseModel):
    feature_title: str = Field(..., description="Feature name or PRD title")
    description: str = Field(..., description="Feature description or PRD text to convert into stories")
    acceptance_format: Optional[str] = Field(default="given_when_then", description="Format for acceptance criteria")
    workspace_id: Optional[str] = Field(default="default_ws")
    provider: Optional[str] = Field(default=None)


class FeaturePrioritizeRequest(BaseModel):
    features: List[Dict[str, Any]] = Field(..., description="List of feature objects to evaluate and rank")
    weights: Optional[Dict[str, float]] = Field(default=None, description="Scoring weights for Reach, Impact, Confidence, Effort")
    workspace_id: Optional[str] = Field(default="default_ws")
    provider: Optional[str] = Field(default=None)


class CopilotChatRequest(BaseModel):
    query: str = Field(..., description="Product management question")
    workspace_id: Optional[str] = Field(default="default_ws")
    conversation_id: Optional[str] = Field(default="default_conv")
    chat_history: Optional[List[Dict[str, Any]]] = Field(default=[])
    provider: Optional[str] = Field(default=None)


class PipelineRunRequest(BaseModel):
    idea_title: str = Field(..., description="Feature title or concept to run through the 4 agents")
    description: str = Field(..., description="Detailed product problem or idea description")
    category: Optional[str] = Field(default="Feature Request")
    customer_tier: Optional[str] = Field(default="Enterprise")
    feedback_samples: Optional[List[str]] = Field(default=[])
    workspace_id: Optional[str] = Field(default="default_ws")
    provider: Optional[str] = Field(default=None)


async def _log_execution(
    agent_name: str,
    agent_role: str,
    task_type: str,
    input_summary: str,
    output_summary: str,
    execution_time_seconds: float,
    status_val: str = "completed",
    workspace_id: str = "default_ws",
):
    """Persists agent execution record to MongoDB Atlas with in-memory fallback."""
    record = {
        "execution_id": f"EXEC-{int(time.time() * 1000)}",
        "agent_name": agent_name,
        "agent_role": agent_role,
        "task_type": task_type,
        "input_summary": input_summary[:250],
        "output_summary": output_summary[:350],
        "execution_time_seconds": round(execution_time_seconds, 2),
        "status": status_val,
        "workspace_id": workspace_id,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    _IN_MEMORY_EXECUTIONS.insert(0, record)
    if is_connected():
        db = get_database()
        if db is not None:
            try:
                await db["agent_executions"].insert_one(record)
            except Exception as e:
                logger.warning(f"Failed to log execution in MongoDB: {e}")


# ==============================================================================
# AGENTS ROSTER & REAL-TIME HEALTH STATUS
# ==============================================================================

@router.get("/health", summary="Real-time Health Check for all 4 AI Agents")
def get_agents_health():
    """
    Real-time health check for the 4 Milestone 3 agents.
    Validates backend availability, LLM provider connectivity, and DB persistence.
    """
    groq_key = os.getenv("GROQ_API_KEY")
    groq_ok = bool(groq_key and not groq_key.startswith("gsk_your_groq"))
    db_connected = is_connected()

    agent_status_val = "online" if groq_ok else "degraded"

    return {
        "status": "healthy",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "database": {
            "connected": db_connected,
            "mode": "mongodb_atlas" if db_connected else "in_memory"
        },
        "llm_provider": {
            "provider": "groq",
            "model": os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile"),
            "online": groq_ok
        },
        "agents": {
            "agent_1_prd": {
                "id": "agent_1_prd",
                "name": "PRD Generation Agent",
                "display_name": "AGENT 1: PRD STUDIO",
                "status": agent_status_val,
                "role": "Principal Technical PRD Architect",
                "health": "ok" if groq_ok else "llm_key_missing"
            },
            "agent_2_stories": {
                "id": "agent_2_stories",
                "name": "User Story & Acceptance Criteria Agent",
                "display_name": "AGENT 2: BDD STORIES",
                "status": agent_status_val,
                "role": "Senior Agile User Story Specialist",
                "health": "ok" if groq_ok else "llm_key_missing"
            },
            "agent_3_prioritization": {
                "id": "agent_3_prioritization",
                "name": "Feature Prioritization Agent",
                "display_name": "AGENT 3: RICE MATRIX",
                "status": "online",
                "role": "Principal Feature Prioritisation Strategist",
                "health": "ok"
            },
            "agent_4_copilot": {
                "id": "agent_4_copilot",
                "name": "Conversational Product Assistant Agent",
                "display_name": "AGENT 4: PM ASSISTANT",
                "status": agent_status_val,
                "role": "Conversational Product Copilot",
                "health": "ok" if groq_ok else "llm_key_missing"
            }
        }
    }

@router.get("", summary="Get Roster and Status of all 4 AI Agents")
def get_agents_roster():
    """Returns the four core Milestone 3 agents with their capabilities and real-time status."""
    groq_key = os.getenv("GROQ_API_KEY")
    groq_ok = bool(groq_key and not groq_key.startswith("gsk_your_groq"))
    status_val = "online" if groq_ok else "offline"

    return {
        "milestone": "Milestone 3 (Week 5-6): Complete Multi-Agent AI Product Management System",
        "orchestration_engine": "CrewAI + GroqCloud (LLaMA-3.3-70b-Versatile)",
        "agents": [
            {
                "id": "agent_1_prd",
                "name": "PRD Generation Agent",
                "role": "Principal Technical PRD & Specification Architect",
                "purpose": "Author complete 11-section Product Requirement Documents from product ideas and customer feedback.",
                "capabilities": [
                    "Problem statement & business objectives",
                    "Target audience & user needs",
                    "Functional & non-functional requirements",
                    "Scope boundaries & success metrics",
                    "Risks, assumptions, and technical dependencies",
                    "Edit, regenerate, save, and export in Markdown / JSON"
                ],
                "status": status_val
            },
            {
                "id": "agent_2_stories",
                "name": "User Story & Acceptance Criteria Agent",
                "role": "Senior Agile User Story & QA Acceptance Specialist",
                "purpose": "Convert product ideas, feature requests, and PRDs into actionable Agile user stories with Given-When-Then BDD acceptance criteria.",
                "capabilities": [
                    "Standard 'As a [user], I want [functionality], so that [benefit]' format",
                    "Given-When-Then acceptance criteria",
                    "Functional requirements identification",
                    "Edge cases & validation rules",
                    "Test scenarios (Positive, Negative, Boundary)",
                    "Edit, save, regenerate, and export"
                ],
                "status": status_val
            },
            {
                "id": "agent_3_prioritization",
                "name": "Feature Prioritization Agent",
                "role": "Principal Feature Prioritisation & Impact Strategist",
                "purpose": "Analyze feature requests and calculate evidence-based RICE priority scores with explainability.",
                "capabilities": [
                    "Mathematical RICE formula: (Reach × Impact × Confidence) / Effort",
                    "Dynamic feature ranking and prioritization matrix",
                    "AI recommendations (P0 Immediate Sprint, P1 Upcoming Quarter, P2 Backlog)",
                    "Evidence-backed justifications for Reach, Impact, Confidence, Effort",
                    "Manual parameter adjustments and live dynamic recalculations"
                ],
                "status": "online"
            },
            {
                "id": "agent_4_copilot",
                "name": "Conversational Product Assistant Agent",
                "role": "Conversational Product Intelligence & Advisory Copilot",
                "purpose": "Interactive PM advisory assistant grounded strictly in workspace customer feedback, features, PRDs, and user stories.",
                "capabilities": [
                    "Workspace database context retrieval",
                    "Customer trend and pain point identification",
                    "PRD and story retrieval and summarization",
                    "Feature priority explanations",
                    "Multi-turn conversation history",
                    "Factual evidence citations without hallucination"
                ],
                "status": status_val
            }
        ]
    }


@router.get("/executions", summary="Get Agent Execution History and Audit Logs")
async def get_agent_executions(
    workspace_id: str = Query(default="default_ws"),
    limit: int = Query(default=30)
):
    """Retrieves recent agent execution logs from MongoDB Atlas."""
    if is_connected():
        db = get_database()
        if db is not None:
            try:
                cursor = db["agent_executions"].find(
                    {"workspace_id": workspace_id}, {"_id": 0}
                ).sort("created_at", -1).limit(limit)
                docs = await cursor.to_list(length=limit)
                if docs:
                    return docs
            except Exception as e:
                logger.warning(f"Error fetching executions from DB: {e}")

    return _IN_MEMORY_EXECUTIONS[:limit]


# ==============================================================================
# AGENT 1: PRD GENERATOR AGENT
# ==============================================================================

@router.post("/prd/generate", summary="Agent 1: Generate Complete 11-Section PRD")
async def generate_prd(request: PRDGenerateRequest):
    """
    Agent 1 (PRD Generation Agent) produces a complete, structured PRD:
    Title, Executive Summary, Problem Statement, Objectives, Target Audience,
    Functional Requirements, Non-Functional Requirements, Scope, User Needs,
    Success Metrics, and Risks & Dependencies.
    """
    t0 = time.time()
    try:
        prd_data = await generate_structured_prd_crew(
            idea_title=request.title,
            description=request.description,
            target_audience=request.target_audience,
            feedback_samples=request.feedback_samples or [],
            provider=request.provider,
        )
        duration = time.time() - t0

        prd_id = f"PRD-{int(time.time() % 100000):04d}"
        prd_data["id"] = prd_id
        prd_data["workspace_id"] = request.workspace_id
        prd_data["created_at"] = datetime.now(timezone.utc).isoformat()
        prd_data["updated_at"] = prd_data["created_at"]

        # Log agent execution
        await _log_execution(
            agent_name="Agent 1: PRD Generation Agent",
            agent_role="Principal Technical PRD & Specification Architect",
            task_type="prd_generation",
            input_summary=f"Title: {request.title} | {request.description[:120]}",
            output_summary=f"Generated 11-section PRD '{prd_data.get('title')}'",
            execution_time_seconds=duration,
            workspace_id=request.workspace_id,
        )

        return prd_data
    except Exception as exc:
        logger.error(f"PRD generation failed: {exc}")
        raise HTTPException(status_code=500, detail=f"Agent 1 PRD generation failed: {exc}")


@router.get("/prd", summary="List All Generated PRDs from Database")
async def list_prds(workspace_id: str = Query(default="default_ws")):
    """Retrieves all stored PRDs from MongoDB Atlas."""
    if is_connected():
        db = get_database()
        if db is not None:
            try:
                cursor = db["generated_prds"].find(
                    {"workspace_id": workspace_id}, {"_id": 0}
                ).sort("created_at", -1)
                docs = await cursor.to_list(length=100)
                if docs:
                    return docs
            except Exception as e:
                logger.warning(f"Error listing PRDs from DB: {e}")

    ws_prds = [p for p in _IN_MEMORY_PRDS.values() if p.get("workspace_id") == workspace_id]
    return ws_prds


@router.post("/prd/save", summary="Save or Update PRD in Database")
async def save_prd(prd_payload: Dict[str, Any], workspace_id: str = Query(default="default_ws")):
    """Saves or updates a PRD document in MongoDB Atlas."""
    pid = prd_payload.get("id") or f"PRD-{int(time.time() % 100000):04d}"
    prd_payload["id"] = pid
    prd_payload["workspace_id"] = workspace_id
    prd_payload["updated_at"] = datetime.now(timezone.utc).isoformat()
    if not prd_payload.get("created_at"):
        prd_payload["created_at"] = prd_payload["updated_at"]

    _IN_MEMORY_PRDS[pid] = prd_payload

    if is_connected():
        db = get_database()
        if db is not None:
            try:
                await db["generated_prds"].update_one(
                    {"id": pid, "workspace_id": workspace_id},
                    {"$set": prd_payload},
                    upsert=True
                )
            except Exception as e:
                logger.warning(f"Failed to save PRD in MongoDB: {e}")

    return {"success": True, "prd": prd_payload}


@router.delete("/prd/{prd_id}", summary="Delete PRD from Database")
async def delete_prd(prd_id: str, workspace_id: str = Query(default="default_ws")):
    """Deletes a PRD from MongoDB Atlas."""
    _IN_MEMORY_PRDS.pop(prd_id, None)
    if is_connected():
        db = get_database()
        if db is not None:
            try:
                await db["generated_prds"].delete_one({"id": prd_id, "workspace_id": workspace_id})
            except Exception as e:
                logger.warning(f"Failed to delete PRD in MongoDB: {e}")
    return {"success": True, "deleted_id": prd_id}


# ==============================================================================
# AGENT 2: USER STORY & ACCEPTANCE CRITERIA AGENT
# ==============================================================================

@router.post("/user-stories/generate", summary="Agent 2: Generate User Stories & Acceptance Criteria")
async def generate_user_stories(request: UserStoryGenerateRequest):
    """
    Agent 2 (User Story & Acceptance Criteria Agent) converts feature requirements or PRDs
    into structured user stories with Given-When-Then acceptance criteria, edge cases,
    validation rules, and test scenarios.
    """
    t0 = time.time()
    try:
        story_data = await generate_user_stories_crew(
            feature_or_prd_title=request.feature_title,
            description_or_prd_text=request.description,
            acceptance_format=request.acceptance_format or "given_when_then",
            provider=request.provider,
        )
        duration = time.time() - t0

        story_id = f"US-COLL-{int(time.time() % 100000):04d}"
        story_data["id"] = story_id
        story_data["workspace_id"] = request.workspace_id
        story_data["created_at"] = datetime.now(timezone.utc).isoformat()

        # Log agent execution
        await _log_execution(
            agent_name="Agent 2: User Story & Acceptance Criteria Agent",
            agent_role="Senior Agile User Story & QA Acceptance Specialist",
            task_type="user_stories_generation",
            input_summary=f"Feature: {request.feature_title}",
            output_summary=f"Generated {len(story_data.get('user_stories', []))} Agile user stories with Given-When-Then criteria",
            execution_time_seconds=duration,
            workspace_id=request.workspace_id,
        )

        return story_data
    except Exception as exc:
        logger.error(f"User story generation failed: {exc}")
        raise HTTPException(status_code=500, detail=f"Agent 2 User Story generation failed: {exc}")


@router.get("/user-stories", summary="List Stored User Stories Collections")
async def list_user_stories(workspace_id: str = Query(default="default_ws")):
    """Retrieves all stored user stories from MongoDB Atlas."""
    if is_connected():
        db = get_database()
        if db is not None:
            try:
                cursor = db["user_stories"].find(
                    {"workspace_id": workspace_id}, {"_id": 0}
                ).sort("created_at", -1)
                docs = await cursor.to_list(length=100)
                if docs:
                    return docs
            except Exception as e:
                logger.warning(f"Error listing user stories from DB: {e}")

    ws_stories = [s for s in _IN_MEMORY_STORIES.values() if s.get("workspace_id") == workspace_id]
    return ws_stories


@router.post("/user-stories/save", summary="Save or Update User Stories in Database")
async def save_user_stories(payload: Dict[str, Any], workspace_id: str = Query(default="default_ws")):
    """Saves user stories to MongoDB Atlas."""
    sid = payload.get("id") or f"US-COLL-{int(time.time() % 100000):04d}"
    payload["id"] = sid
    payload["workspace_id"] = workspace_id
    payload["updated_at"] = datetime.now(timezone.utc).isoformat()
    if not payload.get("created_at"):
        payload["created_at"] = payload["updated_at"]

    _IN_MEMORY_STORIES[sid] = payload

    if is_connected():
        db = get_database()
        if db is not None:
            try:
                await db["user_stories"].update_one(
                    {"id": sid, "workspace_id": workspace_id},
                    {"$set": payload},
                    upsert=True
                )
            except Exception as e:
                logger.warning(f"Failed to save user stories in MongoDB: {e}")

    return {"success": True, "stories": payload}


# ==============================================================================
# AGENT 3: FEATURE PRIORITIZATION AGENT (RICE SCORING)
# ==============================================================================

@router.post("/prioritize/evaluate", summary="Agent 3: Prioritize Features using RICE Framework")
async def prioritize_features(request: FeaturePrioritizeRequest):
    """
    Agent 3 (Feature Prioritization Agent) evaluates feature initiatives, calculates
    mathematical RICE scores: (Reach × Impact × Confidence) / Effort, ranks initiatives,
    and returns AI recommendations with evidence explainability.
    """
    t0 = time.time()
    try:
        ranked_res = await evaluate_features_batch_crew(
            features_list=request.features,
            weights=request.weights,
            provider=request.provider,
        )
        duration = time.time() - t0

        # Log agent execution
        await _log_execution(
            agent_name="Agent 3: Feature Prioritization Agent",
            agent_role="Principal Feature Prioritisation & Impact Strategist",
            task_type="rice_prioritization",
            input_summary=f"Evaluated {len(request.features)} features with RICE formula",
            output_summary=f"Ranked {len(ranked_res.get('ranked_features', []))} features. Top: {ranked_res.get('ranked_features', [{}])[0].get('title', 'N/A')}",
            execution_time_seconds=duration,
            workspace_id=request.workspace_id,
        )

        return ranked_res
    except Exception as exc:
        logger.error(f"Feature prioritization failed: {exc}")
        raise HTTPException(status_code=500, detail=f"Agent 3 Prioritization failed: {exc}")


@router.get("/features", summary="List All Backlog Features from Database")
async def list_features(workspace_id: str = Query(default="default_ws")):
    """Retrieves all backlog features with RICE scores from MongoDB Atlas."""
    if is_connected():
        db = get_database()
        if db is not None:
            try:
                cursor = db["feature_priorities"].find(
                    {"workspace_id": workspace_id}, {"_id": 0}
                ).sort("rice_score", -1)
                docs = await cursor.to_list(length=100)
                if docs:
                    return docs
            except Exception as e:
                logger.warning(f"Error listing features from DB: {e}")

    ws_feats = [f for f in _IN_MEMORY_FEATURES.values() if f.get("workspace_id") == workspace_id]
    return sorted(ws_feats, key=lambda x: x.get("rice_score", 0), reverse=True)


@router.post("/features/save", summary="Save or Update Prioritized Feature in Database")
async def save_feature(feature_payload: Dict[str, Any], workspace_id: str = Query(default="default_ws")):
    """Saves or updates a prioritized feature in MongoDB Atlas."""
    fid = feature_payload.get("id") or f"FEAT-{int(time.time() % 100000):04d}"
    feature_payload["id"] = fid
    feature_payload["workspace_id"] = workspace_id
    feature_payload["updated_at"] = datetime.now(timezone.utc).isoformat()
    if not feature_payload.get("created_at"):
        feature_payload["created_at"] = feature_payload["updated_at"]

    # Calculate exact RICE score: (Reach * Impact * Confidence) / Effort
    r = float(feature_payload.get("reach", 1500))
    i = float(feature_payload.get("impact", 3.0))
    c = float(feature_payload.get("confidence", 0.8))
    e = max(float(feature_payload.get("effort", 3.0)), 0.5)
    feature_payload["rice_score"] = round((r * i * c) / e)

    _IN_MEMORY_FEATURES[fid] = feature_payload

    if is_connected():
        db = get_database()
        if db is not None:
            try:
                await db["feature_priorities"].update_one(
                    {"id": fid, "workspace_id": workspace_id},
                    {"$set": feature_payload},
                    upsert=True
                )
            except Exception as e:
                logger.warning(f"Failed to save feature in MongoDB: {e}")

    return {"success": True, "feature": feature_payload}


@router.delete("/features/{feature_id}", summary="Delete Feature from Database")
async def delete_feature(feature_id: str, workspace_id: str = Query(default="default_ws")):
    """Deletes a feature from MongoDB Atlas."""
    _IN_MEMORY_FEATURES.pop(feature_id, None)
    if is_connected():
        db = get_database()
        if db is not None:
            try:
                await db["feature_priorities"].delete_one({"id": feature_id, "workspace_id": workspace_id})
            except Exception as e:
                logger.warning(f"Failed to delete feature in MongoDB: {e}")
    return {"success": True, "deleted_id": feature_id}


# ==============================================================================
# AGENT 4: CONVERSATIONAL PRODUCT ASSISTANT AGENT
# ==============================================================================

@router.post("/assistant/chat", summary="Agent 4: Conversational Product Intelligence Assistant")
async def assistant_chat(request: CopilotChatRequest):
    """
    Agent 4 (Conversational Product Assistant Agent) queries the live workspace
    database (feedbacks, features, PRDs, user stories) and answers product questions
    grounded in real evidence without hallucination.
    """
    t0 = time.time()
    ws = request.workspace_id or "default_ws"
    feedbacks = []
    features = []
    prds = []

    # Retrieve real workspace context from MongoDB Atlas
    if is_connected():
        db = get_database()
        if db is not None:
            try:
                cursor_fb = db["feedbacks"].find({"workspace_id": ws}, {"_id": 0}).sort("created_at", -1).limit(40)
                feedbacks = await cursor_fb.to_list(length=40)
                cursor_ft = db["feature_priorities"].find({"workspace_id": ws}, {"_id": 0}).sort("rice_score", -1).limit(20)
                features = await cursor_ft.to_list(length=20)
                cursor_prd = db["generated_prds"].find({"workspace_id": ws}, {"_id": 0}).sort("created_at", -1).limit(10)
                prds = await cursor_prd.to_list(length=10)
            except Exception as e:
                logger.warning(f"Error querying DB for assistant context: {e}")

    # Fallback to in-memory if DB empty
    if not features:
        features = list(_IN_MEMORY_FEATURES.values())[:15]
    if not prds:
        prds = list(_IN_MEMORY_PRDS.values())[:10]

    try:
        answer = await ask_copilot_assistant(
            query=request.query,
            feedbacks=feedbacks,
            features=features,
            prds=prds,
            chat_history=request.chat_history or [],
            provider=request.provider,
        )
        duration = time.time() - t0

        # Save conversation to MongoDB Atlas
        conv_id = request.conversation_id or "default_conv"
        conv_entry = {
            "conversation_id": conv_id,
            "workspace_id": ws,
            "query": request.query,
            "response": answer.get("response", ""),
            "citations": answer.get("citations", []),
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }
        if conv_id not in _IN_MEMORY_CONVERSATIONS:
            _IN_MEMORY_CONVERSATIONS[conv_id] = []
        _IN_MEMORY_CONVERSATIONS[conv_id].append(conv_entry)

        if is_connected():
            db = get_database()
            if db is not None:
                try:
                    await db["agent_conversations"].insert_one(conv_entry)
                except Exception as e:
                    logger.warning(f"Failed to save conversation in MongoDB: {e}")

        # Log agent execution
        await _log_execution(
            agent_name="Agent 4: Conversational Product Assistant Agent",
            agent_role="Conversational Product Intelligence & Advisory Copilot",
            task_type="copilot_chat",
            input_summary=f"Question: {request.query[:120]}",
            output_summary=f"Answered with {len(answer.get('citations', []))} citations grounded in workspace data",
            execution_time_seconds=duration,
            workspace_id=ws,
        )

        return answer
    except Exception as exc:
        logger.error(f"Product Assistant error: {exc}")
        raise HTTPException(status_code=500, detail=f"Agent 4 Assistant failed: {exc}")


@router.get("/assistant/history", summary="Get Chat Conversation History")
async def get_assistant_history(
    workspace_id: str = Query(default="default_ws"),
    conversation_id: str = Query(default="default_conv")
):
    """Retrieves conversation history from MongoDB Atlas."""
    if is_connected():
        db = get_database()
        if db is not None:
            try:
                cursor = db["agent_conversations"].find(
                    {"workspace_id": workspace_id, "conversation_id": conversation_id},
                    {"_id": 0}
                ).sort("timestamp", 1)
                docs = await cursor.to_list(length=50)
                if docs:
                    return docs
            except Exception as e:
                logger.warning(f"Error fetching conversation history: {e}")

    return _IN_MEMORY_CONVERSATIONS.get(conversation_id, [])


# ==============================================================================
# MULTI-AGENT ORCHESTRATION PIPELINE (AGENTS 1 -> 2 -> 3 -> 4)
# ==============================================================================

@router.post("/pipeline/run", summary="Run End-to-End Multi-Agent Pipeline (Agents 1, 2, 3, 4)")
async def execute_multi_agent_pipeline(request: PipelineRunRequest):
    """
    Executes the collaborative 4-agent workflow:
      Feature Request / Idea
            ↓
      Agent 1: PRD Generation Agent (11-section PRD)
            ↓
      Agent 2: User Story & Acceptance Criteria Agent (Given-When-Then BDD stories)
            ↓
      Agent 3: Feature Prioritization Agent (RICE Score & ranking)
            ↓
      Agent 4: Product Assistant (Executive summary & strategic rationale)
    Persists all generated outputs into MongoDB Atlas and logs execution audits.
    """
    t0 = time.time()
    try:
        pipeline_res = await run_multi_agent_pipeline(
            idea_title=request.idea_title,
            description=request.description,
            category=request.category or "Feature Request",
            customer_tier=request.customer_tier or "Enterprise",
            feedback_samples=request.feedback_samples or [],
            provider=request.provider,
        )
        duration = time.time() - t0

        ws = request.workspace_id or "default_ws"

        # Persist PRD to MongoDB
        prd_data = pipeline_res.get("prd", {})
        pid = f"PRD-{int(time.time() % 100000):04d}"
        prd_data["id"] = pid
        prd_data["workspace_id"] = ws
        prd_data["created_at"] = datetime.now(timezone.utc).isoformat()
        _IN_MEMORY_PRDS[pid] = prd_data

        # Persist User Stories to MongoDB
        stories_data = pipeline_res.get("user_stories", [])
        sid = f"US-COLL-{int(time.time() % 100000):04d}"
        stories_doc = {
            "id": sid,
            "feature_title": request.idea_title,
            "prd_id": pid,
            "user_stories": stories_data,
            "workspace_id": ws,
            "created_at": prd_data["created_at"]
        }
        _IN_MEMORY_STORIES[sid] = stories_doc

        # Persist Feature with RICE score to MongoDB
        feat_data = pipeline_res.get("prioritization", {})
        fid = f"FEAT-{int(time.time() % 100000):04d}"
        feat_doc = {
            "id": fid,
            "title": request.idea_title,
            "description": request.description,
            "category": request.category or "Feature Request",
            "reach": feat_data.get("reach", 2500),
            "reach_reasoning": feat_data.get("reach_reasoning", ""),
            "impact": feat_data.get("impact", 4.0),
            "impact_reasoning": feat_data.get("impact_reasoning", ""),
            "confidence": feat_data.get("confidence", 0.85),
            "confidence_reasoning": feat_data.get("confidence_reasoning", ""),
            "effort": feat_data.get("effort", 3),
            "effort_reasoning": feat_data.get("effort_reasoning", ""),
            "rice_score": feat_data.get("rice_score", 3542),
            "status": "backlog",
            "horizon": "next",
            "target_quarter": "Q2 2026",
            "assigned_pm": "Product Team Lead",
            "ai_recommendation": "P0 - Recommended for Upcoming Release",
            "source_prd_id": pid,
            "workspace_id": ws,
            "created_at": prd_data["created_at"]
        }
        _IN_MEMORY_FEATURES[fid] = feat_doc

        # Save all 3 entities to MongoDB Atlas
        if is_connected():
            db = get_database()
            if db is not None:
                try:
                    await db["generated_prds"].update_one({"id": pid, "workspace_id": ws}, {"$set": prd_data}, upsert=True)
                    await db["user_stories"].update_one({"id": sid, "workspace_id": ws}, {"$set": stories_doc}, upsert=True)
                    await db["feature_priorities"].update_one({"id": fid, "workspace_id": ws}, {"$set": feat_doc}, upsert=True)
                except Exception as e:
                    logger.warning(f"Failed to batch persist pipeline outputs to MongoDB: {e}")

        # Log total pipeline execution
        await _log_execution(
            agent_name="Multi-Agent Orchestrator",
            agent_role="Autonomous Product Management Pipeline (Agents 1-4)",
            task_type="full_pipeline",
            input_summary=f"Idea: '{request.idea_title}' ({request.category})",
            output_summary=f"Produced PRD {pid}, {len(stories_data)} User Stories, Feature {fid} (RICE {feat_doc['rice_score']})",
            execution_time_seconds=duration,
            workspace_id=ws,
        )

        pipeline_res["generated_ids"] = {
            "prd_id": pid,
            "user_stories_id": sid,
            "feature_id": fid,
        }

        return pipeline_res

    except Exception as exc:
        logger.error(f"Multi-Agent Pipeline execution failed: {exc}")
        raise HTTPException(status_code=500, detail=f"Multi-Agent Pipeline failed: {exc}")
