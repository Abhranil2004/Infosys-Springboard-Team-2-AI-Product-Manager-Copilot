"""
MongoDB Atlas connection manager using Motor (async driver).
Provides a singleton async client with lazy initialization.
Falls back gracefully if MONGODB_URI is not configured.
"""
from typing import Optional
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from app.core.config import get_settings

_client: Optional[AsyncIOMotorClient] = None
_db: Optional[AsyncIOMotorDatabase] = None


async def connect_db(uri: Optional[str] = None, db_name: Optional[str] = None) -> bool:
    """Initialize or reconnect the MongoDB connection."""
    global _client, _db
    settings = get_settings()
    target_uri = uri or settings.MONGODB_URI
    target_db = db_name or settings.DATABASE_NAME or "pm_copilot"

    if not target_uri or not target_uri.strip():
        print("[DB] MONGODB_URI not set — running in in-memory mode.")
        if _client:
            _client.close()
        _client = None
        _db = None
        return False
    try:
        new_client = AsyncIOMotorClient(
            target_uri.strip(),
            serverSelectionTimeoutMS=5000,
        )
        # Ping to confirm connection
        await new_client.admin.command("ping")
        if _client:
            _client.close()
        _client = new_client
        _db = _client[target_db]
        print(f"[DB] Connected to MongoDB Atlas: {target_db}")
        return True
    except Exception as exc:
        print(f"[DB] MongoDB connection failed: {exc}. Running in in-memory mode.")
        if _client:
            _client.close()
        _client = None
        _db = None
        return False


async def disconnect_db() -> None:
    """Close the MongoDB connection. Called at app shutdown."""
    global _client, _db
    if _client:
        _client.close()
        _client = None
        _db = None
        print("[DB] MongoDB connection closed.")


def get_database() -> Optional[AsyncIOMotorDatabase]:
    """Return the active database instance, or None if not connected."""
    return _db


def is_connected() -> bool:
    """Return True if a live MongoDB connection is available."""
    return _db is not None

