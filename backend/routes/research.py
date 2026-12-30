from fastapi import APIRouter, HTTPException, Query

from models import ResearchCategory, ResearchListResponse
from services.arxiv_service import ArxivServiceError, fetch_arxiv_papers, get_categories
from services.semantic_scholar_service import SemanticScholarError, search_semantic_scholar

router = APIRouter(prefix="/api/research", tags=["research"])


@router.get("/categories", response_model=list[ResearchCategory])
async def list_categories() -> list[ResearchCategory]:
    return get_categories()


@router.get("/latest", response_model=ResearchListResponse)
async def get_latest_research(
    category: str | None = Query(default="all", description="Category id or arXiv category code"),
    max_results: int = Query(default=12, ge=1, le=30),
    start: int = Query(default=0, ge=0, le=500),
    refresh: bool = Query(default=False),
) -> ResearchListResponse:
    try:
        return await fetch_arxiv_papers(
            query=None,
            category=category,
            sort_by="submittedDate",
            sort_order="descending",
            start=start,
            max_results=max_results,
            refresh=refresh,
        )
    except ArxivServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc


@router.get("/search", response_model=ResearchListResponse)
async def search_research(
    q: str = Query(default="", max_length=300, description="Search keywords"),
    category: str | None = Query(default="all", description="Category id or arXiv category code"),
    sort_by: str = Query(default="submittedDate", pattern="^(submittedDate|lastUpdatedDate|relevance)$"),
    sort_order: str = Query(default="descending", pattern="^(ascending|descending)$"),
    max_results: int = Query(default=12, ge=1, le=30),
    start: int = Query(default=0, ge=0, le=500),
    source: str = Query(default="arxiv", pattern="^(arxiv|semantic_scholar)$"),
    refresh: bool = Query(default=False),
) -> ResearchListResponse:
    if source == "semantic_scholar":
        try:
            return await search_semantic_scholar(
                query=q,
                start=start,
                max_results=max_results,
            )
        except SemanticScholarError as exc:
            raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc

    try:
        return await fetch_arxiv_papers(
            query=q.strip() or None,
            category=category,
            sort_by=sort_by,
            sort_order=sort_order,
            start=start,
            max_results=max_results,
            refresh=refresh,
        )
    except ArxivServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc
