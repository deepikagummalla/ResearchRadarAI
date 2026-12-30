import re
import time
import xml.etree.ElementTree as ET
from typing import Any
from urllib.parse import quote_plus

import httpx

from config import settings
from models import ResearchCategory, ResearchListResponse, ResearchPaper

ARXIV_API_URL = "https://export.arxiv.org/api/query"
ATOM_NS = {"atom": "http://www.w3.org/2005/Atom", "arxiv": "http://arxiv.org/schemas/atom", "opensearch": "http://a9.com/-/spec/opensearch/1.1/"}

CATEGORIES: list[ResearchCategory] = [
    ResearchCategory(
        id="ai",
        name="Artificial Intelligence",
        description="Foundation models, reasoning, agents, machine learning, and NLP breakthroughs.",
        arxiv_query="cat:cs.AI OR cat:cs.LG OR cat:cs.CL",
        suggested_code="cs.AI",
        group="sidebar",
    ),
    ResearchCategory(
        id="cs",
        name="Computer Science",
        description="Computer vision, systems, algorithms, software engineering, and distributed computing.",
        arxiv_query="cat:cs.CV OR cat:cs.SE OR cat:cs.DS OR cat:cs.DC",
        suggested_code="cs.CV",
        group="sidebar",
    ),
    ResearchCategory(
        id="cybersecurity",
        name="Cybersecurity",
        description="Cryptography, privacy, adversarial robustness, network defense, and software security.",
        arxiv_query="cat:cs.CR",
        suggested_code="cs.CR",
        group="sidebar",
    ),
    ResearchCategory(
        id="robotics",
        name="Robotics",
        description="Autonomous systems, manipulation, locomotion, SLAM, and embodied intelligence.",
        arxiv_query="cat:cs.RO",
        suggested_code="cs.RO",
        group="sidebar",
    ),
    ResearchCategory(
        id="science",
        name="Science",
        description="Physics, quantum computing, condensed matter, astrophysics, and mathematical sciences.",
        arxiv_query="cat:physics.* OR cat:quant-ph OR cat:astro-ph.* OR cat:cond-mat.*",
        suggested_code="physics",
        group="sidebar",
    ),
    ResearchCategory(
        id="healthcare",
        name="Healthcare",
        description="Quantitative biology, bioinformatics, computational medicine, and genomics.",
        arxiv_query="cat:q-bio.*",
        suggested_code="q-bio",
        group="sidebar",
    ),
    # Direct suggested arXiv code entries for fine-grained filtering
    ResearchCategory(
        id="cs.AI",
        name="Artificial Intelligence (cs.AI)",
        description="Core AI research including planning, reasoning, and multi-agent systems.",
        arxiv_query="cat:cs.AI",
        suggested_code="cs.AI",
        group="code",
    ),
    ResearchCategory(
        id="cs.LG",
        name="Machine Learning (cs.LG)",
        description="Deep learning, optimization, reinforcement learning, and statistical learning.",
        arxiv_query="cat:cs.LG",
        suggested_code="cs.LG",
        group="code",
    ),
    ResearchCategory(
        id="cs.CV",
        name="Computer Vision (cs.CV)",
        description="Image recognition, multimodal vision, video understanding, and 3D reconstruction.",
        arxiv_query="cat:cs.CV",
        suggested_code="cs.CV",
        group="code",
    ),
    ResearchCategory(
        id="cs.CR",
        name="Cryptography & Security (cs.CR)",
        description="Security protocols, privacy-preserving systems, and vulnerability research.",
        arxiv_query="cat:cs.CR",
        suggested_code="cs.CR",
        group="code",
    ),
    ResearchCategory(
        id="cs.RO",
        name="Robotics (cs.RO)",
        description="Control theory, robotic perception, navigation, and human-robot interaction.",
        arxiv_query="cat:cs.RO",
        suggested_code="cs.RO",
        group="code",
    ),
    ResearchCategory(
        id="cs.CL",
        name="Computation & Language (cs.CL)",
        description="Natural language processing, large language models, translation, and retrieval.",
        arxiv_query="cat:cs.CL",
        suggested_code="cs.CL",
        group="code",
    ),
    ResearchCategory(
        id="physics",
        name="Physics (physics)",
        description="Applied, computational, and fundamental physics research preprints.",
        arxiv_query="cat:physics.*",
        suggested_code="physics",
        group="code",
    ),
    ResearchCategory(
        id="q-bio",
        name="Quantitative Biology (q-bio)",
        description="Computational biology, neuroscience, genomics, and biomedical modeling.",
        arxiv_query="cat:q-bio.*",
        suggested_code="q-bio",
        group="code",
    ),
]

CATEGORY_MAP: dict[str, ResearchCategory] = {c.id.lower(): c for c in CATEGORIES}

CODE_TO_LABEL: dict[str, str] = {
    "cs.AI": "Artificial Intelligence",
    "cs.LG": "Machine Learning",
    "cs.CL": "NLP & Language",
    "cs.CV": "Computer Vision",
    "cs.CR": "Cybersecurity",
    "cs.RO": "Robotics",
    "cs.SE": "Software Engineering",
    "cs.DS": "Algorithms",
    "cs.DC": "Distributed Systems",
    "cs.HC": "Human-Computer Interaction",
    "cs.NE": "Neural & Evolutionary",
    "cs.IR": "Information Retrieval",
    "stat.ML": "Machine Learning",
    "quant-ph": "Quantum Physics",
}

DEFAULT_DISCOVER_QUERY = "cat:cs.AI OR cat:cs.LG OR cat:cs.CV OR cat:cs.CL OR cat:cs.CR OR cat:cs.RO OR cat:q-bio.*"

# Simple in-memory TTL cache to avoid hammering arXiv API
_CACHE: dict[str, tuple[float, ResearchListResponse]] = {}
_CACHE_TTL_SECONDS = 300  # 5 minutes


def _clean_text(text: str | None) -> str:
    if not text:
        return ""
    return re.sub(r"\s+", " ", text).strip()


def _label_for_category(code: str) -> str:
    if not code:
        return "Research"
    if code in CODE_TO_LABEL:
        return CODE_TO_LABEL[code]
    prefix = code.split(".")[0]
    if prefix == "q-bio":
        return "Healthcare & Bio"
    if prefix in {"physics", "hep-th", "hep-ph", "hep-ex", "cond-mat", "astro-ph", "gr-qc", "nucl-th"}:
        return "Science & Physics"
    if prefix == "math":
        return "Mathematics"
    if prefix == "stat":
        return "Statistics"
    if prefix == "eess":
        return "Engineering"
    if prefix == "cs":
        return "Computer Science"
    return code


def _sanitize_search_term(query: str) -> str:
    cleaned = re.sub(r"[^\w\s\-\.\+:]", " ", query).strip()
    cleaned = re.sub(r"\s+", " ", cleaned)
    return cleaned


def _build_arxiv_search_query(query: str | None, category: str | None) -> str:
    parts: list[str] = []

    if category and category.lower() not in {"all", "discover", "latest"}:
        cat_obj = CATEGORY_MAP.get(category.lower())
        if cat_obj:
            parts.append(f"({cat_obj.arxiv_query})")
        else:
            safe_cat = re.sub(r"[^a-zA-Z0-9\.\-\*]", "", category)
            if safe_cat:
                parts.append(f"(cat:{safe_cat})")

    if query and query.strip():
        sanitized = _sanitize_search_term(query)
        tokens = [t for t in sanitized.split(" ") if t]
        if tokens:
            if len(tokens) == 1:
                parts.append(f"all:{tokens[0]}")
            else:
                phrase = " ".join(tokens)
                and_clause = " AND ".join(f"all:{t}" for t in tokens[:6])
                parts.append(f'(all:"{phrase}" OR ({and_clause}))')

    if not parts:
        return DEFAULT_DISCOVER_QUERY

    return " AND ".join(parts)


def _parse_arxiv_feed(xml_text: str) -> tuple[list[ResearchPaper], int]:
    root = ET.fromstring(xml_text)

    total_el = root.find("opensearch:totalResults", ATOM_NS)
    total_results = 0
    if total_el is not None and total_el.text:
        try:
            total_results = int(total_el.text.strip())
        except ValueError:
            total_results = 0

    papers: list[ResearchPaper] = []
    for entry in root.findall("atom:entry", ATOM_NS):
        raw_id = _clean_text(entry.findtext("atom:id", default="", namespaces=ATOM_NS))
        title = _clean_text(entry.findtext("atom:title", default="", namespaces=ATOM_NS))
        abstract = _clean_text(entry.findtext("atom:summary", default="", namespaces=ATOM_NS))

        # Skip malformed error entries returned by arXiv
        if not raw_id or not title or title.lower() == "error":
            continue

        authors = []
        for author_el in entry.findall("atom:author", ATOM_NS):
            name = _clean_text(author_el.findtext("atom:name", default="", namespaces=ATOM_NS))
            if name:
                authors.append(name)

        published = _clean_text(entry.findtext("atom:published", default="", namespaces=ATOM_NS))
        updated = _clean_text(entry.findtext("atom:updated", default="", namespaces=ATOM_NS))

        primary_el = entry.find("arxiv:primary_category", ATOM_NS)
        primary_category = primary_el.attrib.get("term", "").strip() if primary_el is not None else ""

        categories: list[str] = []
        for cat_el in entry.findall("atom:category", ATOM_NS):
            term = cat_el.attrib.get("term", "").strip()
            if term and term not in categories:
                categories.append(term)

        if not primary_category and categories:
            primary_category = categories[0]

        abs_url = raw_id.replace("http://", "https://")
        pdf_url = ""
        for link_el in entry.findall("atom:link", ATOM_NS):
            href = link_el.attrib.get("href", "").strip()
            rel = link_el.attrib.get("rel", "").strip()
            link_type = link_el.attrib.get("type", "").strip()
            link_title = link_el.attrib.get("title", "").strip()
            if rel == "alternate" and href:
                abs_url = href.replace("http://", "https://")
            elif (link_title == "pdf" or link_type == "application/pdf") and href:
                pdf_url = href.replace("http://", "https://")

        if not pdf_url and "arxiv.org/abs/" in abs_url:
            pdf_url = abs_url.replace("/abs/", "/pdf/")

        short_id = raw_id.split("/abs/")[-1] if "/abs/" in raw_id else raw_id

        papers.append(
            ResearchPaper(
                id=short_id,
                title=title,
                abstract=abstract or "No abstract provided by arXiv.",
                authors=authors,
                published=published,
                updated=updated,
                primary_category=primary_category,
                category_label=_label_for_category(primary_category),
                categories=categories,
                url=abs_url,
                pdf_url=pdf_url,
                source="arXiv",
            )
        )

    if total_results < len(papers):
        total_results = len(papers)

    return papers, total_results


class ArxivServiceError(Exception):
    def __init__(self, message: str, status_code: int = 502):
        super().__init__(message)
        self.message = message
        self.status_code = status_code


def get_categories() -> list[ResearchCategory]:
    return CATEGORIES


async def fetch_arxiv_papers(
    query: str | None = None,
    category: str | None = None,
    sort_by: str = "submittedDate",
    sort_order: str = "descending",
    start: int = 0,
    max_results: int = 12,
    refresh: bool = False,
) -> ResearchListResponse:
    allowed_sorts = {"submittedDate", "lastUpdatedDate", "relevance"}
    safe_sort = sort_by if sort_by in allowed_sorts else "submittedDate"
    safe_order = sort_order if sort_order in {"ascending", "descending"} else "descending"
    safe_max = max(1, min(max_results, 30))
    safe_start = max(0, min(start, 500))

    search_expr = _build_arxiv_search_query(query, category)
    cache_key = f"{search_expr}|{safe_sort}|{safe_order}|{safe_start}|{safe_max}"

    now = time.time()
    if not refresh and cache_key in _CACHE:
        ts, cached_response = _CACHE[cache_key]
        if now - ts < _CACHE_TTL_SECONDS:
            return cached_response.model_copy(update={"cached": True})

    params = (
        f"search_query={quote_plus(search_expr)}"
        f"&start={safe_start}"
        f"&max_results={safe_max}"
        f"&sortBy={safe_sort}"
        f"&sortOrder={safe_order}"
    )
    url = f"{ARXIV_API_URL}?{params}"

    headers = {
        "User-Agent": "ResearchRadarAI/1.0 (Academic research discovery web app)",
    }

    try:
        async with httpx.AsyncClient(
            timeout=settings.arxiv_timeout_seconds,
            follow_redirects=True,
            headers=headers,
        ) as client:
            response = await client.get(url)
            response.raise_for_status()
    except httpx.TimeoutException as exc:
        raise ArxivServiceError(
            "The arXiv API timed out while fetching research papers. Please retry.",
            status_code=504,
        ) from exc
    except httpx.HTTPStatusError as exc:
        raise ArxivServiceError(
            f"The arXiv API returned HTTP {exc.response.status_code}. Please try again shortly.",
            status_code=502,
        ) from exc
    except httpx.RequestError as exc:
        raise ArxivServiceError(
            "Could not reach the arXiv API. Check your internet connection and retry.",
            status_code=502,
        ) from exc

    try:
        papers, total_results = _parse_arxiv_feed(response.text)
    except ET.ParseError as exc:
        raise ArxivServiceError(
            "Received an unexpected response format from the arXiv API.",
            status_code=502,
        ) from exc

    result = ResearchListResponse(
        papers=papers,
        total_results=total_results,
        start=safe_start,
        max_results=safe_max,
        source="arXiv",
        query=query or None,
        category=category or None,
        sort_by=safe_sort,
        cached=False,
    )

    # Keep cache bounded
    if len(_CACHE) > 64:
        oldest_key = min(_CACHE, key=lambda k: _CACHE[k][0])
        _CACHE.pop(oldest_key, None)
    _CACHE[cache_key] = (now, result)

    return result
