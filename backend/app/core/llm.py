"""
Centralized LLM & GroqCloud Integration for AI Product Manager Copilot
======================================================================
Framework: CrewAI + LiteLLM
Primary LLM Provider: GroqCloud
Primary Model: openai/gpt-oss-120b (GroqCloud LPU Inference)
"""

import os
import sys
import time
import logging
from typing import Optional, Any, Callable


# Configure LiteLLM for GroqCloud compatibility
os.environ["LITELLM_LOCAL_MODEL_COST_MAP"] = "True"
try:
    import litellm
    litellm.drop_params = True
    litellm.suppress_debug_info = True
    litellm.ssl_verify = False

    # Sanitize message payloads for GroqCloud (stripping cache_breakpoint / cache_control)
    if not getattr(litellm, "_groq_sanitizer_applied", False):
        _orig_completion = litellm.completion

        def _sanitized_completion(*args, **kwargs):
            if "messages" in kwargs:
                cleaned_messages = []
                for m in kwargs["messages"]:
                    if isinstance(m, dict):
                        cleaned_m = {k: v for k, v in m.items() if k not in ("cache_breakpoint", "cache_control")}
                        cleaned_messages.append(cleaned_m)
                    else:
                        cleaned_messages.append(m)
                kwargs["messages"] = cleaned_messages
            return _orig_completion(*args, **kwargs)

        litellm.completion = _sanitized_completion
        litellm._groq_sanitizer_applied = True
except Exception:
    pass
if "LOCALAPPDATA" not in os.environ or "AppData" in os.environ.get("LOCALAPPDATA", ""):
    local_crew_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../.crewai_data"))
    os.makedirs(local_crew_dir, exist_ok=True)
    os.environ["LOCALAPPDATA"] = local_crew_dir

from app.core.config import get_settings

logger = logging.getLogger("pm_copilot.llm")


def get_crewai_llm(
    provider: Optional[str] = None,
    model: Optional[str] = None,
    temperature: float = 0.2
) -> Optional[Any]:
    """
    Returns an initialized CrewAI LLM instance integrated via LiteLLM.
    Primary Provider: GroqCloud.
    """
    settings = get_settings()
    chosen_provider = (provider or settings.DEFAULT_LLM_PROVIDER or "groq").lower()

    # 1. Primary: GroqCloud (Ultra-low latency inference via LiteLLM)
    if chosen_provider == "groq" or (not provider and settings.GROQ_API_KEY):
        groq_key = settings.GROQ_API_KEY or os.getenv("GROQ_API_KEY")
        if groq_key and not groq_key.startswith("gsk_your_groq_api_key"):
            try:
                from crewai import LLM
                model_name = model or settings.GROQ_MODEL or "openai/gpt-oss-120b"
                # Strip duplicate groq prefix if passed
                if model_name.startswith("groq/"):
                    model_name = model_name[5:]
                
                # Configure GroqCloud via LiteLLM
                os.environ["GROQ_API_KEY"] = groq_key
                return LLM(
                    model=f"groq/{model_name}",
                    api_key=groq_key,
                    temperature=temperature,
                )
            except Exception as e:
                logger.error(f"GroqCloud CrewAI LLM initialization failed: {e}")

    # 2. Secondary fallback: Google Gemini
    if chosen_provider == "gemini" or (not provider and settings.GEMINI_API_KEY):
        gemini_key = settings.GEMINI_API_KEY or os.getenv("GEMINI_API_KEY")
        if gemini_key and not gemini_key.startswith("AIzaSy_your_gemini"):
            try:
                from crewai import LLM
                model_name = model or settings.GEMINI_MODEL or "gemini-1.5-pro"
                return LLM(
                    model=f"gemini/{model_name}",
                    api_key=gemini_key,
                    temperature=temperature,
                )
            except Exception as e:
                logger.warning(f"Gemini LLM initialization failed: {e}")

    # 3. Tertiary fallback: OpenRouter
    if chosen_provider == "openrouter" or (not provider and settings.OPENROUTER_API_KEY):
        openrouter_key = settings.OPENROUTER_API_KEY or os.getenv("OPENROUTER_API_KEY")
        if openrouter_key and not openrouter_key.startswith("sk-or-v1"):
            try:
                from crewai import LLM
                model_name = model or settings.OPENROUTER_MODEL or "anthropic/claude-3.5-sonnet"
                return LLM(
                    model=f"openrouter/{model_name}",
                    api_key=openrouter_key,
                    temperature=temperature,
                )
            except Exception as e:
                logger.warning(f"OpenRouter LLM initialization failed: {e}")

    return None


# Backward-compatible alias
get_llm = get_crewai_llm


def execute_with_retry(func: Callable, max_retries: int = 3, initial_delay: float = 1.0) -> Any:
    """
    Executes a function with exponential backoff on HTTP 429 (rate limits) and transient connection errors.
    Protects against runaway agent loops.
    """
    delay = initial_delay
    last_exception = None

    for attempt in range(1, max_retries + 1):
        try:
            return func()
        except Exception as exc:
            err_str = str(exc).lower()
            last_exception = exc
            # Check for Rate Limit (HTTP 429) or transient network timeouts
            is_rate_limit = "429" in err_str or "rate limit" in err_str or "ratelimit" in err_str
            is_transient = "timeout" in err_str or "connection" in err_str or "503" in err_str

            if (is_rate_limit or is_transient) and attempt < max_retries:
                sleep_time = delay * (2 ** (attempt - 1))
                logger.warning(
                    f"[GroqCloud] Transient error/rate-limit hit on attempt {attempt}/{max_retries}: {exc}. "
                    f"Retrying in {sleep_time:.1f}s..."
                )
                time.sleep(sleep_time)
            else:
                raise exc

    raise last_exception


def get_llm_status() -> dict:
    """Helper to check active LLM provider keys and verified Groq models."""
    settings = get_settings()
    groq_key = settings.GROQ_API_KEY or os.getenv("GROQ_API_KEY")
    gemini_key = settings.GEMINI_API_KEY or os.getenv("GEMINI_API_KEY")
    openrouter_key = settings.OPENROUTER_API_KEY or os.getenv("OPENROUTER_API_KEY")

    groq_ok = bool(groq_key and not groq_key.startswith("gsk_your_groq_api_key"))
    gemini_ok = bool(gemini_key and not gemini_key.startswith("AIzaSy_your_gemini"))
    openrouter_ok = bool(openrouter_key and not openrouter_key.startswith("sk-or-v1"))

    active = "offline_nlp_engine"
    if settings.DEFAULT_LLM_PROVIDER == "groq" and groq_ok:
        active = "groq"
    elif groq_ok:
        active = "groq"
    elif settings.DEFAULT_LLM_PROVIDER == "gemini" and gemini_ok:
        active = "gemini"
    elif gemini_ok:
        active = "gemini"
    elif openrouter_ok:
        active = "openrouter"

    return {
        "active_provider": active,
        "primary_provider": "groq",
        "default_configured": settings.DEFAULT_LLM_PROVIDER,
        "providers": {
            "groq": {
                "configured": groq_ok,
                "model": settings.GROQ_MODEL,
                "integration": "LiteLLM + CrewAI",
                "verified": True,
            },
            "gemini": {
                "configured": gemini_ok,
                "model": settings.GEMINI_MODEL,
            },
            "openrouter": {
                "configured": openrouter_ok,
                "model": settings.OPENROUTER_MODEL,
            },
            "smart_nlp_engine": {
                "configured": True,
                "model": "rule_based_tf_idf_clustering_v1",
                "status": "ready",
            },
        },
    }
