import httpx

from config import settings
from models import ResearchListResponse, ResearchPaper

S2_API_URL = "https://api.semanticscholar.org/graph/v1/paper/search"


class SemanticScholarError(Exception):
    def __init__(self, message: str, status_code: int = 502):
        super().__init__(message)
        self.message = message
        self.status_code = status_code


async def search_semantic_scholar(
    query: str,
    start: int = 0,
    max_results: int = 12,
) -> ResearchListResponse:
    safe_query = query.strip()
    if not safe_query:
        raise SemanticScholarError("A search query is required for Semantic Scholar.", status_code=400)

    safe_max = max(1, min(max_results, 25))
    safe_start = max(0, min(start, 200))

    headers = {"User-Agent": "ResearchRadarAI/1.0"}
    if settings.semantic_scholar_api_key:
        headers["x-api-key"] = settings.semantic_scholar_api_key

    params = {
        "query": safe_query,
        "offset": safe_start,
        "limit": safe_max,
        "fields": "paperId,title,abstract,authors,publicationDate,year,url,openAccessPdf,fieldsOfStudy",
    }

    try:
        async with httpx.AsyncClient(timeout=settings.arxiv_timeout_seconds, headers=headers) as client:
            response = await client.get(S2_API_URL, params=params)
            if response.status_code == 429:
                raise SemanticScholarError(
                    "Semantic Scholar rate limit reached. Try switching back to arXiv or retry in a minute.",
                    status_code=429,
                )
            response.raise_for_status()
    except SemanticScholarError:
        raise
    except httpx.TimeoutException as exc:
        raise SemanticScholarError(
            "Semantic Scholar API timed out. Please retry.",
            status_code=504,
        ) from exc
    except httpx.HTTPStatusError as exc:
        raise SemanticScholarError(
            f"Semantic Scholar returned HTTP {exc.response.status_code}.",
            status_code=502,
        ) from exc
    except httpx.RequestError as exc:
        raise SemanticScholarError(
            "Could not reach Semantic Scholar. Check your connection or switch to arXiv.",
            status_code=502,
        ) from exc

    payload = response.json()
    items = payload.get("data") or []
    total = int(payload.get("total") or len(items))

    papers: list[ResearchPaper] = []
    for item in items:
        title = (item.get("title") or "").strip()
        abstract = (item.get("abstract") or "").strip()
        if not title or not abstract:
            continue

        authors = [a.get("name", "").strip() for a in (item.get("authors") or []) if a.get("name")]
        fields = item.get("fieldsOfStudy") or []
        primary_cat = fields[0] if fields else "Research"
        pub_date = item.get("publicationDate") or (f"{item['year']}-01-01" if item.get("year") else "")
        oa_pdf = (item.get("openAccessPdf") or {}).get("url") or ""

        papers.append(
            ResearchPaper(
                id=f"s2:{item.get('paperId', '')}",
                title=title,
                abstract=abstract,
                authors=authors,
                published=pub_date,
                updated=pub_date,
                primary_category=primary_cat,
                category_label=primary_cat,
                categories=fields,
                url=item.get("url") or "",
                pdf_url=oa_pdf,
                source="Semantic Scholar",
            )
        )

    return ResearchListResponse(
        papers=papers,
        total_results=total,
        start=safe_start,
        max_results=safe_max,
        source="Semantic Scholar",
        query=safe_query,
        category=None,
        sort_by="relevance",
        cached=False,
    )
