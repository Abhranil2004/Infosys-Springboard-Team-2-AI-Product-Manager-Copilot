import asyncio
import os
import sys
from dotenv import load_dotenv

backend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
sys.path.insert(0, backend_dir)

load_dotenv(os.path.join(backend_dir, ".env"))
load_dotenv(os.path.abspath(os.path.join(backend_dir, "..", ".env")))

import motor.motor_asyncio
from app.core.config import get_settings

async def seed_proposals():
    settings = get_settings()
    uri = settings.MONGODB_URI
    db_name = settings.DATABASE_NAME or "pm_copilot"

    print(f"Connecting to MongoDB Atlas [{db_name}]...")
    client = motor.motor_asyncio.AsyncIOMotorClient(uri, serverSelectionTimeoutMS=5000)
    db = client[db_name]
    col = db["proposals"]

    props = [
        {
            "id": "PROP-101",
            "title": "One-Click Slack & Jira Bi-directional Sync",
            "description": "Allow support tickets from Slack channels and Jira issues to automatically sync with feedback backlog in real time.",
            "category": "Integration",
            "votes": 42,
            "hasVoted": False,
            "status": "In Development",
            "author": "Sarah K. (Enterprise)",
            "date": "Oct 14, 2026",
            "workspace_id": "default_ws"
        },
        {
            "id": "PROP-102",
            "title": "Export Prioritized Roadmap to PDF & Presentation Slides",
            "description": "Generate executive summary slides and high-res roadmap PDF exports directly for quarterly business reviews.",
            "category": "Feature Request",
            "votes": 38,
            "hasVoted": False,
            "status": "Planned",
            "author": "David R. (Pro)",
            "date": "Oct 18, 2026",
            "workspace_id": "default_ws"
        },
        {
            "id": "PROP-103",
            "title": "Custom Sentiment Lexicon & Industry-Specific Keyword Filter",
            "description": "Allow enterprise teams to define proprietary terminology so AI classification accurately scores domain jargon.",
            "category": "AI Features",
            "votes": 29,
            "hasVoted": False,
            "status": "Under Review",
            "author": "Elena T. (Enterprise)",
            "date": "Oct 21, 2026",
            "workspace_id": "default_ws"
        },
        {
            "id": "PROP-104",
            "title": "Sub-second CSV Import Preview for 50k+ Rows",
            "description": "Optimize WebAssembly worker chunking during CSV upload to eliminate browser stutter on heavy datasets.",
            "category": "Performance",
            "votes": 56,
            "hasVoted": True,
            "status": "Shipped",
            "author": "Michael B. (Starter)",
            "date": "Sep 29, 2026",
            "workspace_id": "default_ws"
        }
    ]

    for p in props:
        await col.update_one({"id": p["id"]}, {"$set": p}, upsert=True)

    count = await col.count_documents({})
    print(f"\nSUCCESS! Seeded {count} proposals into MongoDB Atlas [{db_name}.proposals]:")
    cursor = col.find({}, {"_id": 0, "id": 1, "title": 1, "votes": 1, "status": 1})
    async for d in cursor:
        print(f"  * [{d['id']}] {d['title']} ({d['votes']} votes, {d['status']})")

    client.close()

if __name__ == "__main__":
    asyncio.run(seed_proposals())

