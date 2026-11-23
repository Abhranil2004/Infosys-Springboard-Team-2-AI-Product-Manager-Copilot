from typing import List, Optional, Dict, Any
from fastapi import APIRouter, HTTPException, Query, status
from pydantic import BaseModel

from app.schemas.feedback import (
    SingleClassifyRequest,
    BatchClassifyRequest,
    FeedbackClassificationResult,
    FeedbackItem,
)
from app.schemas.theme import (
    ThemeExtractRequest,
    ThemeExtractResponse,
    ThemeRecord,
)
from app.services.classifier import classify_feedback, classify_feedback_batch
from app.services.theme_extractor import (
    extract_themes_from_feedbacks,
    get_stored_themes,
    get_theme_by_id,
    get_feedbacks_for_theme,
    load_sample_feedbacks,
)
from app.core.llm import get_llm_status
from app.services.crew_manager import (
    get_crewai_status,
    generate_prd_with_crew,
    prioritize_features_with_crew,
    synthesize_feature_with_rice_crew,
    generate_roadmap_with_crew,
    generate_milestone_recommendations_crew,
    generate_executive_strategy_report_crew,
    chat_with_copilot,
)

router = APIRouter(prefix="/ai", tags=["AI Feedback Analysis (GroqCloud + CrewAI Multi-Agent Copilot)"])


@router.get("/status")
def check_status():
    """Checks CrewAI agent system and GroqCloud provider configuration status."""
    status_data = get_crewai_status()
    # Backward compatibility with existing frontend header/status pills
    status_data["providers"]["smart_nlp_engine"] = {
        "configured": True,
        "model": "crewai_heuristics_hybrid_v1",
        "status": "ready"
    }
    return status_data


class PRDGenerateRequest(BaseModel):
    theme_title: str
    description: str
    feedback_samples: Optional[List[str]] = []
    provider: Optional[str] = None


class FeatureSynthesizeRequest(BaseModel):
    theme_id: Optional[str] = None
    theme_title: str
    description: Optional[str] = ""
    category: Optional[str] = "Feature Request"
    feedback_samples: Optional[List[Any]] = []
    customer_tier: Optional[str] = "Enterprise"
    provider: Optional[str] = None


class PrioritizeFeaturesRequest(BaseModel):
    features: List[str]
    provider: Optional[str] = None


class RoadmapGenerateRequest(BaseModel):
    initiatives: List[str]
    timeframe: Optional[str] = "Q1-Q2"
    provider: Optional[str] = None


@router.post(
    "/prd/generate",
    summary="Generate comprehensive PRD using CrewAI Multi-Agent Collaboration",
)
async def generate_prd(request: PRDGenerateRequest):
    """
    Orchestrates a collaborative crew of Feature Prioritisation + PRD Generator agents
    via GroqCloud to draft a production-ready Product Requirement Document.
    """
    try:
        return await generate_prd_with_crew(
            theme_title=request.theme_title,
            description=request.description,
            feedback_samples=request.feedback_samples or [],
            provider=request.provider,
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"PRD generation failed: {e}",
        )


@router.post(
    "/features/prioritize",
    summary="Prioritize features using CrewAI Feature Prioritisation Agent (RICE Scoring)",
)
async def prioritize_features(request: PrioritizeFeaturesRequest):
    """
    Agent 3 (Feature Prioritisation Agent) calculates RICE scores and ranks product initiatives.
    """
    try:
        return await prioritize_features_with_crew(
            features_or_feedback=request.features,
            provider=request.provider,
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Feature prioritization failed: {e}",
        )


@router.post(
    "/features/synthesize",
    summary="Synthesize Backlog Feature with evidence-grounded RICE parameters using CrewAI Agent 3",
)
async def synthesize_feature(request: FeatureSynthesizeRequest):
    """
    CrewAI Agent 3 (Principal Feature Prioritisation & Impact Strategist)
    Synthesizes customer feedback signals and themes into a full feature specification
    with Reach, Impact, Confidence, Effort, full reasoning, and supporting feedback citations.
    """
    try:
        # If theme_id provided and samples empty, retrieve from theme feedbacks
        samples = request.feedback_samples or []
        if not samples and request.theme_id:
            from app.services.theme_extractor import get_feedbacks_for_theme
            theme_fbs = get_feedbacks_for_theme(request.theme_id)
            if theme_fbs:
                samples = [{"text": f.feedback_text, "customer_name": "Customer", "customer_tier": f.customer_tier, "rating": f.rating} for f in theme_fbs]

        return await synthesize_feature_with_rice_crew(
            theme_title=request.theme_title,
            description=request.description or "",
            category=request.category or "Feature Request",
            feedback_samples=samples,
            customer_tier=request.customer_tier or "Enterprise",
            provider=request.provider,
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Feature synthesis failed: {e}",
        )


@router.post(
    "/roadmap/generate",
    summary="Generate strategic product roadmap using CrewAI Product Roadmap Planner",
)
async def generate_roadmap(request: RoadmapGenerateRequest):
    """
    Collaborative crew of Product Roadmap Planner + Feature Prioritisation Agent
    organizes initiatives into phased timelines (Now/Next/Later) with dependencies.
    """
    try:
        return await generate_roadmap_with_crew(
            initiatives=request.initiatives,
            timeframe=request.timeframe or "Quarterly",
            provider=request.provider,
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Roadmap generation failed: {e}",
        )


@router.post(
    "/feedback/classify",
    response_model=FeedbackClassificationResult,
    summary="Classify a single feedback ticket using CrewAI Agents"
)
async def classify_single(request: SingleClassifyRequest):
    """Analyzes sentiment, assigns a category, and checks urgency using Customer Feedback Analyst + Sentiment Agent."""
    try:
        return await classify_feedback(
            text=request.text,
            feedback_id=request.feedback_id,
            customer_tier=request.customer_tier,
            provider=request.provider
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Classification failed: {e}"
        )


@router.post(
    "/feedback/classify-batch",
    response_model=List[FeedbackClassificationResult],
    summary="Batch classify multiple feedbacks using CrewAI Agents"
)
async def classify_batch(request: BatchClassifyRequest):
    """Processes a list of feedbacks concurrently with bounded concurrency."""
    try:
        return await classify_feedback_batch(
            feedbacks=request.feedbacks,
            provider=request.provider
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Batch classification failed: {e}"
        )


@router.post(
    "/themes/extract",
    response_model=ThemeExtractResponse,
    summary="Extract themes from a collection of feedback"
)
async def extract_themes(request: ThemeExtractRequest):
    """Groups feedbacks by semantic similarity and synthesizes themes using Feature Prioritisation Agent."""
    try:
        feedbacks = request.feedbacks
        if not feedbacks:
            return ThemeExtractResponse(
                themes=[],
                total_themes=0,
                total_feedbacks_analyzed=0,
                workspace_id=request.workspace_id,
                execution_time_seconds=0.0
            )

        return await extract_themes_from_feedbacks(
            feedbacks=feedbacks,
            workspace_id=request.workspace_id,
            provider=request.provider,
            min_cluster_size=request.min_cluster_size
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Theme extraction failed: {e}"
        )


@router.get(
    "/themes",
    response_model=List[ThemeRecord],
    summary="List extracted themes"
)
def list_themes(workspace_id: str = Query(default="default_ws")):
    """Returns stored theme records for the given workspace."""
    return get_stored_themes(workspace_id=workspace_id)


@router.get(
    "/themes/{theme_id}",
    response_model=ThemeRecord,
    summary="Get single theme by ID"
)
def get_single_theme(theme_id: str, workspace_id: str = Query(default="default_ws")):
    """Finds a theme record by ID."""
    theme = get_theme_by_id(theme_id=theme_id, workspace_id=workspace_id)
    if not theme:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Theme '{theme_id}' not found"
        )
    return theme


@router.get(
    "/themes/{theme_id}/feedbacks",
    response_model=List[FeedbackItem],
    summary="Get feedback tickets belonging to a theme"
)
def list_theme_feedbacks(theme_id: str, workspace_id: str = Query(default="default_ws")):
    """Returns all individual tickets associated with this theme."""
    return get_feedbacks_for_theme(theme_id=theme_id, workspace_id=workspace_id)


class ChatMessagePayload(BaseModel):
    query: str
    workspace_id: Optional[str] = "default_ws"
    chat_history: Optional[List[Dict[str, Any]]] = []
    provider: Optional[str] = None


@router.post(
    "/chat",
    summary="Conversational Product Intelligence Assistant grounded in workspace feedback"
)
async def copilot_chat(request: ChatMessagePayload):
    """
    Answers product management questions using CrewAI Product Intelligence Agent,
    grounded directly in the current workspace's customer feedback records.
    """
    from app.core.database import get_database, is_connected
    from app.api.v1.ingestion import _WORKSPACE_FEEDBACKS

    feedbacks = []
    ws = request.workspace_id or "default_ws"
    if is_connected():
        db = get_database()
        if db is not None:
            cursor = db["feedbacks"].find({"workspace_id": ws}, {"_id": 0}).sort("created_at", -1).limit(50)
            feedbacks = await cursor.to_list(length=50)

    if not feedbacks:
        feedbacks = _WORKSPACE_FEEDBACKS.get(ws, [])

    return await chat_with_copilot(
        query=request.query,
        feedbacks=feedbacks,
        chat_history=request.chat_history or [],
        provider=request.provider,
    )


@router.post(
    "/themes/sample-run",
    response_model=ThemeExtractResponse,
    summary="Run theme extraction on real workspace feedback or fallback sample"
)
async def run_sample_extraction(workspace_id: str = "default_ws", provider: Optional[str] = None):
    """Clusters real feedback stored in MongoDB Atlas for this workspace. Falls back to sample CSV only if DB is empty."""
    from app.core.database import get_database, is_connected
    real_feedbacks = []
    if is_connected():
        db = get_database()
        if db is not None:
            cursor = db["feedbacks"].find({"workspace_id": workspace_id}).sort("timestamp", -1).limit(200)
            docs = await cursor.to_list(length=200)
            for d in docs:
                text = d.get("feedback_text") or d.get("cleaned_text") or ""
                if text.strip():
                    real_feedbacks.append(FeedbackItem(
                        feedback_id=d.get("feedback_id") or str(d.get("_id")),
                        workspace_id=d.get("workspace_id", workspace_id),
                        customer_name=d.get("customer_name", "User"),
                        customer_tier=d.get("customer_tier", "Pro"),
                        source=d.get("source", "User Feedback"),
                        rating=int(d.get("rating", 3)) if d.get("rating") else 3,
                        category=d.get("category", "General Feedback"),
                        sentiment=d.get("sentiment", "neutral"),
                        feedback_text=text,
                        cleaned_text=d.get("cleaned_text") or text,
                        timestamp=d.get("timestamp") or d.get("created_at") or "",
                        metadata=d.get("metadata", {})
                    ))

    if not real_feedbacks:
        return ThemeExtractResponse(
            themes=[],
            total_themes=0,
            total_feedbacks_analyzed=0,
            workspace_id=workspace_id,
            execution_time_seconds=0.0
        )
    return await extract_themes_from_feedbacks(
        feedbacks=real_feedbacks,
        workspace_id=workspace_id,
        provider=provider
    )


# ==============================================================================
# MILESTONE 4: ROADMAP PLANNING & MILESTONE RECOMMENDATION FEATURES
# ==============================================================================

_WORKSPACE_MILESTONES: Dict[str, List[Dict[str, Any]]] = {}
_WORKSPACE_STRATEGY_REPORTS: Dict[str, List[Dict[str, Any]]] = {}


class MilestoneGenerateRequest(BaseModel):
    workspace_id: Optional[str] = "default_ws"
    timeframe: Optional[str] = "Next 12 Months (4 Quarters)"
    features: Optional[List[Dict[str, Any]]] = None
    provider: Optional[str] = None


class MilestoneSaveRequest(BaseModel):
    workspace_id: Optional[str] = "default_ws"
    milestones: List[Dict[str, Any]]


class StrategyGenerateRequest(BaseModel):
    workspace_id: Optional[str] = "default_ws"
    timeframe: Optional[str] = "Next 12 Months (M1-M4)"
    strategic_focus: Optional[str] = "Enterprise Growth & Platform Reliability"
    provider: Optional[str] = None


class StrategySaveRequest(BaseModel):
    workspace_id: Optional[str] = "default_ws"
    report: Dict[str, Any]


@router.post(
    "/roadmap/milestones",
    summary="Milestone 4: Generate Strategic Milestone Recommendations using CrewAI Roadmap Planner"
)
async def generate_milestone_recommendations(request: MilestoneGenerateRequest):
    """
    CrewAI Milestone Recommendation Engine:
    Sequences backlog features, RICE priorities, and dependencies into quarterly
    executable milestones (M1–M4) with risk mitigation and measurable deliverables.
    """
    from app.core.database import get_database, is_connected

    features = request.features or []
    ws = request.workspace_id or "default_ws"

    if not features and is_connected():
        db = get_database()
        if db is not None:
            cursor = db["features"].find({"workspace_id": ws}, {"_id": 0}).sort("rice_score", -1).limit(30)
            features = await cursor.to_list(length=30)

    # Fallback to in-memory features from agents module if still empty
    if not features:
        try:
            from app.api.v1.agents import _IN_MEMORY_FEATURES
            features = [f for f in _IN_MEMORY_FEATURES.values() if f.get("workspace_id") == ws]
        except Exception:
            features = []

    result = await generate_milestone_recommendations_crew(
        features=features,
        timeframe=request.timeframe or "Next 12 Months (4 Quarters)",
        provider=request.provider,
    )
    return result


@router.get(
    "/roadmap/milestones",
    summary="List stored roadmap milestones for a workspace"
)
async def list_workspace_milestones(workspace_id: str = Query(default="default_ws")):
    """Returns stored milestones for a workspace from MongoDB or in-memory cache."""
    from app.core.database import get_database, is_connected

    if is_connected():
        db = get_database()
        if db is not None:
            doc = await db["milestones"].find_one({"workspace_id": workspace_id}, {"_id": 0})
            if doc and "milestones" in doc:
                return doc["milestones"]

    return _WORKSPACE_MILESTONES.get(workspace_id, [])


@router.post(
    "/roadmap/milestones/save",
    summary="Save or update roadmap milestones for a workspace"
)
async def save_workspace_milestones(request: MilestoneSaveRequest):
    """Upserts milestone roadmap targets to MongoDB Atlas and local memory cache."""
    from app.core.database import get_database, is_connected
    from datetime import datetime, timezone

    ws = request.workspace_id or "default_ws"
    _WORKSPACE_MILESTONES[ws] = request.milestones

    if is_connected():
        db = get_database()
        if db is not None:
            await db["milestones"].update_one(
                {"workspace_id": ws},
                {
                    "$set": {
                        "workspace_id": ws,
                        "milestones": request.milestones,
                        "updated_at": datetime.now(timezone.utc).isoformat(),
                    }
                },
                upsert=True
            )

    return {"status": "success", "workspace_id": ws, "count": len(request.milestones)}


# ==============================================================================
# MILESTONE 4: EXECUTIVE SUMMARIES & PRODUCT STRATEGY REPORTS
# ==============================================================================

@router.post(
    "/strategy/generate",
    summary="Milestone 4: Generate Executive Summary & Strategic Product Report"
)
async def generate_product_strategy_report(request: StrategyGenerateRequest):
    """
    CrewAI Executive Strategy Synthesis:
    Integrates customer VoC sentiment, opportunity themes, RICE priorities,
    quarterly milestones, risk mitigations, and executive KPIs into an executive report.
    """
    from app.core.database import get_database, is_connected
    from app.api.v1.ingestion import _WORKSPACE_FEEDBACKS

    ws = request.workspace_id or "default_ws"
    feedbacks = []
    features = []

    if is_connected():
        db = get_database()
        if db is not None:
            fb_cursor = db["feedbacks"].find({"workspace_id": ws}, {"_id": 0}).sort("timestamp", -1).limit(60)
            feedbacks = await fb_cursor.to_list(length=60)
            feat_cursor = db["features"].find({"workspace_id": ws}, {"_id": 0}).sort("rice_score", -1).limit(20)
            features = await feat_cursor.to_list(length=20)

    if not feedbacks:
        feedbacks = _WORKSPACE_FEEDBACKS.get(ws, [])

    if not features:
        try:
            from app.api.v1.agents import _IN_MEMORY_FEATURES
            features = [f for f in _IN_MEMORY_FEATURES.values() if f.get("workspace_id") == ws]
        except Exception:
            features = []

    report = await generate_executive_strategy_report_crew(
        feedbacks=feedbacks,
        features=features,
        timeframe=request.timeframe or "Next 12 Months (M1-M4)",
        strategic_focus=request.strategic_focus or "Enterprise Growth & Platform Reliability",
        provider=request.provider,
    )
    report["workspace_id"] = ws

    # Cache automatically in in-memory list
    if ws not in _WORKSPACE_STRATEGY_REPORTS:
        _WORKSPACE_STRATEGY_REPORTS[ws] = []
    _WORKSPACE_STRATEGY_REPORTS[ws].insert(0, report)

    # Persist if DB available
    if is_connected():
        db = get_database()
        if db is not None:
            await db["strategy_reports"].update_one(
                {"id": report["id"]},
                {"$set": report},
                upsert=True
            )

    return report


@router.get(
    "/strategy/reports",
    summary="List saved executive strategy reports for a workspace"
)
async def list_strategy_reports(workspace_id: str = Query(default="default_ws")):
    """Returns all executive strategy reports for a workspace."""
    from app.core.database import get_database, is_connected

    if is_connected():
        db = get_database()
        if db is not None:
            cursor = db["strategy_reports"].find({"workspace_id": workspace_id}, {"_id": 0}).sort("generated_at", -1)
            docs = await cursor.to_list(length=50)
            if docs:
                return docs

    return _WORKSPACE_STRATEGY_REPORTS.get(workspace_id, [])


@router.post(
    "/strategy/save",
    summary="Save an executive strategy report"
)
async def save_strategy_report(request: StrategySaveRequest):
    """Saves a modified or custom strategy report."""
    from app.core.database import get_database, is_connected

    ws = request.workspace_id or "default_ws"
    rep = request.report
    rep["workspace_id"] = ws

    if ws not in _WORKSPACE_STRATEGY_REPORTS:
        _WORKSPACE_STRATEGY_REPORTS[ws] = []
    
    # replace if exists, else append
    existing_idx = next((i for i, r in enumerate(_WORKSPACE_STRATEGY_REPORTS[ws]) if r.get("id") == rep.get("id")), -1)
    if existing_idx >= 0:
        _WORKSPACE_STRATEGY_REPORTS[ws][existing_idx] = rep
    else:
        _WORKSPACE_STRATEGY_REPORTS[ws].insert(0, rep)

    if is_connected():
        db = get_database()
        if db is not None:
            await db["strategy_reports"].update_one(
                {"id": rep.get("id")},
                {"$set": rep},
                upsert=True
            )

    return {"status": "success", "report_id": rep.get("id")}


@router.delete(
    "/strategy/{report_id}",
    summary="Delete an executive strategy report"
)
async def delete_strategy_report(report_id: str, workspace_id: str = Query(default="default_ws")):
    """Removes a strategy report by ID."""
    from app.core.database import get_database, is_connected

    if workspace_id in _WORKSPACE_STRATEGY_REPORTS:
        _WORKSPACE_STRATEGY_REPORTS[workspace_id] = [
            r for r in _WORKSPACE_STRATEGY_REPORTS[workspace_id] if r.get("id") != report_id
        ]

    if is_connected():
        db = get_database()
        if db is not None:
            await db["strategy_reports"].delete_one({"id": report_id, "workspace_id": workspace_id})

    return {"status": "deleted", "report_id": report_id}

