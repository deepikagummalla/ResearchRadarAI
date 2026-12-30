import React, { useState } from 'react';
import {
  ArrowRight,
  Compass,
  Flame,
  RefreshCw,
  Search,
  Sparkles,
  Star,
} from 'lucide-react';
import {
  ARXIV_CODE_CHIPS,
  CATEGORY_CARDS,
  TRENDING_TOPICS,
} from '../utils/constants';
import ResearchCard from '../components/ResearchCard';
import SkeletonGrid from '../components/SkeletonCard';
import ErrorState from '../components/ErrorState';
import { formatDate, formatAuthors } from '../utils/formatters';

export default function DashboardPage({
  latestPapers,
  loading,
  error,
  onRetry,
  onSearch,
  onSelectCategory,
  isSaved,
  onToggleSave,
  onOpenPaper,
}) {
  const [heroQuery, setHeroQuery] = useState('');
  const [heroSource, setHeroSource] = useState('arxiv');

  const handleHeroSubmit = (e) => {
    e.preventDefault();
    onSearch(heroQuery.trim(), 'all', heroSource);
  };

  // Derive Editor's Picks strictly from the real fetched papers (no fabricated data!)
  const editorsPicks = latestPapers.slice(0, 2);
  const feedPapers = latestPapers.slice(0, 9);

  return (
    <div className="space-y-10">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-7 shadow-[0_1px_3px_rgba(15,30,58,0.04)] md:p-10">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-indigo-50/90 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-24 h-64 w-64 rounded-full bg-blue-50/80 blur-3xl" />

        <div className="relative max-w-3xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-200/70 bg-indigo-50/70 px-3 py-1 text-[12px] font-semibold text-indigo-700">
            <Sparkles className="h-3.5 w-3.5" />
            Live arXiv Research Discovery · Powered by Gemini AI
          </div>

          <h2 className="font-serif text-[34px] font-semibold leading-[1.15] tracking-tight text-[#0F1E3A] md:text-[42px]">
            Knowledge begins with curiosity.
          </h2>
          <p className="mt-3 max-w-2xl text-[15.5px] leading-relaxed text-slate-600">
            Discover the latest research and understand the ideas changing our world.
          </p>

          {/* Prominent Search Box */}
          <form onSubmit={handleHeroSubmit} className="mt-6">
            <div className="flex flex-col gap-2.5 rounded-2xl border border-slate-200 bg-slate-50/70 p-2 shadow-xs focus-within:border-indigo-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-indigo-500/10 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={heroQuery}
                  onChange={(e) => setHeroQuery(e.target.value)}
                  placeholder="Search AI agents, quantum error correction, robotics, CRISPR..."
                  className="w-full bg-transparent py-2.5 pl-11 pr-3 text-[14.5px] text-[#0F1E3A] placeholder:text-slate-400 focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={heroSource}
                  onChange={(e) => setHeroSource(e.target.value)}
                  aria-label="Research data source"
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-[13px] font-medium text-slate-700 focus:border-indigo-400 focus:outline-none"
                >
                  <option value="arxiv">arXiv</option>
                  <option value="semantic_scholar">Semantic Scholar</option>
                </select>

                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F1E3A] px-5 py-2.5 text-[13.5px] font-semibold text-white transition hover:bg-indigo-700"
                >
                  Discover
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </form>

          {/* Trending Topics */}
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-slate-500">
              <Flame className="h-3.5 w-3.5 text-purple-600" />
              Trending Topics:
            </span>
            {TRENDING_TOPICS.slice(0, 6).map((topic) => (
              <button
                key={topic.label}
                type="button"
                onClick={() => onSearch(topic.query, 'all', 'arxiv')}
                className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[12px] font-medium text-slate-600 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
              >
                {topic.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Research Category Cards */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-[19px] font-bold tracking-tight text-[#0F1E3A]">
              Explore Research Categories
            </h3>
            <p className="text-[13px] text-slate-500">
              Jump straight into the latest peer-submitted preprints by discipline.
            </p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {CATEGORY_CARDS.map((cat) => {
            const Icon = cat.icon;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                className="group flex items-start gap-4 rounded-2xl border border-slate-200/85 bg-white p-4.5 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-[0_8px_24px_-12px_rgba(15,30,58,0.12)]"
              >
                <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${cat.accent}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-[14.5px] font-bold text-[#0F1E3A] group-hover:text-indigo-700">
                      {cat.title}
                    </h4>
                    <ArrowRight className="h-4 w-4 shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-indigo-500" />
                  </div>
                  <p className="mt-0.5 font-mono text-[11px] font-medium text-slate-400">
                    {cat.code}
                  </p>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-slate-500">
                    {cat.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Editor's Picks (derived from real live papers) */}
      {!loading && !error && editorsPicks.length > 0 && (
        <section>
          <div className="mb-4 flex items-center gap-2">
            <Star className="h-5 w-5 text-indigo-600" />
            <h3 className="text-[19px] font-bold tracking-tight text-[#0F1E3A]">
              Editor&apos;s Picks
            </h3>
            <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
              Latest from arXiv
            </span>
          </div>
          <div className="grid gap-5 lg:grid-cols-2">
            {editorsPicks.map((paper) => (
              <div
                key={`pick-${paper.id}`}
                className="flex flex-col rounded-2xl border border-indigo-100 bg-gradient-to-br from-white to-indigo-50/40 p-6 shadow-[0_1px_3px_rgba(15,30,58,0.04)]"
              >
                <div className="mb-2.5 flex items-center justify-between gap-2 text-[11.5px]">
                  <span className="rounded-full bg-white px-2.5 py-0.5 font-semibold text-indigo-700 ring-1 ring-indigo-200/70">
                    {paper.category_label || paper.primary_category}
                  </span>
                  <span className="font-medium text-slate-500">{formatDate(paper.published)}</span>
                </div>
                <h4 className="font-serif text-[20px] font-semibold leading-snug text-[#0F1E3A]">
                  <button
                    type="button"
                    onClick={() => onOpenPaper(paper, 'understand')}
                    className="text-left hover:text-indigo-700"
                  >
                    {paper.title}
                  </button>
                </h4>
                <p className="mt-1.5 text-[12.5px] text-slate-500">
                  {formatAuthors(paper.authors, 4)}
                </p>
                <p className="mt-3 flex-1 text-[13.5px] leading-relaxed text-slate-600 line-clamp-3">
                  {paper.abstract}
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onOpenPaper(paper, 'understand')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-[12.5px] font-semibold text-white transition hover:bg-indigo-700"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Understand This Research
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenPaper(paper, 'chat')}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-[12.5px] font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    Ask AI Tutor
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Latest Research Grid */}
      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-2 text-[19px] font-bold tracking-tight text-[#0F1E3A]">
              <Compass className="h-5 w-5 text-blue-600" />
              Latest Research
            </h3>
            <p className="text-[13px] text-slate-500">
              Real-time preprints fetched directly from the arXiv API.
            </p>
          </div>
          <button
            type="button"
            onClick={onRetry}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-[12.5px] font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh Feed
          </button>
        </div>

        {loading && <SkeletonGrid count={6} />}

        {!loading && error && (
          <ErrorState
            title="Unable to load latest research from arXiv"
            message={error.message}
            onRetry={onRetry}
          />
        )}

        {!loading && !error && feedPapers.length > 0 && (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {feedPapers.map((paper) => (
              <ResearchCard
                key={paper.id}
                paper={paper}
                isSaved={isSaved(paper.id)}
                onToggleSave={onToggleSave}
                onOpenPaper={onOpenPaper}
              />
            ))}
          </div>
        )}
      </section>

      {/* Suggested arXiv Categories Bar */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h3 className="text-[16px] font-bold text-[#0F1E3A]">
              Browse by arXiv Subject Code
            </h3>
            <p className="text-[13px] text-slate-500">
              Filter directly using official arXiv taxonomy identifiers.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {ARXIV_CODE_CHIPS.map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => onSearch('', chip.id, 'arxiv')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-2 text-[12.5px] font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
              >
                <span className="font-mono text-[11.5px] font-semibold text-indigo-600">
                  {chip.label}
                </span>
                <span className="hidden sm:inline text-slate-500">· {chip.name}</span>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
