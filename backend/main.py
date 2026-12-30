from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from config import settings
from routes.ai import router as ai_router
from routes.research import router as research_router

app = FastAPI(
    title="ResearchRadar AI API",
    description="Backend API for ResearchRadar AI — discover real research papers and understand them with Gemini.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(research_router)
app.include_router(ai_router)


@app.get("/api/health")
async def health_check() -> dict:
    return {
        "status": "ok",
        "service": "ResearchRadar AI",
        "gemini_configured": settings.gemini_configured,
        "gemini_model": settings.gemini_model,
        "sources": ["arXiv", "Semantic Scholar (optional)"],
    }


@app.get("/")
async def root() -> dict:
    return {
        "name": "ResearchRadar AI API",
        "tagline": "Discover Research. Understand Innovation.",
        "docs": "/docs",
        "health": "/api/health",
    }
