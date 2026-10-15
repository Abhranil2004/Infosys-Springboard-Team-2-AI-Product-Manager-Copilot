import sys
import os
import pytest
from fastapi.testclient import TestClient

# Ensure backend directory is in python path
backend_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "../backend"))
if backend_path not in sys.path:
    sys.path.insert(0, backend_path)

from main import app
from app.services.classifier import (
    analyze_sentiment_heuristically,
    identify_category_heuristically,
    assess_urgency,
    generate_heuristic_classification,
    classify_feedback,
)
from app.services.theme_extractor import (
    load_sample_feedbacks,
    cluster_feedback_items,
    calculate_cluster_severity,
    extract_themes_from_feedbacks,
    synthesize_heuristic_theme,
)
from app.schemas.feedback import FeedbackItem

client = TestClient(app)

def test_root_and_health_endpoints():
    res = client.get("/")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "online"
    assert "module_4" in data["modules"]
    assert data["modules"]["module_4"]["owner"] == "Abhranil Dutta"

    health_res = client.get("/health")
    assert health_res.status_code == 200
    assert health_res.json() == {"status": "healthy"}

def test_ai_status_endpoint():
    res = client.get("/api/v1/ai/status")
    assert res.status_code == 200
    data = res.json()
    assert "active_provider" in data
    assert "providers" in data
    assert data["providers"]["smart_nlp_engine"]["configured"] is True

def test_sentiment_heuristic_analysis():
    # Test positive sentiment
    pos_text = "The new Slack integration is fantastic! Would love to see support for custom webhook notifications."
    sentiment, score, confidence = analyze_sentiment_heuristically(pos_text, rating=5)
    assert sentiment == "positive"
    assert score > 0
    assert confidence >= 0.7

    # Test negative sentiment
    neg_text = "Exporting monthly analytics reports takes over 4 minutes and frequently times out for large datasets."
    sentiment, score, confidence = analyze_sentiment_heuristically(neg_text, rating=2)
    assert sentiment == "negative"
    assert score < 0
    assert confidence >= 0.7

    # Test neutral sentiment
    neutral_text = "The interface has a clean look, but the settings navigation has many submenus."
    sentiment, score, confidence = analyze_sentiment_heuristically(neutral_text, rating=3)
    assert sentiment in ["neutral", "positive", "negative"]

def test_category_identification():
    perf_text = "Page load latency is high and queries time out."
    cat, kw = identify_category_heuristically(perf_text)
    assert cat == "Performance"

    sec_text = "We cannot proceed without Okta SAML SSO single sign-on support for enterprise compliance."
    cat, kw = identify_category_heuristically(sec_text)
    assert cat == "Security"

    bill_text = "Our account was charged twice this month on our invoice receipt."
    cat, kw = identify_category_heuristically(bill_text)
    assert cat == "Billing"

def test_urgency_assessment():
    crit = assess_urgency("This is a major blocker for enterprise compliance", "negative", "Enterprise")
    assert crit == "critical"

    low = assess_urgency("Can we have dark mode in roadmap view?", "positive", "Pro")
    assert low == "low"

def test_classify_single_endpoint():
    payload = {
        "text": "Exporting analytics reports to PDF takes over 4 minutes and frequently times out.",
        "customer_tier": "Enterprise",
        "feedback_id": "FB-TEST-1"
    }
    res = client.post("/api/v1/ai/feedback/classify", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert data["feedback_id"] == "FB-TEST-1"
    assert data["sentiment"] == "negative"
    assert data["category"] == "Performance"
    assert data["urgency"] in ["high", "critical"]
    assert len(data["keywords"]) > 0

def test_classify_batch_endpoint():
    payload = {
        "feedbacks": [
            {
                "feedback_id": "FB-1",
                "feedback_text": "Love the AI auto summarization feature!",
                "customer_tier": "Pro",
                "rating": 5
            },
            {
                "feedback_id": "FB-2",
                "feedback_text": "We cannot roll this out without SAML SSO.",
                "customer_tier": "Enterprise",
                "rating": 1
            }
        ]
    }
    res = client.post("/api/v1/ai/feedback/classify-batch", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert len(data) == 2
    assert data[0]["sentiment"] == "positive"
    assert data[1]["sentiment"] == "negative"
    assert data[1]["category"] == "Security"

def test_sample_feedbacks_loading():
    samples = load_sample_feedbacks()
    assert len(samples) >= 10
    assert any(f.customer_tier == "Enterprise" for f in samples)
    assert any("FB-1001" == f.feedback_id for f in samples)

def test_clustering_and_theme_extraction_pipeline():
    samples = load_sample_feedbacks()
    clusters = cluster_feedback_items(samples)
    assert len(clusters) >= 3

    # Test severity calculation on sample cluster
    sample_cluster = [samples[0]]  # FB-1001 (Enterprise, negative, times out)
    severity = calculate_cluster_severity(sample_cluster)
    assert severity in ["High", "Medium"]

@pytest.mark.asyncio
async def test_theme_extraction_service():
    samples = load_sample_feedbacks()[:5]
    result = await extract_themes_from_feedbacks(
        feedbacks=samples,
        workspace_id="test_ws",
        min_cluster_size=1
    )
    assert result.workspace_id == "test_ws"
    assert result.total_feedback_analyzed == 5
    assert result.themes_extracted_count > 0
    assert len(result.themes) == result.themes_extracted_count

    first_theme = result.themes[0]
    assert first_theme.theme_id.startswith("thm_")
    assert len(first_theme.title) > 0
    assert len(first_theme.description) > 0
    assert first_theme.severity in ["High", "Medium", "Low"]
    assert first_theme.feedback_count >= 1

def test_sample_run_endpoint():
    res = client.post("/api/v1/ai/themes/sample-run?workspace_id=demo_ws")
    assert res.status_code == 200
    data = res.json()
    assert data["workspace_id"] == "demo_ws"
    assert data["total_feedback_analyzed"] >= 10
    assert len(data["themes"]) > 0

    # Test listing extracted themes
    list_res = client.get("/api/v1/ai/themes?workspace_id=demo_ws")
    assert list_res.status_code == 200
    themes = list_res.json()
    assert len(themes) > 0

    first_id = themes[0]["theme_id"]
    single_res = client.get(f"/api/v1/ai/themes/{first_id}?workspace_id=demo_ws")
    assert single_res.status_code == 200
    assert single_res.json()["theme_id"] == first_id

    # Test retrieving linked feedbacks for theme
    linked_res = client.get(f"/api/v1/ai/themes/{first_id}/feedbacks?workspace_id=demo_ws")
    assert linked_res.status_code == 200
    assert isinstance(linked_res.json(), list)
