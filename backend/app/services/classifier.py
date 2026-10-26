import re
import json
import logging
import asyncio
from typing import List, Optional, Dict, Tuple
from app.core.llm import get_llm
from app.schemas.feedback import FeedbackClassificationResult, FeedbackItem

logger = logging.getLogger("pm_copilot.classifier")

# Predefined keywords for topic identification when running without an LLM
CATEGORY_KEYWORDS: Dict[str, List[str]] = {
    "Performance": [
        "latency", "slow", "freeze", "crash", "timeout", "minutes", "seconds",
        "takes over", "lag", "degrade", "bottleneck", "speed", "fast", "heavy",
        "loading", "page load", "hanging", "response time"
    ],
    "Security": [
        "saml", "sso", "single sign-on", "okta", "azure ad", "compliance", "security",
        "auth", "authentication", "permission", "encryption", "blocker", "vulnerability",
        "role", "audit", "rbac", "2fa", "mfa"
    ],
    "Integration": [
        "slack", "jira", "webhook", "api", "integration", "sync", "syncing",
        "github", "zapier", "connect", "export", "endpoint", "two-way"
    ],
    "Billing": [
        "invoice", "charged", "billing", "receipt", "payment", "card", "refund",
        "subscription", "price", "500 error", "stripe", "cost", "receipts"
    ],
    "Mobile": [
        "mobile", "ios", "android", "phone", "tablet", "app store", "play store",
        "touch", "swipe"
    ],
    "Data Import": [
        "csv", "import", "upload", "rows", "file", "excel", "dataset", "5,000",
        "ingest", "bulk", "batch", "parsing"
    ],
    "AI Features": [
        "ai", "auto-summarization", "summarize", "llm", "copilot", "intelligence",
        "assistant", "generation", "prompt", "model", "smart"
    ],
    "Collaboration": [
        "collaboration", "real-time", "cursor", "team", "share", "canvas",
        "sprint planning", "comment", "co-author", "mention"
    ],
    "User Experience": [
        "navigation", "cluttered", "clean", "ui", "ux", "interface", "settings",
        "tab", "confusing", "hard to find", "intuitive", "design", "layout",
        "workflow", "look and feel"
    ],
    "Feature Request": [
        "dark mode", "feature", "would love", "can we get", "please add",
        "request", "support for", "hope to see", "roadmap"
    ],
    "Bug": [
        "bug", "error", "fail", "fails", "broken", "glitch", "crash", "crashes",
        "cannot", "doesn't work", "exception", "500"
    ]
}

# Positive & negative indicator words
POSITIVE_WORDS = {
    "fantastic", "great", "excellent", "love", "enjoy", "smoothly", "clean",
    "awesome", "good", "cut our triage time in half", "valuable", "superb",
    "productivity", "fast", "helpful", "well", "impressive", "glad"
}

NEGATIVE_WORDS = {
    "takes over", "times out", "timeout", "latency", "cannot", "blocker",
    "charged twice", "fails", "crash", "crashes", "slow", "degrade", "cluttered",
    "way too long", "broken", "terrible", "bad", "worst", "unusable", "painful",
    "hard", "500 error", "frustrating", "hate", "issue", "problem"
}

# Phrases that indicate urgent customer escalation
URGENT_PHRASES = [
    "blocker", "charged twice", "cannot roll out", "crash", "crashes",
    "compliance", "security", "times out", "500 error"
]


def analyze_sentiment_heuristically(text: str, rating: Optional[int] = None) -> Tuple[str, float, float]:
    """
    Computes a sentiment score (-1.0 to 1.0) using lexicon matching,
    optionally blended with user star rating.
    """
    cleaned = text.lower()
    pos_hits = sum(1 for w in POSITIVE_WORDS if w in cleaned)
    neg_hits = sum(1 for w in NEGATIVE_WORDS if w in cleaned)

    score = 0.0
    if pos_hits or neg_hits:
        score = (pos_hits - neg_hits) / max(1, pos_hits + neg_hits)

    # Blend in 1-5 star rating if user submitted one
    if rating is not None:
        rating_norm = (rating - 3) / 2.0  # maps 1..5 to -1.0..+1.0
        score = 0.6 * score + 0.4 * rating_norm

    # Clamp bounds
    score = max(-1.0, min(1.0, score))

    if score > 0.15 or (rating is not None and rating >= 4 and score >= 0):
        sentiment = "positive"
        confidence = min(0.98, 0.70 + abs(score) * 0.28)
    elif score < -0.15 or (rating is not None and rating <= 2):
        sentiment = "negative"
        confidence = min(0.98, 0.72 + abs(score) * 0.26)
    else:
        sentiment = "neutral"
        confidence = 0.82

    return sentiment, round(score, 3), round(confidence, 3)


def identify_category_heuristically(text: str) -> Tuple[str, List[str]]:
    """Finds best matching product category and matched keywords from text."""
    cleaned = text.lower()
    matches: Dict[str, int] = {}
    found_keywords: List[str] = []

    for cat, words in CATEGORY_KEYWORDS.items():
        count = 0
        for w in words:
            if w in cleaned:
                count += 1
                if w not in found_keywords:
                    found_keywords.append(w)
        if count > 0:
            matches[cat] = count

    if not matches:
        return "User Experience", ["general feedback"]

    # Pick the category with the most keyword hits
    top_category = max(matches.items(), key=lambda item: item[1])[0]
    return top_category, found_keywords[:5]


def assess_urgency(text: str, sentiment: str, tier: Optional[str] = None) -> str:
    """Estimates urgency level based on critical triggers and customer tier."""
    cleaned = text.lower()
    is_enterprise = (tier or "").lower() == "enterprise"
    has_urgent_issue = any(phrase in cleaned for phrase in URGENT_PHRASES)

    if has_urgent_issue and (is_enterprise or sentiment == "negative"):
        return "critical"
    if sentiment == "negative":
        return "high" if is_enterprise else "medium"
    if sentiment == "neutral":
        return "medium" if is_enterprise else "low"
    return "low"


def generate_heuristic_classification(
    text: str,
    feedback_id: Optional[str] = None,
    customer_tier: Optional[str] = None,
    rating: Optional[int] = None
) -> FeedbackClassificationResult:
    """Local fallback classification when external LLM isn't available."""
    sentiment, score, confidence = analyze_sentiment_heuristically(text, rating)
    category, keywords = identify_category_heuristically(text)
    urgency = assess_urgency(text, sentiment, customer_tier)

    snippet = text.strip()
    summary = snippet[:120] + ("..." if len(snippet) > 120 else "")

    return FeedbackClassificationResult(
        feedback_id=feedback_id,
        sentiment=sentiment,
        sentiment_score=score,
        confidence=confidence,
        category=category,
        urgency=urgency,
        keywords=keywords if keywords else ["feedback"],
        summary=summary,
        reasoning=f"Classified as {sentiment} ({score:+.2f}) in '{category}' via keyword match: {keywords}",
        provider_used="smart_nlp_engine"
    )


# System prompt used when calling LLMs
PROMPT_TEMPLATE = """You are an AI assistant helping a Product Manager triage customer feedback.
Analyze the input text and classify its sentiment, category, urgency, and keywords.

Allowed categories:
- Performance
- Security
- Integration
- Billing
- Mobile
- Data Import
- AI Features
- Collaboration
- User Experience
- Feature Request
- Bug

Return a valid JSON object with these keys:
{
  "sentiment": "positive" | "neutral" | "negative",
  "sentiment_score": float between -1.0 and 1.0,
  "confidence": float between 0.0 and 1.0,
  "category": "one of the allowed categories",
  "sub_category": null,
  "urgency": "low" | "medium" | "high" | "critical",
  "keywords": ["list", "of", "keywords"],
  "summary": "1 sentence summary",
  "reasoning": "short explanation"
}
"""


async def classify_feedback(
    text: str,
    feedback_id: Optional[str] = None,
    customer_tier: Optional[str] = None,
    rating: Optional[int] = None,
    provider: Optional[str] = None
) -> FeedbackClassificationResult:
    """
    Classifies a customer feedback ticket.
    Uses LangChain if an LLM is configured; otherwise uses local heuristics.
    """
    llm = get_llm(provider=provider)

    if llm is None:
        return generate_heuristic_classification(
            text=text,
            feedback_id=feedback_id,
            customer_tier=customer_tier,
            rating=rating
        )

    # Call LangChain model
    try:
        from langchain_core.messages import SystemMessage, HumanMessage

        user_prompt = f"Feedback: {text}\nCustomer Tier: {customer_tier or 'Standard'}\nRating: {rating or 'N/A'}"
        messages = [
            SystemMessage(content=PROMPT_TEMPLATE),
            HumanMessage(content=user_prompt)
        ]

        response = await asyncio.to_thread(llm.invoke, messages)
        raw_output = response.content if hasattr(response, "content") else str(response)

        # Parse JSON output from model response
        clean_json = raw_output.strip()
        if "```" in clean_json:
            match = re.search(r"```(?:json)?\s*([\s\S]*?)\s*```", clean_json)
            if match:
                clean_json = match.group(1)

        data = json.loads(clean_json)

        return FeedbackClassificationResult(
            feedback_id=feedback_id,
            sentiment=data.get("sentiment", "neutral"),
            sentiment_score=float(data.get("sentiment_score", 0.0)),
            confidence=float(data.get("confidence", 0.9)),
            category=data.get("category", "User Experience"),
            sub_category=data.get("sub_category"),
            urgency=data.get("urgency", "medium"),
            keywords=data.get("keywords", []),
            summary=data.get("summary", text[:100]),
            reasoning=data.get("reasoning"),
            provider_used=provider or "langchain_llm"
        )

    except Exception as err:
        logger.warning(f"LLM call failed ({err}), falling back to local classifier")
        res = generate_heuristic_classification(
            text=text,
            feedback_id=feedback_id,
            customer_tier=customer_tier,
            rating=rating
        )
        res.reasoning = f"(Local fallback: {err}) " + (res.reasoning or "")
        return res


async def classify_feedback_batch(
    feedbacks: List[FeedbackItem],
    provider: Optional[str] = None,
    max_concurrency: int = 5
) -> List[FeedbackClassificationResult]:
    """Processes multiple feedbacks in parallel with a bounded concurrency pool."""
    sem = asyncio.Semaphore(max_concurrency)

    async def _process_one(item: FeedbackItem) -> FeedbackClassificationResult:
        async with sem:
            return await classify_feedback(
                text=item.feedback_text,
                feedback_id=item.feedback_id,
                customer_tier=item.customer_tier,
                rating=item.rating,
                provider=provider
            )

    return await asyncio.gather(*[_process_one(f) for f in feedbacks])
