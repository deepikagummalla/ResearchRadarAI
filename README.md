# ResearchRadar AI

**Discover Research. Understand Innovation.**

ResearchRadar AI is a modern, laptop-friendly web application that helps college students, engineering students, researchers, and technology enthusiasts discover real academic research papers and understand complex scientific ideas using Google Gemini AI.

---

## Features

- **Real Research Discovery (arXiv API + Optional Semantic Scholar)**
  - Search papers by keyword, method, or author.
  - Browse recent preprints across Artificial Intelligence, Computer Science, Cybersecurity, Robotics, Science, and Healthcare.
  - Filter by suggested arXiv subject codes (`cs.AI`, `cs.LG`, `cs.CV`, `cs.CR`, `cs.RO`, `cs.CL`, `physics`, `q-bio`).
  - Sort by newest submitted date, last updated date, or relevance.
  - Open original paper pages and PDF links directly.
- **Understand This Research (Google Gemini)**
  - Generates a structured, beginner-friendly 9-section breakdown based strictly on the paper's real title and abstract:
    1. Research in Simple Words
    2. Problem Being Solved
    3. How It Works
    4. Key Findings
    5. Real-World Applications
    6. Limitations & Uncertainties
    7. Why Students Should Care
    8. Five Important Takeaways
    9. Beginner Glossary
  - Clearly notes that explanations are derived from the abstract rather than the full paper.
- **Quick Research Summary**
  - One-sentence summary, five key points, main problem, proposed solution, important terminology, and potential applications.
- **AI Research Assistant**
  - Session-scoped chat interface grounded in the selected paper's actual metadata and abstract, complete with suggested questions.
- **Saved Research**
  - Save and remove papers, persisted locally using `localStorage`, retaining title, authors, abstract, publication date, and original URL.
- **Honest Error Handling**
  - Never fabricates papers, citations, metrics, or AI responses.
  - If `GEMINI_API_KEY` is missing, AI tabs show clear setup instructions while live arXiv discovery continues to work.

---

## Technology Stack

- **Frontend:** React, Vite, Tailwind CSS, Lucide React, Axios
- **Backend:** Python, FastAPI, Uvicorn, HTTPX, Pydantic, `python-dotenv`
- **AI:** Google Gemini API via the official `google-genai` Python SDK
- **Research Data:** arXiv API (primary), Semantic Scholar Graph API (optional)

---

## Project Structure

```
ResearchRadarAI/
  frontend/
    src/
      components/     # Sidebar, Header, ResearchCard, PaperModal, SkeletonCard, ErrorState, GeminiConfigNotice
      pages/          # DashboardPage, CategoryPage, SavedResearchPage, AboutPage
      services/       # api.js (Axios client & error normalization)
      hooks/          # useSavedResearch.js (localStorage persistence)
      utils/          # constants.js, formatters.js
      App.jsx
      main.jsx
      index.css
    index.html
    package.json
    vite.config.js
  backend/
    main.py
    config.py
    models.py
    routes/
      research.py
      ai.py
    services/
      arxiv_service.py
      semantic_scholar_service.py
      gemini_service.py
    requirements.txt
    .env.example
  README.md
```

---

## Backend API Endpoints

- `GET /api/health` — Server status and whether `GEMINI_API_KEY` is configured
- `GET /api/research/categories` — Curated categories and arXiv subject codes
- `GET /api/research/latest` — Latest research papers from arXiv
- `GET /api/research/search` — Search papers by query, category, sort order, and source (`arxiv` or `semantic_scholar`)
- `POST /api/ai/understand` — Generate the 9-section Gemini explanation
- `POST /api/ai/summarize` — Generate the Quick Research Summary
- `POST /api/ai/chat` — Ask follow-up questions about a specific paper

---

## Setup & Running Locally

### 1. Configure the Gemini API Key

1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey) and generate a Gemini API key.
2. Copy the example environment file:
   ```bash
   cd backend
   cp .env.example .env
   ```
   *(On Windows PowerShell: `Copy-Item .env.example .env`)*
3. Open `backend/.env` and add your key:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   GEMINI_MODEL=gemini-2.5-flash
   ```

> **Note:** Your API key is read exclusively by the FastAPI backend and is never exposed to the frontend. If you omit the key, live research discovery from arXiv still works normally.

### 2. Start the Backend (FastAPI)

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

The backend runs at `http://127.0.0.1:8000` (interactive API docs at `http://127.0.0.1:8000/docs`).

### 3. Start the Frontend (React + Vite)

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. Vite proxies all `/api/*` requests to `http://127.0.0.1:8000`.
