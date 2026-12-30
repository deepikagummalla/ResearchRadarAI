from typing import Literal
from pydantic import BaseModel, Field


class ResearchPaper(BaseModel):
    id: str = Field(..., min_length=1)
    title: str = Field(..., min_length=1)
    abstract: str = Field(..., min_length=1)
    authors: list[str] = Field(default_factory=list)
    published: str = ""
    updated: str = ""
    primary_category: str = ""
    category_label: str = ""
    categories: list[str] = Field(default_factory=list)
    url: str = ""
    pdf_url: str = ""
    source: str = "arXiv"


class ResearchCategory(BaseModel):
    id: str
    name: str
    description: str
    arxiv_query: str
    suggested_code: str
    group: str


class ResearchListResponse(BaseModel):
    papers: list[ResearchPaper]
    total_results: int
    start: int
    max_results: int
    source: str
    query: str | None = None
    category: str | None = None
    sort_by: str = "submittedDate"
    cached: bool = False


class GlossaryItem(BaseModel):
    term: str
    definition: str


class PaperInput(BaseModel):
    id: str | None = None
    title: str = Field(..., min_length=2, max_length=600)
    abstract: str = Field(..., min_length=10, max_length=12000)
    authors: list[str] = Field(default_factory=list)
    published: str | None = None
    primary_category: str | None = None
    url: str | None = None
    source: str | None = "arXiv"


class UnderstandResponse(BaseModel):
    simple_words: str
    problem_being_solved: str
    how_it_works: str
    key_findings: str
    real_world_applications: str
    limitations: str
    why_students_should_care: str
    five_takeaways: list[str]
    beginner_glossary: list[GlossaryItem]
    basis_note: str
    model: str


class SummarizeResponse(BaseModel):
    one_sentence_summary: str
    five_key_points: list[str]
    main_problem: str
    proposed_solution: str
    important_terminology: list[GlossaryItem]
    potential_applications: list[str]
    basis_note: str
    model: str


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(..., min_length=1, max_length=4000)


class ChatRequest(BaseModel):
    paper: PaperInput
    question: str = Field(..., min_length=1, max_length=2000)
    history: list[ChatMessage] = Field(default_factory=list)


class ChatResponse(BaseModel):
    answer: str
    basis_note: str
    model: str
