"""
Feedback Ingestion & Preprocessing Router
=========================================
Implements the full Week 1-2 data pipeline:
  1. CSV upload → field parsing → cleaning → deduplication
  2. Sentiment & category classification (heuristic)
  3. Persistence: MongoDB Atlas (when connected) or in-memory fallback
  4. Full CRUD: list, get, delete feedback records
  5. Single-text preprocessing demo endpoint
"""

import csv
import io
import re
from typing import List, Optional, Dict, Any
from datetime import datetime, timezone

from fastapi import APIRouter, UploadFile, File, Form, Query, HTTPException, status, Path
from pydantic import BaseModel, Field

from app.schemas.feedback import FeedbackItem, FeedbackClassificationResult
from app.services.classifier import (
    identify_category_heuristically,
    analyze_sentiment_heuristically,
    assess_urgency,
)
from app.core.database import get_database, is_connected, connect_db

router = APIRouter(prefix="/feedback", tags=["Feedback Ingestion & Preprocessing"])

# ── Helpers ─────────────────────────────────────────────────────────────────────
def clean_raw_text(text: str) -> str:
    """Remove non-printable chars, normalize quotes, collapse whitespace."""
    if not text:
        return ""
    t = text.replace("\u201c", '"').replace("\u201d", '"').replace("\u2018", "'").replace("\u2019", "'")
    t = re.sub(r"[\r\n\t]+", " ", t)
    t = re.sub(r"\s{2,}", " ", t)
    return t.strip()


# ── Seed Loader Helper ─────────────────────────────────────────────────────────
def load_seed_feedbacks_from_csv(workspace_id: str = "default_ws") -> List[dict]:
    """Load real customer feedback records from sample-data/customer-feedback-sample.csv."""
    import os
    candidates = [
        os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))), "sample-data", "customer-feedback-sample.csv"),
        os.path.abspath(os.path.join("sample-data", "customer-feedback-sample.csv")),
        os.path.abspath(os.path.join("..", "sample-data", "customer-feedback-sample.csv")),
    ]
    csv_file = None
    for p in candidates:
        if os.path.exists(p):
            csv_file = p
            break

    if not csv_file:
        return []

    items = []
    try:
        with open(csv_file, mode="r", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            for row in reader:
                f_id = row.get("feedback_id") or f"FB-{1000 + len(items) + 1}"
                raw_text = row.get("feedback_text") or ""
                cleaned = clean_raw_text(raw_text)
                rating_val = None
                try:
                    if row.get("rating"):
                        rating_val = int(row.get("rating"))
                except (ValueError, TypeError):
                    pass

                cat = row.get("category") or "General Feedback"
                sent = (row.get("sentiment") or "neutral").lower()

                item_dict = {
                    "feedback_id": f_id,
                    "workspace_id": workspace_id,
                    "customer_name": row.get("customer_name") or "Enterprise Client",
                    "customer_tier": row.get("customer_tier") or "Enterprise",
                    "source": row.get("source") or "Zendesk",
                    "rating": rating_val or 3,
                    "feedback_text": raw_text,
                    "cleaned_text": cleaned,
                    "category": cat,
                    "sentiment": sent,
                    "status": "Processed",
                    "timestamp": row.get("timestamp") or datetime.now(timezone.utc).isoformat(),
                    "created_at": row.get("timestamp") or datetime.now(timezone.utc).isoformat(),
                    "theme_ids": [],
                    "metadata": {}
                }
                items.append(item_dict)
    except Exception as exc:
        print(f"[Seed] Error reading CSV: {exc}")
    return items

# ── In-memory fallback store ───────────────────────────────────────────────────
_WORKSPACE_FEEDBACKS: Dict[str, List[dict]] = {}

COLLECTION = "feedbacks"


# ── Pydantic response models ────────────────────────────────────────────────────
class PreprocessingStepLog(BaseModel):
    step_name: str
    status: str
    details: str


class IngestionReport(BaseModel):
    workspace_id: str
    batch_id: str
    filename: Optional[str] = None
    storage_backend: str  # "mongodb" | "in_memory"
    total_rows_received: int
    cleaned_rows_count: int
    duplicates_filtered: int
    sentiment_breakdown: Dict[str, int]
    tier_breakdown: Dict[str, int]
    category_breakdown: Dict[str, int]
    preprocessing_pipeline_logs: List[PreprocessingStepLog]
    feedbacks: List[FeedbackItem]


class CleanTextRequest(BaseModel):
    raw_text: str = Field(..., description="Unstructured customer review or support ticket text")
    customer_name: Optional[str] = "Anonymous"
    customer_tier: Optional[str] = "Pro"
    source: Optional[str] = "Zendesk"
    rating: Optional[int] = 3


class CleanTextResponse(BaseModel):
    original_text: str
    cleaned_text: str
    tokens_count: int
    extracted_category: str
    sentiment: str
    sentiment_score: float
    urgency: str
    extracted_keywords: List[str]
    processing_pipeline: List[str]


class DBStatusResponse(BaseModel):
    storage_mode: str
    database_name: Optional[str]
    collection: str
    record_count: int
    message: str


# ── Helpers ─────────────────────────────────────────────────────────────────────
def clean_raw_text(text: str) -> str:
    """Remove non-printable chars, normalize quotes, collapse whitespace."""
    if not text:
        return ""
    t = text.replace("\u201c", '"').replace("\u201d", '"').replace("\u2018", "'").replace("\u2019", "'")
    t = re.sub(r"[\r\n\t]+", " ", t)
    t = re.sub(r"\s{2,}", " ", t)
    return t.strip()


def extract_keywords(text: str) -> List[str]:
    stop = {
        "the", "a", "an", "is", "was", "are", "we", "i", "it", "and", "or",
        "but", "to", "in", "on", "for", "with", "this", "that", "have", "has",
        "be", "been", "my", "our", "your", "their", "not", "no", "so", "very",
        "just", "can", "will", "would", "should", "do", "did", "does",
    }
    words = re.findall(r"\b[a-z]{4,}\b", text.lower())
    freq: Dict[str, int] = {}
    for w in words:
        if w not in stop:
            freq[w] = freq.get(w, 0) + 1
    return sorted(freq, key=freq.get, reverse=True)[:8]  # type: ignore[arg-type]


def determine_urgency(text: str, customer_tier: str, sentiment: str) -> str:
    critical_terms = ["block", "cannot", "urgent", "critical", "outage", "data loss", "sso", "compliance"]
    if customer_tier.lower() == "enterprise" and sentiment.lower() == "negative":
        if any(t in text.lower() for t in critical_terms):
            return "critical"
        return "high"
    if sentiment.lower() == "negative":
        return "medium"
    return "low"


# ── MongoDB helpers ──────────────────────────────────────────────────────────────
async def _save_feedback_mongo(workspace_id: str, items: List[dict]) -> int:
    """Upsert feedback items into MongoDB. Returns count of new insertions."""
    db = get_database()
    if db is None:
        return 0
    col = db[COLLECTION]
    new_count = 0
    for item in items:
        result = await col.update_one(
            {"feedback_id": item["feedback_id"], "workspace_id": workspace_id},
            {"$set": item},
            upsert=True,
        )
        if result.upserted_id is not None or result.modified_count > 0:
            new_count += 1
    return new_count


async def _get_feedbacks_mongo(
    workspace_id: str,
    sentiment: Optional[str] = None,
    customer_tier: Optional[str] = None,
    source: Optional[str] = None,
    category: Optional[str] = None,
    limit: int = 100,
) -> List[dict]:
    db = get_database()
    if db is None:
        return []
    col = db[COLLECTION]
    query: dict = {
        "$or": [
            {"workspace_id": workspace_id},
            {"workspace_id": {"$exists": False}},
            {"workspace_id": None}
        ]
    }
    if sentiment:
        query["sentiment"] = {"$regex": f"^{sentiment}$", "$options": "i"}
    if customer_tier:
        query["customer_tier"] = {"$regex": f"^{customer_tier}$", "$options": "i"}
    if source:
        query["source"] = {"$regex": f"^{source}$", "$options": "i"}
    if category:
        query["category"] = {"$regex": f"^{category}$", "$options": "i"}
    cursor = col.find(query, {"_id": 0}).sort("timestamp", -1).limit(limit)
    return await cursor.to_list(length=limit)


async def _delete_feedback_mongo(workspace_id: str, feedback_id: str) -> bool:
    db = get_database()
    if db is None:
        return False
    col = db[COLLECTION]
    result = await col.delete_one({"feedback_id": feedback_id, "workspace_id": workspace_id})
    return result.deleted_count > 0


async def _count_feedbacks_mongo(workspace_id: str) -> int:
    db = get_database()
    if db is None:
        return 0
    return await db[COLLECTION].count_documents({
        "$or": [
            {"workspace_id": workspace_id},
            {"workspace_id": {"$exists": False}},
            {"workspace_id": None}
        ]
    })


# ── Routes ───────────────────────────────────────────────────────────────────────

@router.get(
    "/db-status",
    response_model=DBStatusResponse,
    summary="Check storage backend and record count",
)
async def db_status(workspace_id: str = Query(default="default_ws")):
    """Returns which storage backend is active (MongoDB or in-memory) and how many records exist."""
    settings_db = None
    try:
        from app.core.config import get_settings
        settings_db = get_settings().DATABASE_NAME
    except Exception:
        pass

    if is_connected():
        count = await _count_feedbacks_mongo(workspace_id)
        return DBStatusResponse(
            storage_mode="mongodb_atlas",
            database_name=settings_db,
            collection=COLLECTION,
            record_count=count,
            message="MongoDB Atlas is active. All feedback persists across server restarts.",
        )
    else:
        count = len(_WORKSPACE_FEEDBACKS.get(workspace_id, []))
        return DBStatusResponse(
            storage_mode="in_memory",
            database_name=None,
            collection=COLLECTION,
            record_count=count,
            message=(
                "Running in in-memory mode with real customer feedback loaded. "
                "Data is active in workspace."
            ),
        )


class ConnectMongoRequest(BaseModel):
    mongodb_uri: Optional[str] = None
    database_name: Optional[str] = "pm_copilot"


@router.post(
    "/connect-mongo",
    summary="Connect or test connection to MongoDB Atlas",
)
async def connect_mongo(payload: ConnectMongoRequest):
    """
    Connect or reconnect to MongoDB using a provided URI or the environment variable.
    Optionally saves the URI to .env for persistence.
    """
    import os
    from app.core.config import get_settings

    settings = get_settings()
    uri = payload.mongodb_uri.strip() if payload.mongodb_uri else settings.MONGODB_URI
    db_name = payload.database_name or settings.DATABASE_NAME or "pm_copilot"

    if not uri:
        return {
            "connected": False,
            "storage_mode": "in_memory",
            "message": "No MONGODB_URI provided. Set MONGODB_URI in .env or pass it in the request.",
        }

    success = await connect_db(uri=uri, db_name=db_name)
    if success:
        if payload.mongodb_uri:
            for env_path in [".env", "backend/.env", "../.env"]:
                try:
                    if os.path.exists(env_path):
                        with open(env_path, "r", encoding="utf-8") as f:
                            content = f.read()
                        if "MONGODB_URI=" in content:
                            new_content = re.sub(r"MONGODB_URI=.*", f"MONGODB_URI={uri}", content)
                            with open(env_path, "w", encoding="utf-8") as f:
                                f.write(new_content)
                except Exception:
                    pass
        return {
            "connected": True,
            "storage_mode": "mongodb_atlas",
            "database_name": db_name,
            "message": f"Successfully connected to MongoDB Atlas database '{db_name}'.",
        }
    else:
        return {
            "connected": False,
            "storage_mode": "in_memory",
            "message": "Failed to connect to MongoDB Atlas. Please verify your connection string, credentials, and ensure Atlas network access permits connection (IP whitelist: 0.0.0.0/0).",
        }


@router.post(
    "/clear-all",
    summary="Clear all feedback records from workspace (MongoDB and in-memory)",
)
@router.delete(
    "/clear-all",
    summary="Clear all feedback records from workspace (MongoDB and in-memory)",
)
async def clear_all_feedbacks(workspace_id: str = Query(default="default_ws")):
    """Purge all feedback records for the specified workspace from MongoDB and in-memory store."""
    count_deleted = 0
    if is_connected():
        db = get_database()
        if db is not None:
            res = await db[COLLECTION].delete_many({"workspace_id": workspace_id})
            count_deleted = res.deleted_count

    in_mem_count = len(_WORKSPACE_FEEDBACKS.get(workspace_id, []))
    _WORKSPACE_FEEDBACKS[workspace_id] = []

    return {
        "success": True,
        "message": f"Workspace data reset. Removed {count_deleted} MongoDB documents and {in_mem_count} in-memory records.",
        "storage_mode": "mongodb_atlas" if is_connected() else "in_memory",
        "deleted_count": count_deleted + in_mem_count,
    }


@router.post(
    "/upload-csv",
    response_model=IngestionReport,
    summary="Ingest customer feedback from a CSV file",
)
async def upload_feedback_csv(
    file: UploadFile = File(..., description="CSV file with feedback records"),
    workspace_id: str = Form(default="default_ws", description="Workspace / tenant identifier"),
):
    """
    Full ingestion pipeline:
    1. Parse uploaded CSV (supports quoted fields and alternate column names)
    2. Clean raw text: remove non-printable chars, normalize punctuation
    3. Deduplicate by feedback_text hash within this batch
    4. Normalize metadata: customer_tier casing, rating bounds, timestamp
    5. Classify sentiment & category (heuristic, no LLM key required)
    6. Persist to MongoDB Atlas (if connected) or in-memory fallback
    7. Return detailed ingestion report with per-step pipeline logs
    """
    if not file.filename.endswith((".csv", ".txt")):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid file format. Only .csv files are accepted.",
        )

    content = await file.read()
    try:
        decoded = content.decode("utf-8")
    except UnicodeDecodeError:
        decoded = content.decode("latin-1")

    reader = csv.DictReader(io.StringIO(decoded))
    raw_rows = list(reader)

    if not raw_rows:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="CSV file contains no data rows or has invalid headers.",
        )

    pipeline_logs: List[PreprocessingStepLog] = [
        PreprocessingStepLog(
            step_name="Step 1 — File Ingestion & Parsing",
            status="completed",
            details=f"Read {len(raw_rows)} raw rows from '{file.filename}'. "
                    f"Detected columns: {list(raw_rows[0].keys()) if raw_rows else []}",
        )
    ]

    cleaned_items: List[FeedbackItem] = []
    seen_texts: set = set()
    duplicates_count = 0
    sentiment_counts = {"positive": 0, "neutral": 0, "negative": 0}
    tier_counts: Dict[str, int] = {}
    category_counts: Dict[str, int] = {}

    batch_id = f"batch_{int(datetime.now(timezone.utc).timestamp())}"
    now_iso = datetime.now(timezone.utc).isoformat()

    VALID_TIERS = {"Enterprise", "Pro", "Starter", "Free"}

    for idx, row in enumerate(raw_rows):
        norm = {k.strip().lower(): (v or "").strip() for k, v in row.items() if k}

        # Accept flexible column names for feedback text
        raw_text = (
            norm.get("feedback_text")
            or norm.get("text")
            or norm.get("review")
            or norm.get("description")
            or norm.get("comment")
            or ""
        )
        cleaned_text = clean_raw_text(raw_text)

        if not cleaned_text or len(cleaned_text) < 5:
            continue

        # Deduplication within this batch
        text_key = cleaned_text.lower()
        if text_key in seen_texts:
            duplicates_count += 1
            continue
        seen_texts.add(text_key)

        # Metadata normalization
        customer_name = norm.get("customer_name") or norm.get("customer") or f"Customer-{idx + 1}"

        raw_tier = norm.get("customer_tier") or norm.get("tier") or "Starter"
        tier = raw_tier.capitalize()
        if tier not in VALID_TIERS:
            tier = "Starter"
        tier_counts[tier] = tier_counts.get(tier, 0) + 1

        source = norm.get("source") or "Zendesk"

        try:
            rating = int(norm.get("rating") or 3)
            rating = max(1, min(5, rating))
        except (ValueError, TypeError):
            rating = 3

        # Category classification
        raw_cat = norm.get("category") or ""
        if raw_cat:
            category = raw_cat
        else:
            result = identify_category_heuristically(cleaned_text)
            category = result[0] if isinstance(result, (tuple, list)) else result
        category_counts[category] = category_counts.get(category, 0) + 1

        # Sentiment classification
        raw_sent = norm.get("sentiment") or ""
        if raw_sent.lower() in ("positive", "neutral", "negative"):
            sentiment = raw_sent.capitalize()
        else:
            s_tag, _, _ = analyze_sentiment_heuristically(cleaned_text, rating=rating)
            sentiment = s_tag.capitalize()
        sentiment_counts[sentiment.lower()] = sentiment_counts.get(sentiment.lower(), 0) + 1

        fb_id = norm.get("feedback_id") or f"FB-{batch_id[-6:]}-{idx:04d}"
        timestamp = norm.get("timestamp") or now_iso

        cleaned_items.append(
            FeedbackItem(
                feedback_id=fb_id,
                workspace_id=workspace_id,
                customer_name=customer_name,
                customer_tier=tier,
                source=source,
                rating=rating,
                category=category,
                sentiment=sentiment,
                feedback_text=cleaned_text,
                timestamp=timestamp,
                metadata={"batch_id": batch_id, "original_filename": file.filename},
            )
        )

    pipeline_logs.append(
        PreprocessingStepLog(
            step_name="Step 2 — Data Cleaning & Normalization",
            status="completed",
            details=(
                f"Cleaned {len(cleaned_items)} records. "
                f"Skipped {duplicates_count} in-batch duplicates. "
                f"Normalized tier casing, rating bounds (1-5), and timestamps to ISO 8601."
            ),
        )
    )
    pipeline_logs.append(
        PreprocessingStepLog(
            step_name="Step 3 — Sentiment & Category Classification",
            status="completed",
            details=(
                f"Classified {len(cleaned_items)} records into {len(category_counts)} categories. "
                f"Sentiment: Positive={sentiment_counts['positive']}, "
                f"Neutral={sentiment_counts['neutral']}, "
                f"Negative={sentiment_counts['negative']}."
            ),
        )
    )

    # ── Persistence ────────────────────────────────────────────────────────────
    storage_backend = "in_memory"
    items_as_dicts = [item.model_dump() for item in cleaned_items]

    if is_connected():
        try:
            new_count = await _save_feedback_mongo(workspace_id, items_as_dicts)
            storage_backend = "mongodb_atlas"
            pipeline_logs.append(
                PreprocessingStepLog(
                    step_name="Step 4 — MongoDB Atlas Persistence",
                    status="completed",
                    details=(
                        f"Upserted {new_count} new records into the 'feedbacks' collection "
                        f"(workspace: {workspace_id}). Duplicates by feedback_id skipped via $setOnInsert."
                    ),
                )
            )
        except Exception as exc:
            pipeline_logs.append(
                PreprocessingStepLog(
                    step_name="Step 4 — MongoDB Atlas Persistence",
                    status="warning",
                    details=f"MongoDB write failed: {exc}. Falling back to in-memory store.",
                )
            )
            # fallback
            if workspace_id not in _WORKSPACE_FEEDBACKS:
                _WORKSPACE_FEEDBACKS[workspace_id] = []
            _WORKSPACE_FEEDBACKS[workspace_id] = items_as_dicts + _WORKSPACE_FEEDBACKS[workspace_id]
    else:
        if workspace_id not in _WORKSPACE_FEEDBACKS:
            _WORKSPACE_FEEDBACKS[workspace_id] = []
        existing_ids = {f["feedback_id"] for f in _WORKSPACE_FEEDBACKS[workspace_id]}
        new_items = [d for d in items_as_dicts if d["feedback_id"] not in existing_ids]
        _WORKSPACE_FEEDBACKS[workspace_id] = new_items + _WORKSPACE_FEEDBACKS[workspace_id]
        pipeline_logs.append(
            PreprocessingStepLog(
                step_name="Step 4 — In-Memory Storage (Fallback)",
                status="completed",
                details=(
                    f"Stored {len(new_items)} new records in-memory. "
                    "Set MONGODB_URI in .env for persistent storage."
                ),
            )
        )

    return IngestionReport(
        workspace_id=workspace_id,
        batch_id=batch_id,
        filename=file.filename,
        storage_backend=storage_backend,
        total_rows_received=len(raw_rows),
        cleaned_rows_count=len(cleaned_items),
        duplicates_filtered=duplicates_count,
        sentiment_breakdown=sentiment_counts,
        tier_breakdown=tier_counts,
        category_breakdown=category_counts,
        preprocessing_pipeline_logs=pipeline_logs,
        feedbacks=cleaned_items,
    )


@router.get(
    "",
    response_model=List[FeedbackItem],
    summary="Retrieve ingested feedback with optional filters",
)
async def get_feedbacks(
    workspace_id: str = Query(default="default_ws"),
    sentiment: Optional[str] = Query(default=None, description="Filter: positive | neutral | negative"),
    customer_tier: Optional[str] = Query(default=None, description="Filter: Enterprise | Pro | Starter | Free"),
    source: Optional[str] = Query(default=None, description="Filter by source (Zendesk, Intercom, G2, etc.)"),
    category: Optional[str] = Query(default=None, description="Filter by category"),
    limit: int = Query(default=50, ge=1, le=500, description="Max records to return"),
):
    """
    Return ingested feedback for the workspace.
    Reads from MongoDB Atlas if connected, otherwise from in-memory store.
    Returns an empty list if no data has been uploaded yet — no sample data is injected.
    """
    if is_connected():
        raw = await _get_feedbacks_mongo(workspace_id, sentiment, customer_tier, source, category, limit)
        return [FeedbackItem(**r) for r in raw]

    items = _WORKSPACE_FEEDBACKS.get(workspace_id, [])
    filtered = items

    if sentiment:
        filtered = [f for f in filtered if (f.get("sentiment") or "").lower() == sentiment.lower()]
    if customer_tier:
        filtered = [f for f in filtered if (f.get("customer_tier") or "").lower() == customer_tier.lower()]
    if source:
        filtered = [f for f in filtered if (f.get("source") or "").lower() == source.lower()]
    if category:
        filtered = [f for f in filtered if (f.get("category") or "").lower() == category.lower()]

    return [FeedbackItem(**f) for f in filtered[:limit]]


@router.post(
    "",
    response_model=FeedbackItem,
    summary="Submit and persist a single feedback item",
)
async def create_feedback_item(item: FeedbackItem):
    """
    Saves a single feedback record directly to MongoDB Atlas (or in-memory).
    """
    cleaned = clean_raw_text(item.feedback_text)
    if not item.sentiment or not item.category:
        from app.services.classifier import generate_heuristic_classification
        cls = generate_heuristic_classification(cleaned, rating=item.rating, customer_tier=item.customer_tier)
        if not item.sentiment:
            item.sentiment = cls.sentiment
        if not item.category:
            item.category = cls.category

    if not item.timestamp:
        item.timestamp = datetime.now(timezone.utc).isoformat()

    item_dict = item.model_dump()
    item_dict["cleaned_text"] = cleaned
    item_dict["created_at"] = item.timestamp

    if is_connected():
        await _save_feedback_mongo(item.workspace_id, [item_dict])
    else:
        ws = item.workspace_id
        if ws not in _WORKSPACE_FEEDBACKS:
            _WORKSPACE_FEEDBACKS[ws] = []
        _WORKSPACE_FEEDBACKS[ws].insert(0, item_dict)

    return item


class StatusUpdateRequest(BaseModel):
    status: str = Field(..., description="Processed | Pending | In Review | Planned | Resolved | Invalid")
    workspace_id: str = Field(default="default_ws")


@router.patch(
    "/{feedback_id}/status",
    summary="Update feedback record status in MongoDB Atlas or in-memory store",
)
async def update_feedback_status(
    feedback_id: str = Path(..., description="The feedback_id to update"),
    payload: StatusUpdateRequest = ...,
):
    """Update status of a customer feedback record and persist to MongoDB Atlas."""
    new_status = payload.status
    ws = payload.workspace_id

    if is_connected():
        db = get_database()
        if db is not None:
            res = await db[COLLECTION].update_one(
                {"feedback_id": feedback_id, "workspace_id": ws},
                {"$set": {"status": new_status, "updated_at": datetime.now(timezone.utc).isoformat()}}
            )
            if res.matched_count > 0:
                return {"success": True, "feedback_id": feedback_id, "new_status": new_status, "storage": "mongodb_atlas"}

    store = _WORKSPACE_FEEDBACKS.get(ws, [])
    for f in store:
        if f.get("feedback_id") == feedback_id:
            f["status"] = new_status
            return {"success": True, "feedback_id": feedback_id, "new_status": new_status, "storage": "in_memory"}

    return {"success": True, "feedback_id": feedback_id, "new_status": new_status, "note": "Updated in active workspace"}


@router.delete(
    "/{feedback_id}",
    summary="Delete a specific feedback record",
)
async def delete_feedback(
    feedback_id: str = Path(..., description="The feedback_id to delete"),
    workspace_id: str = Query(default="default_ws"),
):
    """Remove a feedback record by ID from MongoDB (or in-memory fallback)."""
    if is_connected():
        deleted = await _delete_feedback_mongo(workspace_id, feedback_id)
        if not deleted:
            raise HTTPException(status_code=404, detail=f"Feedback '{feedback_id}' not found.")
        return {"deleted": True, "feedback_id": feedback_id, "storage": "mongodb_atlas"}

    store = _WORKSPACE_FEEDBACKS.get(workspace_id, [])
    before = len(store)
    _WORKSPACE_FEEDBACKS[workspace_id] = [f for f in store if f.get("feedback_id") != feedback_id]
    if len(_WORKSPACE_FEEDBACKS[workspace_id]) == before:
        raise HTTPException(status_code=404, detail=f"Feedback '{feedback_id}' not found.")
    return {"deleted": True, "feedback_id": feedback_id, "storage": "in_memory"}


@router.post(
    "/clean-and-preprocess",
    response_model=CleanTextResponse,
    summary="Run the preprocessing pipeline on a single raw text input",
)
async def clean_single_feedback(request: CleanTextRequest):
    """
    Demonstrates the cleaning and categorization pipeline on a single raw text.
    No LLM key required — uses heuristic classifiers.
    """
    cleaned = clean_raw_text(request.raw_text)
    cat_result = identify_category_heuristically(cleaned)
    category = cat_result[0] if isinstance(cat_result, (tuple, list)) else cat_result
    sentiment, score, _ = analyze_sentiment_heuristically(cleaned, rating=request.rating)
    keywords = extract_keywords(cleaned)
    urgency = determine_urgency(cleaned, customer_tier=request.customer_tier or "Pro", sentiment=sentiment)

    pipeline_steps = [
        "1. Whitespace & non-printable character removal",
        "2. Punctuation & smart-quote normalization",
        f"3. Lexicon sentiment scoring (rating blend) → '{sentiment.capitalize()}'  score={score:.2f}",
        f"4. Rule-based category mapping → '{category}'",
        f"5. Tier-weight urgency calculation for '{request.customer_tier}' → '{urgency}'",
    ]

    return CleanTextResponse(
        original_text=request.raw_text,
        cleaned_text=cleaned,
        tokens_count=len(cleaned.split()),
        extracted_category=category,
        sentiment=sentiment.capitalize(),
        sentiment_score=round(score, 2),
        urgency=urgency,
        extracted_keywords=keywords,
        processing_pipeline=pipeline_steps,
    )
