import React from 'react';
import { BookOpen, Database, KeyRound, ShieldCheck, Sparkles, CheckCircle2, AlertCircle } from 'lucide-react';

export default function AboutPage({ health, healthError }) {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <section className="rounded-3xl border border-slate-200/80 bg-white p-8 shadow-[0_1px_2px_rgba(15,30,58,0.03)]">
        <p className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-indigo-600">
          About the Platform
        </p>
        <h2 className="mt-1 font-serif text-[34px] font-semibold tracking-tight text-[#0F1E3A]">
          ResearchRadar AI
        </h2>
        <p className="mt-1 text-[15px] font-medium text-indigo-700">
          Discover Research. Understand Innovation.
        </p>
        <p className="mt-4 max-w-2xl text-[14.5px] leading-relaxed text-slate-600">
          ResearchRadar AI helps college students, engineering students, researchers, and technology enthusiasts
          discover real academic papers from arXiv (and optionally Semantic Scholar), then break down complex
          scientific abstracts into clear, educational explanations using Google Gemini.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <div
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-[13px] font-medium ${
              healthError
                ? 'border-rose-200 bg-rose-50 text-rose-700'
                : health?.gemini_configured
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-amber-200 bg-amber-50 text-amber-800'
            }`}
          >
            {healthError ? (
              <AlertCircle className="h-4 w-4" />
            ) : health?.gemini_configured ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : (
              <AlertCircle className="h-4 w-4" />
            )}
            {healthError
              ? 'Backend API unreachable'
              : health?.gemini_configured
              ? `Gemini API connected (${health.gemini_model})`
              : 'GEMINI_API_KEY not yet configured'}
          </div>
          <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-[13px] font-medium text-slate-700">
            <Database className="h-4 w-4 text-blue-600" />
            Live Sources: arXiv API &amp; Semantic Scholar
          </div>
        </div>
      </section>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
            <Sparkles className="h-5 w-5" />
          </div>
          <h3 className="text-[16px] font-bold text-[#0F1E3A]">AI Grounding Principles</h3>
          <ul className="mt-3 space-y-2 text-[13.5px] leading-relaxed text-slate-600">
            <li>• Every explanation uses the real paper title and abstract returned by the research API.</li>
            <li>• Never fabricates experimental metrics, datasets, citations, or unproven claims.</li>
            <li>• Clearly distinguishes reported findings from potential real-world applications.</li>
            <li>• Flags whenever details are missing from the abstract.</li>
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <h3 className="text-[16px] font-bold text-[#0F1E3A]">Privacy &amp; Security</h3>
          <ul className="mt-3 space-y-2 text-[13.5px] leading-relaxed text-slate-600">
            <li>• Your Gemini API key stays exclusively on the FastAPI backend via environment variables.</li>
            <li>• Saved research papers are stored locally in your browser&apos;s localStorage.</li>
            <li>• No fabricated fallback papers are ever shown when an external API fails.</li>
          </ul>
        </div>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-start gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-700">
            <KeyRound className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-[16px] font-bold text-[#0F1E3A]">
              Configuring the Gemini API Key
            </h3>
            <p className="mt-1 text-[13.5px] leading-relaxed text-slate-600">
              AI explanations, Quick Summaries, and the AI Research Assistant require a Google Gemini API key configured on the backend:
            </p>
            <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-[13.5px] text-slate-700">
              <li>Visit Google AI Studio (<a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-indigo-700 underline">aistudio.google.com/app/apikey</a>) and create an API key.</li>
              <li>Copy <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[12px]">backend/.env.example</code> to <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[12px]">backend/.env</code>.</li>
              <li>Set <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[12px]">GEMINI_API_KEY=your_actual_key</code> and restart Uvicorn.</li>
            </ol>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-start gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-[16px] font-bold text-[#0F1E3A]">Technology Stack</h3>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-slate-600">
              Frontend built with <strong>React, Vite, Tailwind CSS, Lucide Icons, and Axios</strong>.
              Backend powered by <strong>Python, FastAPI, Uvicorn, HTTPX, and the official Google Gen AI SDK</strong>.
              Research data sourced live from the <strong>arXiv API</strong> (and optional Semantic Scholar API).
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
