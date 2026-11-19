import os
import re
import csv
import json
import logging
import asyncio
from typing import List, Dict, Any, Optional
from datetime import datetime

import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from app.core.llm import get_llm
from app.schemas.feedback import FeedbackItem
from app.schemas.theme import ThemeRecord, ThemeExtractResponse
from app.services.classifier import identify_category_heuristically

logger = logging.getLogger("pm_copilot.theme_extractor")

# In-memory store for generated themes and feedbacks per workspace
_THEMES_CACHE: Dict[str, List[ThemeRecord]] = {}
_FEEDBACKS_CACHE: Dict[str, List[FeedbackItem]] = {}

# Tier multipliers for customer impact calculation
TIER_WEIGHTS = {
    "enterprise": 3.0,
    "pro": 2.0,
    "starter": 1.5,
    "free": 1.0,
}

THEME_PROMPT = """You are a Product Manager grouping user feedback into an actionable problem theme.
Given the feedback items below, produce a single theme record.

Format your response as valid JSON:
{
  "title": "Short descriptive title (4-7 words)",
  "description": "Clear 2-3 sentence summary of the recurring pain point or request.",
  "severity": "High" | "Medium" | "Low",
  "suggested_action": "Actionable next step for the product or engineering team."
}
"""


def load_sample_feedbacks() -> List[FeedbackItem]:
    """Reads sample customer feedback rows from the sample-data directory."""
    path = os.path.abspath(
        os.path.join(os.path.dirname(__file__), "../../../sample-data/customer-feedback-sample.csv")
    )
    if not os.path.exists(path):
        path = os.path.abspath("sample-data/customer-feedback-sample.csv")

    results: List[FeedbackItem] = []
    if os.path.exists(path):
        try:
            with open(path, mode="r", encoding="utf-8") as f:
                for row in csv.DictReader(f):
                    results.append(
                        FeedbackItem(
                            feedback_id=row.get("feedback_id", f"FB-{len(results)+1000}"),
                            customer_name=row.get("customer_name"),
                            customer_tier=row.get("customer_tier"),
                            source=row.get("source"),
                            rating=int(row["rating"]) if row.get("rating") and row["rating"].isdigit() else None,
                            category=row.get("category"),
                            sentiment=row.get("sentiment", "").lower(),
                            feedback_text=row.get("feedback_text", ""),
                            timestamp=row.get("timestamp")
                        )
                    )
        except Exception as e:
            logger.error(f"Failed to read sample feedback CSV: {e}")

    return results


def cluster_feedback_items(feedbacks: List[FeedbackItem], similarity_threshold: float = 0.22) -> List[List[FeedbackItem]]:
    """
    Groups feedback tickets into clusters using TF-IDF and cosine similarity.
    Also ensures feedbacks belonging to the same explicit category get grouped together.
    """
    if not feedbacks:
        return []
    if len(feedbacks) == 1:
        return [[feedbacks[0]]]

    corpus = [f"{item.category or ''} {item.feedback_text}" for item in feedbacks]

    vectorizer = TfidfVectorizer(
        ngram_range=(1, 2),
        stop_words="english",
        max_df=0.95,
        min_df=1,
        sublinear_tf=True
    )

    tfidf_matrix = vectorizer.fit_transform(corpus)
    similarity_matrix = cosine_similarity(tfidf_matrix)

    n = len(feedbacks)
    visited = [False] * n
    clusters: List[List[FeedbackItem]] = []

    for i in range(n):
        if visited[i]:
            continue

        current_cluster = [feedbacks[i]]
        visited[i] = True

        for j in range(i + 1, n):
            if visited[j]:
                continue

            sim_score = similarity_matrix[i, j]
            same_cat = (
                feedbacks[i].category and feedbacks[j].category and
                feedbacks[i].category.lower() == feedbacks[j].category.lower()
            )

            # Connect if above similarity threshold or strongly related category
            if sim_score >= similarity_threshold or (same_cat and sim_score >= 0.15):
                current_cluster.append(feedbacks[j])
                visited[j] = True

        clusters.append(current_cluster)

    return clusters


def calculate_cluster_severity(items: List[FeedbackItem]) -> str:
    """
    Computes cluster severity (High, Medium, Low) by factoring in
    negative sentiment ratio, customer tier weights, and urgency keywords.
    """
    if not items:
        return "Low"

    total_weight = 0.0
    impact_score = 0.0

    critical_words = {"blocker", "charged twice", "500 error", "crash", "cannot roll out", "times out"}

    for item in items:
        tier = (item.customer_tier or "free").lower()
        w = TIER_WEIGHTS.get(tier, 1.0)
        total_weight += w

        # Higher weight for negative experiences
        if item.sentiment == "negative" or (item.rating and item.rating <= 2):
            impact_score += 2.0 * w
        elif item.sentiment == "neutral":
            impact_score += 0.8 * w

        # Extra penalty if customer reported an urgent blocker
        text_lower = (item.feedback_text or "").lower()
        if any(cw in text_lower for cw in critical_words):
            impact_score += 3.0 * w

    normalized_score = impact_score / max(1.0, total_weight)

    if normalized_score >= 2.2:
        return "High"
    elif normalized_score >= 1.0:
        return "Medium"
    return "Low"


def synthesize_heuristic_theme(items: List[FeedbackItem], cluster_index: int) -> Dict[str, Any]:
    """Generates a theme title and description locally without needing an LLM."""
    categories: Dict[str, int] = {}
    total_sentiment_score = 0.0

    for it in items:
        cat = it.category or identify_category_heuristically(it.feedback_text)[0]
        categories[cat] = categories.get(cat, 0) + 1
        if it.sentiment == "positive":
            total_sentiment_score += 1.0
        elif it.sentiment == "negative":
            total_sentiment_score -= 1.0

    top_cat = max(categories.items(), key=lambda x: x[1])[0] if categories else "User Experience"

    # Determine theme title based on primary category
    cat_titles = {
        "Performance": "Analytics Export Performance & Timeout Issues",
        "Security": "Enterprise SAML SSO & Authentication Compliance",
        "Integration": "Slack & Jira Bi-directional Integration Support",
        "Billing": "Invoice Generation & Recurring Billing Glitches",
        "Data Import": "Bulk CSV Ingestion & Parsing Reliability",
        "AI Features": "AI Summarization & Copilot Workflow Enhancements",
        "Collaboration": "Real-time Multi-user Canvas Collaboration",
        "User Experience": "Settings Navigation & UI Hierarchy Improvements",
        "Feature Request": "Custom Workflows & Feature Additions",
        "Bug": "Critical System Errors & Exception Handling"
    }
    title = cat_titles.get(top_cat, f"{top_cat} Feedback & Improvements")
    severity = calculate_cluster_severity(items)

    first_text = items[0].feedback_text.strip()
    preview = first_text[:90] + ("..." if len(first_text) > 90 else "")

    description = (
        f"{len(items)} customer ticket(s) reported issues regarding {top_cat}. "
        f"Key feedback noted: '{preview}'"
    )

    suggested_actions = {
        "Performance": "Profile query endpoints, optimize memory usage, and introduce background async export jobs.",
        "Security": "Prioritize Okta/Azure AD SAML 2.0 implementation in next sprint planning.",
        "Integration": "Upgrade webhook delivery mechanism and extend Slack notification events.",
        "Billing": "Investigate invoice generation logic with payment provider to prevent duplicate charges.",
        "Data Import": "Add chunked client-side streaming and increase row validation capacity.",
        "AI Features": "Refine model prompt templates and add response latency caching.",
        "Collaboration": "Implement WebSocket presence channels for live canvas editing.",
        "User Experience": "Reorganize top-level menus and streamline navigation paths."
    }
    action = suggested_actions.get(top_cat, "Review customer tickets and schedule triage in upcoming backlog refinement.")

    return {
        "title": title,
        "description": description,
        "severity": severity,
        "suggested_action": action,
        "primary_category": top_cat,
        "sentiment_distribution": {
            "positive": sum(1 for i in items if i.sentiment == "positive"),
            "neutral": sum(1 for i in items if i.sentiment == "neutral"),
            "negative": sum(1 for i in items if i.sentiment == "negative"),
        }
    }


async def synthesize_theme_with_llm(items: List[FeedbackItem], cluster_index: int, provider: Optional[str] = None) -> Dict[str, Any]:
    """Uses CrewAI Product Strategist Agent to synthesize an executive theme from a cluster of feedbacks."""
    from app.services.crew_manager import synthesize_theme_with_crew
    return await synthesize_theme_with_crew(items=items, cluster_index=cluster_index, provider=provider)


async def extract_themes_from_feedbacks(
    feedbacks: List[FeedbackItem],
    workspace_id: str = "default",
    min_cluster_size: int = 1,
    provider: Optional[str] = None
) -> ThemeExtractResponse:
    """
    Main extraction pipeline:
    1. Clusters raw feedbacks by text similarity & category
    2. Synthesizes each cluster into a ThemeRecord
    3. Caches results in memory for downstream modules (M5/M6)
    """
    if not feedbacks:
        return ThemeExtractResponse(
            themes=[],
            total_themes=0,
            total_feedbacks_analyzed=0,
            workspace_id=workspace_id,
            execution_time_seconds=0.0
        )

    clusters = cluster_feedback_items(feedbacks)
    theme_records: List[ThemeRecord] = []

    for idx, cluster in enumerate(clusters):
        if len(cluster) < min_cluster_size:
            continue

        theme_data = await synthesize_theme_with_llm(cluster, idx, provider=provider)
        feedback_ids = [item.feedback_id for item in cluster if item.feedback_id]

        # Customer tiers represented in this theme
        tiers = list({item.customer_tier for item in cluster if item.customer_tier})

        theme_id = f"thm_{workspace_id}_{idx+1}_{abs(hash(theme_data['title'])) % 10000}"

        record = ThemeRecord(
            theme_id=theme_id,
            workspace_id=workspace_id,
            title=theme_data["title"],
            description=theme_data["description"],
            category=theme_data.get("primary_category", "General"),
            severity=theme_data["severity"],
            feedback_count=len(cluster),
            sample_feedback_ids=feedback_ids[:3],
            related_feedback_ids=feedback_ids,
            sentiment_breakdown=theme_data.get("sentiment_distribution", {}),
            affected_tiers=tiers,
            suggested_action=theme_data["suggested_action"],
            status="active",
            created_at=datetime.utcnow().isoformat()
        )
        theme_records.append(record)

    # Sort themes so High severity and larger clusters show first
    severity_order = {"High": 0, "Medium": 1, "Low": 2}
    theme_records.sort(key=lambda t: (severity_order.get(t.severity, 2), -t.feedback_count))

    # Save to memory cache
    _THEMES_CACHE[workspace_id] = theme_records
    _FEEDBACKS_CACHE[workspace_id] = feedbacks

    return ThemeExtractResponse(
        workspace_id=workspace_id,
        themes_extracted_count=len(theme_records),
        total_feedback_analyzed=len(feedbacks),
        provider_used=provider or "smart_nlp_engine",
        themes=theme_records
    )


def get_stored_themes(workspace_id: str = "default_ws") -> List[ThemeRecord]:
    """Returns cached themes for a workspace."""
    if workspace_id not in _THEMES_CACHE or not _THEMES_CACHE[workspace_id]:
        sample_fbs = load_sample_feedbacks()
        if sample_fbs:
            clusters = cluster_feedback_items(sample_fbs)
            theme_records: List[ThemeRecord] = []
            for idx, cluster in enumerate(clusters):
                theme_data = synthesize_heuristic_theme(cluster, idx)
                feedback_ids = [item.feedback_id for item in cluster if item.feedback_id]
                tiers = list({item.customer_tier for item in cluster if item.customer_tier})
                theme_id = f"thm_{workspace_id}_{idx+1}"
                record = ThemeRecord(
                    theme_id=theme_id,
                    workspace_id=workspace_id,
                    title=theme_data["title"],
                    description=theme_data["description"],
                    category=theme_data.get("primary_category", "General"),
                    severity=theme_data["severity"],
                    feedback_count=len(cluster),
                    sample_feedback_ids=feedback_ids[:3],
                    related_feedback_ids=feedback_ids,
                    sentiment_breakdown=theme_data.get("sentiment_distribution", {}),
                    affected_tiers=tiers,
                    suggested_action=theme_data["suggested_action"],
                    status="active",
                    created_at=datetime.utcnow().isoformat()
                )
                theme_records.append(record)
            severity_order = {"High": 0, "Medium": 1, "Low": 2}
            theme_records.sort(key=lambda t: (severity_order.get(t.severity, 2), -t.feedback_count))
            _THEMES_CACHE[workspace_id] = theme_records
            _FEEDBACKS_CACHE[workspace_id] = sample_fbs
    return _THEMES_CACHE.get(workspace_id, [])


def get_theme_by_id(theme_id: str, workspace_id: str = "default") -> Optional[ThemeRecord]:
    """Finds a cached theme by ID."""
    for theme in _THEMES_CACHE.get(workspace_id, []):
        if theme.theme_id == theme_id:
            return theme
    return None


def get_feedbacks_for_theme(theme_id: str, workspace_id: str = "default") -> List[FeedbackItem]:
    """Retrieves all feedback items linked to a given theme ID."""
    theme = get_theme_by_id(theme_id, workspace_id)
    if not theme:
        return []

    all_feedbacks = _FEEDBACKS_CACHE.get(workspace_id, [])
    target_ids = set(theme.related_feedback_ids)
    return [fb for fb in all_feedbacks if fb.feedback_id in target_ids]
