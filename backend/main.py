import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.core.config import get_settings
from app.core.database import connect_db, disconnect_db
from app.api.v1 import api_v1_router

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Manage startup and shutdown events."""
    await connect_db()
    yield
    await disconnect_db()


app = FastAPI(
    title="AI Product Manager Copilot - Backend API",
    description=(
        "Intelligent feedback ingestion, sentiment classification, "
        "theme clustering, PRD generation, and roadmap planning platform.\n\n"
        "**Week 1-2 Deliverables implemented:**\n"
        "- Customer feedback CSV upload & preprocessing (`/api/v1/feedback/upload-csv`)\n"
        "- Multi-filter feedback retrieval (`/api/v1/feedback`)\n"
        "- Single-text cleaning & categorization pipeline (`/api/v1/feedback/clean-and-preprocess`)\n"
        "- AI sentiment & theme extraction (`/api/v1/ai/*`)\n"
        "- MongoDB Atlas persistence (when `MONGODB_URI` is configured)"
    ),
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS + ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(api_v1_router)


@app.get("/", tags=["Health"])
def read_root():
    return {
        "project": "AI Product Manager Copilot",
        "team": "Infosys Springboard Team 2",
        "status": "online",
        "documentation": "/docs",
        "modules": {
            "module_1": {"name": "Auth & Workspace", "status": "active"},
            "module_2": {"name": "Feedback Ingestion", "status": "active"},
            "module_4": {
                "name": "Feedback Classification and Theme Extraction",
                "owner": "Abhranil Dutta",
                "status": "active",
            },
        },
        "endpoints": {
            "feedback_upload": "/api/v1/feedback/upload-csv",
            "feedback_list": "/api/v1/feedback",
            "feedback_preprocess": "/api/v1/feedback/clean-and-preprocess",
            "feedback_delete": "/api/v1/feedback/{feedback_id}",
            "ai_classify": "/api/v1/ai/feedback/classify",
            "ai_themes": "/api/v1/ai/themes/extract",
            "db_status": "/api/v1/feedback/db-status",
        },
    }


@app.get("/health", tags=["Health"])
def health_check():
    return {"status": "healthy"}


if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host=settings.BACKEND_HOST,
        port=settings.BACKEND_PORT,
        reload=True,
    )
