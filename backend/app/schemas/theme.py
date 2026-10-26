from typing import List, Optional, Literal, Dict, Any
from pydantic import BaseModel, Field
from datetime import datetime
from app.schemas.feedback import FeedbackItem

class ThemeRecord(BaseModel):
    theme_id: str = Field(..., description="Unique theme identifier (e.g. thm_01)")
    workspace_id: str = Field(default="default_ws", description="Workspace ID")
    title: str = Field(..., description="Executive problem/feature theme title")
    description: str = Field(..., description="Comprehensive synthesis of the recurring customer issue or need")
    category: str = Field(default="General", description="Primary category: Performance, Security, User Experience, etc.")
    severity: Literal["High", "Medium", "Low"] = Field(default="Medium", description="Assessed severity based on customer tiers, impact, and frequency")
    feedback_count: int = Field(default=1, description="Number of feedback tickets grouped in this theme")
    sample_feedback_ids: List[str] = Field(default_factory=list, description="IDs of representative feedback items")
    related_feedback_ids: List[str] = Field(default_factory=list, description="All feedback IDs grouped into this theme")
    sentiment_breakdown: Dict[str, int] = Field(
        default_factory=lambda: {"positive": 0, "neutral": 0, "negative": 0},
        description="Sentiment distribution among the grouped feedback"
    )
    affected_tiers: List[str] = Field(default_factory=list, description="Customer tiers affected (Enterprise, Pro, etc.)")
    suggested_action: Optional[str] = Field(default=None, description="Actionable product or engineering recommendation")
    status: Literal["active", "addressed", "archived"] = Field(default="active", description="Workflow status")
    created_at: str = Field(default_factory=lambda: datetime.utcnow().isoformat(), description="Creation timestamp")

class ThemeExtractRequest(BaseModel):
    workspace_id: str = Field(default="default_ws", description="Workspace ID")
    timeframe_days: Optional[int] = Field(default=30, description="Time window in days")
    feedbacks: Optional[List[FeedbackItem]] = Field(default=None, description="Optional explicit feedback items to cluster. If omitted, fetched from database.")
    min_cluster_size: int = Field(default=1, ge=1, le=10, description="Minimum number of feedback items to form a theme")
    provider: Optional[str] = Field(default=None, description="Provider override (groq, gemini, openrouter, or heuristic)")

class ThemeExtractResponse(BaseModel):
    workspace_id: str
    total_feedback_analyzed: int
    themes_extracted_count: int
    provider_used: str
    themes: List[ThemeRecord]

class ThemeListFilter(BaseModel):
    workspace_id: Optional[str] = None
    severity: Optional[str] = None
    category: Optional[str] = None
    status: Optional[str] = None
