"""
User Seeding Script for MongoDB Atlas
======================================
Creates initial accounts for:
  1. Product Manager Admin: admin@pmcopilot.com
  2. Customer User: user@pmcopilot.com
"""

import sys
import os
import asyncio
import datetime
import bcrypt

# Ensure backend root is on sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.core.config import get_settings
import motor.motor_asyncio


async def seed_users():
    settings = get_settings()
    uri = settings.MONGODB_URI
    db_name = settings.DATABASE_NAME or "pm_copilot"

    print(f"Connecting to MongoDB Atlas ({db_name})...")
    client = motor.motor_asyncio.AsyncIOMotorClient(uri, serverSelectionTimeoutMS=5000)
    db = client[db_name]
    users_col = db["users"]

    # 1. Admin Credentials
    admin_password = b"Admin@12345"
    admin_salt = bcrypt.gensalt()
    admin_hash = bcrypt.hashpw(admin_password, admin_salt).decode("utf-8")

    # 2. User Credentials
    user_password = b"User@12345"
    user_salt = bcrypt.gensalt()
    user_hash = bcrypt.hashpw(user_password, user_salt).decode("utf-8")

    now = datetime.datetime.now(datetime.timezone.utc).isoformat()

    admin_doc = {
        "user_id": "usr_admin_001",
        "name": "PM Lead Admin",
        "email": "admin@pmcopilot.com",
        "password_hash": admin_hash,
        "role": "admin",
        "company": "Infosys Springboard Team 2",
        "customer_tier": "Enterprise",
        "status": "active",
        "created_at": now,
    }

    user_doc = {
        "user_id": "usr_customer_002",
        "name": "Alex Johnson",
        "email": "user@pmcopilot.com",
        "password_hash": user_hash,
        "role": "user",
        "company": "Acme Global Corp",
        "customer_tier": "Pro",
        "status": "active",
        "created_at": now,
    }

    # Upsert both accounts
    await users_col.replace_one({"email": admin_doc["email"]}, admin_doc, upsert=True)
    await users_col.replace_one({"email": user_doc["email"]}, user_doc, upsert=True)

    count = await users_col.count_documents({})
    cursor = users_col.find({}, {"_id": 0, "name": 1, "email": 1, "role": 1, "company": 1})
    stored_users = await cursor.to_list(length=10)

    print(f"Successfully seeded {count} user records in MongoDB Atlas [{db_name}.users]!")
    for u in stored_users:
        print(f"  - [{u.get('role').upper()}] {u.get('name')} | Email: {u.get('email')} | Company: {u.get('company')}")

    client.close()


if __name__ == "__main__":
    asyncio.run(seed_users())

