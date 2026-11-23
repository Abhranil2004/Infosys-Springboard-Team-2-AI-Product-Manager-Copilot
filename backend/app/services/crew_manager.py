"""
Backend Service Adapter for the AI Module (CrewAI + GroqCloud)
==============================================================
Connects backend FastAPI services to the standalone `ai/` package.
Ensures clean modular separation while maintaining 100% backward compatibility.
"""

import os
import sys
from typing import Optional, List, Dict, Any

# Ensure project root is on sys.path so `ai` is always importable
root_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../.."))
if root_path not in sys.path:
    sys.path.insert(0, root_path)

from ai import (
    get_ai_llm as get_crewai_llm,
    execute_with_retry,
    get_feedback_analyst_agent,
    get_sentiment_analysis_agent,
    get_feature_prioritization_agent,
    get_prd_generator_agent,
    get_roadmap_planner_agent,
    get_product_intelligence_agent,
    classify_feedback_crew,
    prioritize_features_crew as prioritize_features_with_crew,
    synthesize_feature_with_rice_crew,
    generate_prd_crew as generate_prd_with_crew,
    generate_roadmap_crew as generate_roadmap_with_crew,
    generate_milestone_recommendations_crew,
    generate_executive_strategy_report_crew,
    ask_copilot_assistant,
    get_ai_status as get_crewai_status,
)
from app.schemas.feedback import FeedbackClassificationResult, FeedbackItem


async def classify_feedback_with_crew(
    text: str,
    feedback_id: Optional[str] = None,
    customer_tier: Optional[str] = None,
    rating: Optional[int] = None,
    provider: Optional[str] = None,
) -> FeedbackClassificationResult:
    """Invokes CrewAI Feedback & Sentiment agents from `ai/` module."""
    raw = await classify_feedback_crew(
        text=text,
        feedback_id=feedback_id,
        customer_tier=customer_tier,
        rating=rating,
        provider=provider,
    )
    return FeedbackClassificationResult(
        feedback_id=raw.get("feedback_id"),
        sentiment=raw.get("sentiment", "neutral"),
        sentiment_score=float(raw.get("sentiment_score", 0.0)),
        confidence=float(raw.get("confidence", 0.95)),
        category=raw.get("category", "User Experience"),
        urgency=raw.get("urgency", "medium"),
        keywords=raw.get("keywords", []),
        summary=raw.get("summary", text[:120]),
        reasoning=raw.get("reasoning", "Analyzed by GroqCloud CrewAI Agents"),
        actionable_insight=raw.get("actionable_insight", "Review during backlog triage"),
        provider_used=raw.get("provider_used", "groq"),
    )


async def classify_feedback_batch_with_crew(
    feedbacks: List[FeedbackItem],
    provider: Optional[str] = None,
    max_concurrency: int = 4,
) -> List[FeedbackClassificationResult]:
    """Runs batch classification through `ai/` module with controlled concurrency."""
    import asyncio
    sem = asyncio.Semaphore(max_concurrency)

    async def _process_one(item: FeedbackItem) -> FeedbackClassificationResult:
        async with sem:
            return await classify_feedback_with_crew(
                text=item.feedback_text,
                feedback_id=item.feedback_id,
                customer_tier=item.customer_tier,
                rating=item.rating,
                provider=provider,
            )

    return await asyncio.gather(*[_process_one(f) for f in feedbacks])


async def synthesize_theme_with_crew(
    items: List[FeedbackItem],
    cluster_index: int,
    provider: Optional[str] = None,
) -> Dict[str, Any]:
    """Invokes Feature Prioritisation agent from `ai/` module to synthesize themes."""
    from app.services.theme_extractor import synthesize_heuristic_theme

    llm = get_crewai_llm(provider=provider)
    if llm is None:
        return synthesize_heuristic_theme(items, cluster_index)

    features = [f"{it.feedback_text} (Tier: {it.customer_tier})" for it in items[:8]]
    ranked = await prioritize_features_with_crew(features_or_feedback=features, provider=provider)
    first_feat = ranked.get("ranked_features", [{}])[0] if ranked.get("ranked_features") else {}

    return {
        "title": first_feat.get("feature_name", f"Theme #{cluster_index}"),
        "description": first_feat.get("rationale", f"Consolidated {len(items)} customer reports."),
        "severity": first_feat.get("priority_level", "Medium"),
        "suggested_action": "Schedule for backlog refinement.",
        "primary_category": "User Experience",
        "sentiment_distribution": {
            "positive": sum(1 for i in items if (i.sentiment or "").lower() == "positive"),
            "neutral": sum(1 for i in items if (i.sentiment or "").lower() == "neutral"),
            "negative": sum(1 for i in items if (i.sentiment or "").lower() == "negative"),
        },
    }


async def chat_with_copilot(
    query: str,
    feedbacks: List[dict],
    chat_history: Optional[List[dict]] = None,
    provider: Optional[str] = None,
) -> Dict[str, Any]:
    """Answers product management questions using CrewAI Product Intelligence Agent."""
    return await ask_copilot_assistant(
        query=query,
        feedbacks=feedbacks,
        chat_history=chat_history,
        provider=provider,
    )
