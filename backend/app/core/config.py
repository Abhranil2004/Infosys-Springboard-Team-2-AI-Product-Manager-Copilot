import os
from typing import List, Optional
from pydantic_settings import BaseSettings
from pydantic import Field

class Settings(BaseSettings):
    ENVIRONMENT: str = "development"
    LOG_LEVEL: str = "INFO"
    BACKEND_HOST: str = "0.0.0.0"
    BACKEND_PORT: int = 8000
    FRONTEND_URL: str = "http://localhost:5173"

    SECRET_KEY: str = "super_secret_pm_copilot_jwt_key_default_32_characters"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440

    MONGODB_URI: Optional[str] = "mongodb+srv://abhranildutta1903_db_user:Yzw6yDWTGNLaIjUr@infosys-ai-product-mana.us8z7sg.mongodb.net/?retryWrites=true&w=majority"
    DATABASE_NAME: str = "pm_copilot"

    # CrewAI & LLM Providers Configuration (CrewAI + GroqCloud)
    DEFAULT_LLM_PROVIDER: str = "groq"
    GROQ_API_KEY: Optional[str] = None
    GROQ_MODEL: str = "openai/gpt-oss-120b"
    CREWAI_API_KEY: Optional[str] = None

    CORS_ORIGINS: List[str] = ["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:3000"]

    model_config = {
        "env_file": (".env", "../.env"),
        "env_file_encoding": "utf-8",
        "extra": "ignore"
    }

_settings: Optional[Settings] = None

def get_settings() -> Settings:
    global _settings
    if _settings is None:
        _settings = Settings()
    return _settings
