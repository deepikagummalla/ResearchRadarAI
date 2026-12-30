import json
import re
from typing import Any

from google import genai
from google.genai import types

from config import settings
from models import (
    ChatMessage,
    ChatResponse,
    GlossaryItem,
    PaperInput,
    SummarizeResponse,
    UnderstandResponse,
)

BASIS_NOTE = (
    "This AI explanation is based solely on the paper's title and abstract provided by the research source, "
    "not the full paper text. Always consult the original paper for complete methodology, proofs, and experimental details."
)


class GeminiNotConfiguredError(Exception):
    pass


class GeminiServiceError(Exception):
    def __init__(self, message: str, status_code: int = 502):
        super().__init__(message)
        self.message = message
        self.status_code = status_code


def _get_client() -> genai.Client:
    if not settings.gemini_configured:
        raise GeminiNotConfiguredError(
            "GEMINI_API_KEY is not configured on the backend. Add it to backend/.env and restart the server to enable AI features."
        )
    return genai.Client(api_key=settings.gemini_api_key)


def _format_paper_context(paper: PaperInput) -> str:
    authors_str = ", ".join(paper.authors[:15]) if paper.authors else "Not listed"
    if len(paper.authors) > 15:
        authors_str += f" (and {len(paper.authors) - 15} more)"
    return (
        f"Title: {paper.title}\n"
        f"Authors: {authors_str}\n"
        f"Published: {paper.published or 'Not specified'}\n"
        f"Category: {paper.primary_category or 'Not specified'}\n"
        f"Source: {paper.source or 'arXiv'}\n"
        f"URL: {paper.url or 'Not specified'}\n"
        f"Abstract:\n{paper.abstract}"
    )


def _extract_json(text: str) -> dict[str, Any]:
    cleaned = text.strip()
    if cleaned.startswith("```"):
        cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
        cleaned = re.sub(r"\s*```$", "", cleaned)
    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        match = re.search(r"\{.*\}", cleaned, re.DOTALL)
        if match:
            return json.loads(match.group(0))
        raise GeminiServiceError("Gemini returned an unexpected response format. Please retry.")


def _normalize_glossary(items: Any) -> list[GlossaryItem]:
    result: list[GlossaryItem] = []
    if not isinstance(items, list):
        return result
    for item in items:
        if isinstance(item, dict) and item.get("term") and item.get("definition"):
            result.append(GlossaryItem(term=str(item["term"]).strip(), definition=str(item["definition"]).strip()))
    return result


def _normalize_str_list(items: Any, limit: int = 5) -> list[str]:
    if not isinstance(items, list):
        return []
    return [str(x).strip() for x in items if str(x).strip()][:limit]


def understand_paper(paper: PaperInput) -> UnderstandResponse:
    client = _get_client()
    model_name = settings.gemini_model

    system_instruction = (
        "You are ResearchRadar AI, an expert academic research tutor for college and engineering students. "
        "Your job is to explain real research papers clearly, accurately, and in beginner-friendly language.\n\n"
        "CRITICAL GROUNDING RULES:\n"
        "- Base EVERY claim strictly on the supplied title and abstract.\n"
        "- NEVER invent experimental metrics, benchmarks, sample sizes, datasets, or results not explicitly stated in the abstract.\n"
        "- Clearly distinguish findings explicitly reported in the abstract from potential future applications.\n"
        "- If a section asks for information not stated in the abstract (such as specific limitations or detailed methodology), "
        "explicitly say that the abstract does not provide that detail, and briefly note general scientific caution without inventing facts.\n"
        "- Keep tone educational, clear, concise, and free of hype.\n"
        "- Return ONLY valid JSON matching the requested schema."
    )

    prompt = f"""Analyze the following research paper (title and abstract only) and return a JSON object with these exact keys:

{{
  "simple_words": "2-4 clear sentences explaining what this research is about in language a college student can easily understand.",
  "problem_being_solved": "2-3 sentences on the real-world or scientific problem the researchers address, based on the abstract.",
  "how_it_works": "3-4 sentences explaining the methodology and technical approach without unnecessarily complicated jargon. Note clearly if implementation details are not in the abstract.",
  "key_findings": "Summarize ONLY the findings, contributions, or results actually reported in the abstract. If quantitative results are omitted, state that clearly.",
  "real_world_applications": "Describe potential real-world uses clearly framed as potential applications, not proven deployments.",
  "limitations": "State limitations explicitly mentioned in the abstract, or note that the abstract does not list specific limitations and mention general caveats of relying only on an abstract.",
  "why_students_should_care": "2-3 sentences explaining why this topic matters to college/engineering students and future tech professionals.",
  "five_takeaways": ["Concise takeaway 1", "Concise takeaway 2", "Concise takeaway 3", "Concise takeaway 4", "Concise takeaway 5"],
  "beginner_glossary": [
    {{"term": "Technical term from the abstract", "definition": "Simple, accurate 1-2 sentence explanation."}}
  ]
}}

Include 4 to 6 helpful glossary terms actually used in the paper's title or abstract.

PAPER:
{_format_paper_context(paper)}
"""

    try:
        response = client.models.generate_content(
            model=model_name,
            contents=prompt,
            config=types.GenerateContentConfig(
                system_instruction=system_instruction,
                response_mime_type="application/json",
                temperature=0.2,
            ),
        )
    except Exception as exc:
        raise GeminiServiceError(f"Gemini API request failed: {exc}") from exc

    raw_text = response.text or ""
    if not raw_text.strip():
        raise GeminiServiceError("Gemini returned an empty response. Please try again.")

    data = _extract_json(raw_text)

    return UnderstandResponse(
        simple_words=str(data.get("simple_words", "Not provided in the generated explanation.")).strip(),
        problem_being_solved=str(data.get("problem_being_solved", "Not explicitly stated in the abstract.")).strip(),
        how_it_works=str(data.get("how_it_works", "Not explicitly detailed in the abstract.")).strip(),
        key_findings=str(data.get("key_findings", "No specific findings were reported in the abstract.")).strip(),
        real_world_applications=str(data.get("real_world_applications", "Potential applications are not specified in the abstract.")).strip(),
        limitations=str(data.get("limitations", "The abstract does not explicitly list limitations.")).strip(),
        why_students_should_care=str(data.get("why_students_should_care", "Relevant to students following developments in this field.")).strip(),
        five_takeaways=_normalize_str_list(data.get("five_takeaways"), limit=5),
        beginner_glossary=_normalize_glossary(data.get("beginner_glossary")),
        basis_note=BASIS_NOTE,
        model=model_name,
    )


def summarize_paper(paper: PaperInput) -> SummarizeResponse:
    client = _get_client()
    model_name = settings.gemini_model

    system_instruction = (
        "You are ResearchRadar AI, a concise academic summarizer. "
        "Summarize ONLY what is supported by the provided title and abstract. "
        "Never fabricate experimental results, metrics, or citations. "
        "Clearly frame applications as potential. Return ONLY valid JSON."
    )

    prompt = f"""Create a Quick Research Summary for this paper as a JSON object with these exact keys:

{{
  "one_sentence_summary": "A single crisp, accurate sentence summarizing the paper.",
  "five_key_points": ["Point 1", "Point 2", "Point 3", "Point 4", "Point 5"],
  "main_problem": "The core problem addressed, as described in the abstract.",
  "proposed_solution": "The proposed method, model, framework, or study approach.",
  "important_terminology": [
    {{"term": "Key term", "definition": "Short beginner-friendly definition."}}
  ],
  "potential_applications": ["Potential application 1", "Potential application 2", "Potential application 3"]
}}

Include 3 to 5 terms in important_terminology and 3 to 4 potential applications.

PAPER:
{_format_paper_context(paper)}
"""

    try:
        response = client.models.generate_content(
            model=model_name,
            contents=prompt,
            config=types.GenerateContentConfig(
                system_instruction=system_instruction,
                response_mime_type="application/json",
                temperature=0.2,
            ),
        )
    except Exception as exc:
        raise GeminiServiceError(f"Gemini API request failed: {exc}") from exc

    raw_text = response.text or ""
    if not raw_text.strip():
        raise GeminiServiceError("Gemini returned an empty summary. Please try again.")

    data = _extract_json(raw_text)

    return SummarizeResponse(
        one_sentence_summary=str(data.get("one_sentence_summary", "")).strip(),
        five_key_points=_normalize_str_list(data.get("five_key_points"), limit=5),
        main_problem=str(data.get("main_problem", "")).strip(),
        proposed_solution=str(data.get("proposed_solution", "")).strip(),
        important_terminology=_normalize_glossary(data.get("important_terminology")),
        potential_applications=_normalize_str_list(data.get("potential_applications"), limit=5),
        basis_note=BASIS_NOTE,
        model=model_name,
    )


def chat_about_paper(paper: PaperInput, question: str, history: list[ChatMessage]) -> ChatResponse:
    client = _get_client()
    model_name = settings.gemini_model

    system_instruction = (
        "You are the ResearchRadar AI Research Assistant helping a student understand ONE specific research paper.\n\n"
        "STRICT RULES:\n"
        "1. Answer using the provided paper metadata and abstract as your source of truth.\n"
        "2. Do NOT invent experimental numbers, datasets, architectures, or claims not present in the abstract.\n"
        "3. If the student asks for something not covered in the abstract, say clearly: "
        "'The abstract does not specify this detail' — you may then offer brief general background knowledge "
        "explicitly labeled as general context (not from this paper).\n"
        "4. Keep answers clear, well-structured, educational, and approachable for college students.\n"
        "5. Use short paragraphs or bullet points for readability.\n\n"
        f"SELECTED PAPER CONTEXT:\n{_format_paper_context(paper)}"
    )

    contents: list[types.Content] = []
    # Keep last 12 turns to stay concise
    for msg in history[-12:]:
        role = "user" if msg.role == "user" else "model"
        contents.append(types.Content(role=role, parts=[types.Part.from_text(text=msg.content)]))
    contents.append(types.Content(role="user", parts=[types.Part.from_text(text=question)]))

    try:
        response = client.models.generate_content(
            model=model_name,
            contents=contents,
            config=types.GenerateContentConfig(
                system_instruction=system_instruction,
                temperature=0.3,
            ),
        )
    except Exception as exc:
        raise GeminiServiceError(f"Gemini API request failed: {exc}") from exc

    answer = (response.text or "").strip()
    if not answer:
        raise GeminiServiceError("Gemini returned an empty answer. Please try again.")

    return ChatResponse(
        answer=answer,
        basis_note="Grounded in this paper's title and abstract only.",
        model=model_name,
    )
