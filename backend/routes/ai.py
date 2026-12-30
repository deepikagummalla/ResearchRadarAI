from fastapi import APIRouter, HTTPException

from models import ChatRequest, ChatResponse, PaperInput, SummarizeResponse, UnderstandResponse
from services.gemini_service import (
    GeminiNotConfiguredError,
    GeminiServiceError,
    chat_about_paper,
    summarize_paper,
    understand_paper,
)

router = APIRouter(prefix="/api/ai", tags=["ai"])


def _handle_gemini_error(exc: Exception) -> HTTPException:
    if isinstance(exc, GeminiNotConfiguredError):
        return HTTPException(
            status_code=503,
            detail={
                "code": "gemini_not_configured",
                "message": str(exc),
            },
        )
    if isinstance(exc, GeminiServiceError):
        return HTTPException(
            status_code=exc.status_code,
            detail={
                "code": "gemini_error",
                "message": exc.message,
            },
        )
    return HTTPException(
        status_code=500,
        detail={
            "code": "internal_error",
            "message": "An unexpected error occurred while calling the AI service.",
        },
    )


@router.post("/understand", response_model=UnderstandResponse)
async def api_understand(paper: PaperInput) -> UnderstandResponse:
    try:
        return understand_paper(paper)
    except (GeminiNotConfiguredError, GeminiServiceError) as exc:
        raise _handle_gemini_error(exc) from exc


@router.post("/summarize", response_model=SummarizeResponse)
async def api_summarize(paper: PaperInput) -> SummarizeResponse:
    try:
        return summarize_paper(paper)
    except (GeminiNotConfiguredError, GeminiServiceError) as exc:
        raise _handle_gemini_error(exc) from exc


@router.post("/chat", response_model=ChatResponse)
async def api_chat(payload: ChatRequest) -> ChatResponse:
    try:
        return chat_about_paper(payload.paper, payload.question, payload.history)
    except (GeminiNotConfiguredError, GeminiServiceError) as exc:
        raise _handle_gemini_error(exc) from exc
