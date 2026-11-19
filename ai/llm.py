"""
AI Module - Centralized GroqCloud & LiteLLM Gateway
===================================================
Provides initialized LLM instances and exponential backoff retry handling for all CrewAI agents.
"""

import os
import time
import logging
from typing import Optional, Any, Callable
from dotenv import load_dotenv

# Ensure environment is loaded from root and backend .env
load_dotenv(os.path.abspath(os.path.join(os.path.dirname(__file__), "../backend/.env")))
load_dotenv(os.path.abspath(os.path.join(os.path.dirname(__file__), "../.env")))

# Configure LiteLLM for GroqCloud compatibility
os.environ["LITELLM_LOCAL_MODEL_COST_MAP"] = "True"
os.environ["CREWAI_TELEMETRY_OPT_OUT"] = "true"
os.environ["OTEL_SDK_DISABLED"] = "true"
try:
    import litellm
    litellm.drop_params = True
    litellm.suppress_debug_info = True
    litellm.ssl_verify = False

    # Sanitize messages by stripping unsupported Groq properties (e.g. cache_breakpoint)
    if not getattr(litellm, "_groq_sanitizer_applied", False):
        _orig_completion = litellm.completion

        def _sanitized_completion(*args, **kwargs):
            if "messages" in kwargs:
                cleaned = []
                for m in kwargs["messages"]:
                    if isinstance(m, dict):
                        cleaned.append({k: v for k, v in m.items() if k not in ("cache_breakpoint", "cache_control")})
                    else:
                        cleaned.append(m)
                kwargs["messages"] = cleaned
            return _orig_completion(*args, **kwargs)

        litellm.completion = _sanitized_completion
        litellm._groq_sanitizer_applied = True
except Exception:
    pass

# Ensure CrewAI storage directory stays local to workspace on Windows
if "LOCALAPPDATA" not in os.environ or "AppData" in os.environ.get("LOCALAPPDATA", ""):
    local_crew_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.crewai_data"))
    os.makedirs(local_crew_dir, exist_ok=True)
    os.environ["LOCALAPPDATA"] = local_crew_dir

from crewai import LLM

logger = logging.getLogger("pm_copilot.ai.llm")


def get_ai_llm(
    provider: Optional[str] = None,
    model: Optional[str] = None,
    temperature: float = 0.2
) -> Optional[LLM]:
    """
    Returns an initialized CrewAI LLM instance integrated via LiteLLM.
    Primary Provider: GroqCloud (via LiteLLM).
    """
    groq_key = os.getenv("GROQ_API_KEY")
    default_provider = (provider or os.getenv("DEFAULT_LLM_PROVIDER") or "groq").lower()

    # 1. Primary: GroqCloud
    if default_provider == "groq" or (not provider and groq_key):
        if groq_key and not groq_key.startswith("gsk_your_groq_api_key"):
            try:
                model_name = model or os.getenv("GROQ_MODEL") or "openai/gpt-oss-120b"
                if model_name.startswith("groq/"):
                    model_name = model_name[5:]

                os.environ["GROQ_API_KEY"] = groq_key
                return LLM(
                    model=f"groq/{model_name}",
                    api_key=groq_key,
                    temperature=temperature,
                )
            except Exception as e:
                logger.error(f"GroqCloud LLM initialization failed: {e}")

    # 2. Fallback: Google Gemini
    gemini_key = os.getenv("GEMINI_API_KEY")
    if (default_provider == "gemini" or not provider) and gemini_key:
        if not gemini_key.startswith("AIzaSy_your_gemini"):
            try:
                model_name = model or os.getenv("GEMINI_MODEL") or "gemini-1.5-pro"
                return LLM(
                    model=f"gemini/{model_name}",
                    api_key=gemini_key,
                    temperature=temperature,
                )
            except Exception as e:
                logger.warning(f"Gemini LLM initialization failed: {e}")

    # 3. Fallback: OpenRouter
    openrouter_key = os.getenv("OPENROUTER_API_KEY")
    if (default_provider == "openrouter" or not provider) and openrouter_key:
        if not openrouter_key.startswith("sk-or-v1"):
            try:
                model_name = model or os.getenv("OPENROUTER_MODEL") or "anthropic/claude-3.5-sonnet"
                return LLM(
                    model=f"openrouter/{model_name}",
                    api_key=openrouter_key,
                    temperature=temperature,
                )
            except Exception as e:
                logger.warning(f"OpenRouter LLM initialization failed: {e}")

    return None


def execute_with_retry(func: Callable, max_retries: int = 3, initial_delay: float = 1.0) -> Any:
    """
    Executes a function with exponential backoff on HTTP 429 rate limits and transient connection errors.
    """
    delay = initial_delay
    last_exception = None

    for attempt in range(1, max_retries + 1):
        try:
            return func()
        except Exception as exc:
            err_str = str(exc).lower()
            last_exception = exc
            is_rate_limit = "429" in err_str or "rate limit" in err_str or "ratelimit" in err_str
            is_transient = "timeout" in err_str or "connection" in err_str or "503" in err_str

            if (is_rate_limit or is_transient) and attempt < max_retries:
                sleep_time = delay * (2 ** (attempt - 1))
                logger.warning(
                    f"[GroqCloud] Rate-limit/transient error on attempt {attempt}/{max_retries}: {exc}. "
                    f"Retrying in {sleep_time:.1f}s..."
                )
                time.sleep(sleep_time)
            else:
                raise exc

    raise last_exception
