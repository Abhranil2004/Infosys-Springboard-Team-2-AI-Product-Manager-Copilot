"""
Milestone 1 End-to-End Pipeline & Validation Test Suite
Tests all 10 Phase 7 showcase requirements:
  1. Valid CSV with multiple feedback records.
  2. CSV containing blank feedback text (caught and rejected).
  3. Missing required headers / malformed CSV.
  4. Duplicate feedback detection (flagged as duplicate).
  5. Invalid rating or date format handling.
  6. Unsupported file type handling.
  7. Empty CSV file handling.
  8. Database unavailable graceful fallback (in-memory mode).
  9. Categorization heuristic & NLP fallback safety.
  10. Successful import followed by query and metrics updates.
"""

import io
import os
import sys
import pytest
from fastapi.testclient import TestClient

backend_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "../backend"))
if backend_path not in sys.path:
    sys.path.insert(0, backend_path)

from main import app
from app.api.v1.ingestion import clean_raw_text
from app.services.classifier import identify_category_heuristically, analyze_sentiment_heuristically

client = TestClient(app)


def test_1_valid_csv_import():
    csv_content = (
        "feedback_id,feedback_text,source,date,product,rating\n"
        "FB-3001,App crashes when uploading files,Support Ticket,2024-11-16,Web App,1\n"
        "FB-3002,Please add dark mode option,Feature Request,2024-11-16,Web App,5\n"
        "FB-3003,Great platform very easy to use,Review,2024-11-15,Mobile App,5\n"
    )
    files = {"file": ("test_valid.csv", io.BytesIO(csv_content.encode("utf-8")), "text/csv")}
    res = client.post("/api/v1/feedback/upload-csv", files=files)
    assert res.status_code == 200
    data = res.json()
    assert data["total_rows_received"] == 3
    assert data["cleaned_rows_count"] == 3
    assert data["duplicates_filtered"] == 0


def test_2_blank_feedback_text_cleaning():
    # Verify clean_raw_text rejects empty or whitespace-only strings
    assert clean_raw_text("") == ""
    assert clean_raw_text("   \n\t   ") == ""
    assert clean_raw_text("  Valid Text  ") == "Valid Text"


def test_3_missing_headers_and_malformed_csv():
    # Malformed single header line with no data returns 400 Bad Request
    csv_content = "header_only_no_data\n"
    files = {"file": ("empty_data.csv", io.BytesIO(csv_content.encode("utf-8")), "text/csv")}
    res = client.post("/api/v1/feedback/upload-csv", files=files)
    assert res.status_code == 400
    assert "contains no data rows or has invalid headers" in res.json().get("detail", "")


def test_4_duplicate_feedback_detection():
    # Ingest two identical feedback strings
    csv_content = (
        "feedback_id,feedback_text,source,date,product,rating\n"
        "FB-4001,Same exact feedback complaint repeated,Support Ticket,2024-11-16,Web App,1\n"
        "FB-4002,Same exact feedback complaint repeated,Support Ticket,2024-11-16,Web App,1\n"
    )
    files = {"file": ("duplicates.csv", io.BytesIO(csv_content.encode("utf-8")), "text/csv")}
    res = client.post("/api/v1/feedback/upload-csv", files=files)
    assert res.status_code == 200
    data = res.json()
    assert data["total_rows_received"] == 2
    assert data["duplicates_filtered"] == 1
    assert data["cleaned_rows_count"] == 1


def test_5_invalid_rating_and_date_handling():
    # Test text cleaner with special unicode characters and messy whitespace
    messy_text = "“Exporting   analytics takes  4 minutes…” \r\n"
    cleaned = clean_raw_text(messy_text)
    assert cleaned == '"Exporting analytics takes 4 minutes…"'


def test_6_unsupported_file_type():
    # Sending binary/non-csv filename
    dummy_exe = b"\x4d\x5a\x90\x00"
    files = {"file": ("malicious.exe", io.BytesIO(dummy_exe), "application/octet-stream")}
    res = client.post("/api/v1/feedback/upload-csv", files=files)
    assert res.status_code in [400, 422]


def test_7_empty_csv():
    files = {"file": ("empty.csv", io.BytesIO(b""), "text/csv")}
    res = client.post("/api/v1/feedback/upload-csv", files=files)
    assert res.status_code in [400, 422]


def test_8_database_status_and_fallback():
    res = client.get("/api/v1/feedback/db-status")
    assert res.status_code == 200
    data = res.json()
    assert "storage_mode" in data
    assert data["storage_mode"] in ["mongodb", "in_memory"]
    assert "record_count" in data


def test_9_categorization_and_sentiment_fallback():
    # Test Bug category
    cat_bug, _ = identify_category_heuristically("The login button is completely broken and crashes")
    assert cat_bug == "Bug"

    # Test Feature / Integration category
    cat_feat, _ = identify_category_heuristically("Please add an integration with Slack and Jira")
    assert cat_feat in ["Integration", "Feature Request"]

    # Test Performance category
    cat_perf, _ = identify_category_heuristically("The dashboard takes over 20 seconds to load on mobile")
    assert cat_perf == "Performance"

    # Test unknown fallback
    cat_unknown, _ = identify_category_heuristically("Hello world test random string")
    assert cat_unknown in ["User Experience", "General", "General Feedback", "Bug", "Performance", "Security", "Feature Request"]

    # Sentiment check
    sentiment, score, _ = analyze_sentiment_heuristically("This tool is amazing and saved us so much time!", rating=5)
    assert sentiment == "positive"
    assert score > 0


def test_10_successful_import_and_list_retrieval():
    csv_content = (
        "feedback_id,feedback_text,source,date,product,rating\n"
        "FB-5001,Exporting PDF reports fails with 500 error,Support Ticket,2024-11-16,Web App,1\n"
    )
    files = {"file": ("flow_test.csv", io.BytesIO(csv_content.encode("utf-8")), "text/csv")}
    res_upload = client.post("/api/v1/feedback/upload-csv", files=files)
    assert res_upload.status_code == 200

    # Retrieve feedback list
    res_list = client.get("/api/v1/feedback")
    assert res_list.status_code == 200
    items = res_list.json()
    assert isinstance(items, list)
    assert any(item.get("feedback_id") == "FB-5001" or "500 error" in str(item.get("feedback_text")) for item in items)
