import os
import sys
import csv
import asyncio
from dotenv import load_dotenv

# Ensure backend root is on sys.path
backend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
sys.path.insert(0, backend_dir)

load_dotenv(os.path.join(backend_dir, ".env"))
load_dotenv(os.path.abspath(os.path.join(backend_dir, "..", ".env")))

import motor.motor_asyncio
from app.core.config import get_settings

async def seed_feedbacks():
    settings = get_settings()
    uri = settings.MONGODB_URI
    db_name = settings.DATABASE_NAME or "pm_copilot"

    print(f"Connecting to MongoDB Atlas [{db_name}]...")
    client = motor.motor_asyncio.AsyncIOMotorClient(uri, serverSelectionTimeoutMS=5000)
    db = client[db_name]
    col = db["feedbacks"]

    csv_path = os.path.abspath(os.path.join(backend_dir, "..", "sample-data", "customer-feedback-sample.csv"))
    if not os.path.exists(csv_path):
        print(f"Error: {csv_path} not found.")
        return

    items = []
    with open(csv_path, mode="r", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for row in reader:
            items.append({
                "feedback_id": row["feedback_id"],
                "workspace_id": "default_ws",
                "customer_name": row.get("customer_name", "Anonymous"),
                "customer_tier": row.get("customer_tier", "Starter"),
                "source": row.get("source", "Zendesk"),
                "rating": int(row.get("rating", 3)),
                "category": row.get("category", "General Feedback"),
                "sentiment": row.get("sentiment", "Neutral"),
                "feedback_text": row.get("feedback_text", ""),
                "cleaned_text": row.get("feedback_text", ""),
                "status": "Processed",
                "timestamp": row.get("timestamp"),
                "created_at": row.get("timestamp"),
                "metadata": {
                    "source_channel": row.get("source", "Zendesk"),
                    "seeded": True
                }
            })

    upserted_count = 0
    for item in items:
        res = await col.update_one(
            {"feedback_id": item["feedback_id"], "workspace_id": "default_ws"},
            {"$set": item},
            upsert=True
        )
        if res.upserted_id or res.modified_count:
            upserted_count += 1

    total_docs = await col.count_documents({})
    print(f"\nSUCCESS! MongoDB Atlas [{db_name}.feedbacks] now has {total_docs} document(s).")
    cursor = col.find({}, {"_id": 0, "feedback_id": 1, "customer_name": 1, "category": 1, "sentiment": 1}).limit(5)
    async for doc in cursor:
        print(f"  - [{doc.get('feedback_id')}] {doc.get('customer_name'):<16} | {doc.get('category'):<16} | {doc.get('sentiment')}")

    client.close()

if __name__ == "__main__":
    asyncio.run(seed_feedbacks())

