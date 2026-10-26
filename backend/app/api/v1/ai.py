from typing import List, Optional
from fastapi import APIRouter, HTTPException, Query, status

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

router = APIRouter(prefix="/ai", tags=["AI Feedback Analysis (Module 4)"])


@router.get("/status")
def check_status():
    """Checks which LLM provider keys (Groq, Gemini, OpenRouter) are active."""
    return get_llm_status()


@router.post(
    "/feedback/classify",
    response_model=FeedbackClassificationResult,
    summary="Classify a single feedback ticket"
)
async def classify_single(request: SingleClassifyRequest):
    """Analyzes sentiment, assigns a category, and checks urgency for one feedback."""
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
    summary="Batch classify multiple feedbacks"
)
async def classify_batch(request: BatchClassifyRequest):
    """Processes a list of feedbacks concurrently."""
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
    """Groups feedbacks by semantic similarity and synthesizes themes."""
    try:
        feedbacks = request.feedbacks
        if not feedbacks:
            feedbacks = load_sample_feedbacks()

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


@router.post(
    "/themes/sample-run",
    response_model=ThemeExtractResponse,
    summary="Run theme extraction on sample feedback CSV"
)
async def run_sample_extraction(workspace_id: str = "default_ws", provider: Optional[str] = None):
    """Quick demo: loads customer-feedback-sample.csv and runs clustering pipeline."""
    samples = load_sample_feedbacks()
    return await extract_themes_from_feedbacks(
        feedbacks=samples,
        workspace_id=workspace_id,
        provider=provider
    )
