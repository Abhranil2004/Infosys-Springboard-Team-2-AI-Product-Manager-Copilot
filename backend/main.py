import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import get_settings
from app.api.v1 import api_v1_router

settings = get_settings()

app = FastAPI(
    title="AI Product Manager Copilot - Backend API",
    description="Intelligent feedback clustering, sentiment analysis, PRD generation, and roadmap planning platform.",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# CORS Middleware setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS + ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API routers
app.include_router(api_v1_router)

@app.get("/", tags=["Health"])
def read_root():
    return {
        "project": "AI Product Manager Copilot",
        "team": "Infosys Springboard Team 2",
        "status": "online",
        "documentation": "/docs",
        "modules": {
            "module_4": {
                "name": "AI Feedback Analysis",
                "owner": "Abhranil Dutta",
                "status": "active",
                "endpoints": [
                    "/api/v1/ai/status",
                    "/api/v1/ai/feedback/classify",
                    "/api/v1/ai/feedback/classify-batch",
                    "/api/v1/ai/themes/extract",
                    "/api/v1/ai/themes",
                    "/api/v1/ai/themes/{theme_id}",
                    "/api/v1/ai/themes/sample-run"
                ]
            }
        }
    }

@app.get("/health", tags=["Health"])
def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host=settings.BACKEND_HOST,
        port=settings.BACKEND_PORT,
        reload=True
    )
