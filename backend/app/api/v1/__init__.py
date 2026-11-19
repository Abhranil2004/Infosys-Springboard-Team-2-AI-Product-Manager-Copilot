from fastapi import APIRouter
from app.api.v1.ai import router as ai_router
from app.api.v1.ingestion import router as ingestion_router
from app.api.v1.auth import router as auth_router
from app.api.v1.proposals import router as proposals_router
from app.api.v1.pipeline import router as pipeline_router
from app.api.v1.agents import router as agents_router

api_v1_router = APIRouter(prefix="/api/v1")

@api_v1_router.get("/health", tags=["Health"])
def health_status():
    return {"status": "healthy", "service": "AI Product Manager Copilot API v1"}

api_v1_router.include_router(auth_router)
api_v1_router.include_router(ai_router)
api_v1_router.include_router(agents_router)
api_v1_router.include_router(ingestion_router)
api_v1_router.include_router(proposals_router)
api_v1_router.include_router(pipeline_router)

__all__ = ["api_v1_router"]
