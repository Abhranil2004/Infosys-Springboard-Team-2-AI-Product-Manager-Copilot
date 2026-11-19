from typing import List, Optional, Literal, Dict, Any
from pydantic import BaseModel, Field
from datetime import datetime

class FeedbackItem(BaseModel):
    feedback_id: str = Field(..., description="Unique feedback ID (e.g. FB-1001)")
    workspace_id: str = Field(default="default_ws", description="Workspace ID")
    customer_name: Optional[str] = Field(default="Anonymous", description="Customer or organization name")
    customer_tier: Optional[str] = Field(default="Free", description="Enterprise, Pro, Starter, or Free")
    source: Optional[str] = Field(default="Direct", description="Source channel (Zendesk, Intercom, G2, etc.)")
    rating: Optional[int] = Field(default=None, ge=1, le=5, description="Customer rating from 1 to 5")
    feedback_text: str = Field(..., description="Raw text of feedback or support ticket")
    category: Optional[str] = Field(default=None, description="Pre-assigned or extracted category")
    sentiment: Optional[str] = Field(default=None, description="positive, neutral, or negative")
    status: Optional[str] = Field(default="Processed", description="Processed, Pending, In Review, Planned, Resolved, or Invalid")
    theme_ids: List[str] = Field(default_factory=list, description="Associated theme IDs")
    timestamp: Optional[str] = Field(default=None, description="ISO timestamp")
    metadata: Dict[str, Any] = Field(default_factory=dict, description="Arbitrary metadata (device, version, etc.)")

class SingleClassifyRequest(BaseModel):
    text: str = Field(..., min_length=2, description="Text to classify")
    feedback_id: Optional[str] = Field(default=None, description="Optional ID of the feedback")
    customer_tier: Optional[str] = Field(default=None, description="Customer tier if available")
    source: Optional[str] = Field(default=None, description="Source of the feedback")
    provider: Optional[str] = Field(default=None, description="Specific LLM provider override (groq, gemini, openrouter, or heuristic)")

class BatchClassifyRequest(BaseModel):
    feedbacks: List[FeedbackItem] = Field(..., min_length=1, description="List of feedback items to classify")
    provider: Optional[str] = Field(default=None, description="Specific LLM provider override")

class FeedbackClassificationResult(BaseModel):
    feedback_id: Optional[str] = None
    sentiment: Literal["positive", "neutral", "negative"] = "neutral"
    sentiment_score: float = Field(default=0.0, ge=-1.0, le=1.0, description="Sentiment score from -1.0 (very negative) to 1.0 (very positive)")
    confidence: float = Field(default=0.85, ge=0.0, le=1.0, description="Classification confidence")
    category: str = Field(..., description="Primary topic category: Performance, Security, Bug, User Experience, Integration, Billing, Mobile, Feature Request, AI Features, Data Import, Collaboration, or Other")
    sub_category: Optional[str] = None
    urgency: Literal["low", "medium", "high", "critical"] = "medium"
    keywords: List[str] = Field(default_factory=list, description="Extracted key phrases or pain points")
    summary: str = Field(..., description="Concise one-line summary of feedback")
    reasoning: Optional[str] = Field(default=None, description="Chain of thought explanation for the classification")
    actionable_insight: Optional[str] = Field(default=None, description="Actionable recommendation extracted by Customer Feedback Analyst")
    provider_used: str = Field(default="unknown", description="Which provider produced this result")
