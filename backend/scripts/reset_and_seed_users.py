import asyncio
import os
import sys
import datetime
import bcrypt
from dotenv import load_dotenv

# Load backend/.env
env_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".env"))
load_dotenv(env_path)

import motor.motor_asyncio

async def reset_users():
    uri = os.getenv("MONGODB_URI")
    db_name = os.getenv("DATABASE_NAME", "pm_copilot")
    print(f"Connecting to MongoDB Atlas [{db_name}]...")
    client = motor.motor_asyncio.AsyncIOMotorClient(uri, serverSelectionTimeoutMS=5000)
    db = client[db_name]
    
    # 1. Clear all old users completely
    res = await db["users"].delete_many({})
    print(f"Cleared {res.deleted_count} old user record(s) from MongoDB Atlas 'users' collection.")

    # 2. Generate secure bcrypt hashes
    admin_hash_1 = bcrypt.hashpw(b"Admin@12345", bcrypt.gensalt()).decode("utf-8")
    user_hash_1 = bcrypt.hashpw(b"User@12345", bcrypt.gensalt()).decode("utf-8")
    admin_hash_2 = bcrypt.hashpw(b"Admin@2026", bcrypt.gensalt()).decode("utf-8")
    user_hash_2 = bcrypt.hashpw(b"User@2026", bcrypt.gensalt()).decode("utf-8")
    now = datetime.datetime.now(datetime.timezone.utc).isoformat()

    new_users = [
        {
            "user_id": "usr_admin_001",
            "name": "Product Manager Admin",
            "email": "admin@pmcopilot.com",
            "password_hash": admin_hash_1,
            "plain_password": "Admin@12345",
            "role": "admin",
            "company": "Infosys Springboard Team 2",
            "customer_tier": "Enterprise",
            "status": "active",
            "created_at": now
        },
        {
            "user_id": "usr_customer_001",
            "name": "Customer User",
            "email": "user@pmcopilot.com",
            "password_hash": user_hash_1,
            "plain_password": "User@12345",
            "role": "user",
            "company": "Acme Global Corp",
            "customer_tier": "Pro",
            "status": "active",
            "created_at": now
        },
        {
            "user_id": "usr_admin_002",
            "name": "Product Manager Admin",
            "email": "admin@copilot.com",
            "password_hash": admin_hash_2,
            "plain_password": "Admin@2026",
            "role": "admin",
            "company": "Infosys Springboard Team 2",
            "customer_tier": "Enterprise",
            "status": "active",
            "created_at": now
        },
        {
            "user_id": "usr_customer_002",
            "name": "Customer User",
            "email": "customer@copilot.com",
            "password_hash": user_hash_2,
            "plain_password": "User@2026",
            "role": "user",
            "company": "Acme Global Corp",
            "customer_tier": "Pro",
            "status": "active",
            "created_at": now
        }
    ]

    await db["users"].insert_many(new_users)
    print("\nSUCCESS! Seeded new user accounts into MongoDB Atlas:")
    cursor = db["users"].find({}, {"_id": 0, "name": 1, "email": 1, "role": 1, "plain_password": 1})
    async for u in cursor:
        print(f"  * Role: {u['role'].upper():<6} | Email: {u['email']:<22} | Password: {u['plain_password']}")

    client.close()

if __name__ == "__main__":
    asyncio.run(reset_users())

