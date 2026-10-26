import os
import logging
from typing import Optional, Any
from app.core.config import get_settings

logger = logging.getLogger("pm_copilot.llm")


def get_llm(provider: Optional[str] = None, temperature: float = 0.2) -> Optional[Any]:
    """
    Returns an initialized LangChain chat model.
    Checks Groq first, then Gemini, then OpenRouter.
    If no keys are found in .env, returns None so callers can fall back to local logic.
    """
    settings = get_settings()
    chosen_provider = (provider or settings.DEFAULT_LLM_PROVIDER or "groq").lower()

    # 1. Groq (fast & preferred for our capstone)
    if chosen_provider == "groq" or (not provider and settings.GROQ_API_KEY):
        groq_key = settings.GROQ_API_KEY or os.getenv("GROQ_API_KEY")
        if groq_key and not groq_key.startswith("gsk_your_groq_api_key"):
            try:
                from langchain_groq import ChatGroq
                model = settings.GROQ_MODEL or "llama-3.3-70b-versatile"
                return ChatGroq(api_key=groq_key, model_name=model, temperature=temperature)
            except Exception as e:
                logger.warning(f"Groq init failed ({e}), checking other providers...")

    # 2. Google Gemini fallback
    if chosen_provider == "gemini" or (not provider and settings.GEMINI_API_KEY):
        gemini_key = settings.GEMINI_API_KEY or os.getenv("GEMINI_API_KEY")
        if gemini_key and not gemini_key.startswith("AIzaSy_your_gemini_api_key"):
            try:
                from langchain_google_genai import ChatGoogleGenerativeAI
                model = settings.GEMINI_MODEL or "gemini-1.5-pro"
                return ChatGoogleGenerativeAI(google_api_key=gemini_key, model=model, temperature=temperature)
            except Exception as e:
                logger.warning(f"Gemini init failed ({e}), checking OpenRouter...")

    # 3. OpenRouter fallback
    if chosen_provider == "openrouter" or (not provider and settings.OPENROUTER_API_KEY):
        openrouter_key = settings.OPENROUTER_API_KEY or os.getenv("OPENROUTER_API_KEY")
        if openrouter_key and not openrouter_key.startswith("sk-or-v1-your_openrouter"):
            try:
                from langchain_openai import ChatOpenAI
                model = settings.OPENROUTER_MODEL or "anthropic/claude-3.5-sonnet"
                return ChatOpenAI(
                    api_key=openrouter_key,
                    base_url="https://openrouter.ai/api/v1",
                    model_name=model,
                    temperature=temperature
                )
            except Exception as e:
                logger.warning(f"OpenRouter init failed ({e})")

    # If no keys or driver imports succeeded, use our local fallback
    return None


def get_llm_status() -> dict:
    """Helper to check which LLM provider keys are active in the environment."""
    settings = get_settings()
    groq_key = settings.GROQ_API_KEY or os.getenv("GROQ_API_KEY")
    gemini_key = settings.GEMINI_API_KEY or os.getenv("GEMINI_API_KEY")
    openrouter_key = settings.OPENROUTER_API_KEY or os.getenv("OPENROUTER_API_KEY")

    groq_ok = bool(groq_key and not groq_key.startswith("gsk_your_groq_api_key"))
    gemini_ok = bool(gemini_key and not gemini_key.startswith("AIzaSy_your_gemini_api_key"))
    openrouter_ok = bool(openrouter_key and not openrouter_key.startswith("sk-or-v1-your_openrouter"))

    active = "offline_nlp_engine"
    if settings.DEFAULT_LLM_PROVIDER == "groq" and groq_ok:
        active = "groq"
    elif settings.DEFAULT_LLM_PROVIDER == "gemini" and gemini_ok:
        active = "gemini"
    elif settings.DEFAULT_LLM_PROVIDER == "openrouter" and openrouter_ok:
        active = "openrouter"
    elif groq_ok:
        active = "groq"
    elif gemini_ok:
        active = "gemini"

    return {
        "active_provider": active,
        "default_configured": settings.DEFAULT_LLM_PROVIDER,
        "providers": {
            "groq": {"configured": groq_ok, "model": settings.GROQ_MODEL},
            "gemini": {"configured": gemini_ok, "model": settings.GEMINI_MODEL},
            "openrouter": {"configured": openrouter_ok, "model": settings.OPENROUTER_MODEL},
            "smart_nlp_engine": {
                "configured": True,
                "model": "rule_based_tf_idf_clustering_v1",
                "status": "ready"
            }
        }
    }
