import React, { useState } from 'react';
import { RefreshCw, Search, SlidersHorizontal, Loader2, X } from 'lucide-react';
import { ARXIV_CODE_CHIPS, CATEGORY_META_BY_ID } from '../utils/constants';
import ResearchCard from '../components/ResearchCard';
import SkeletonGrid from '../components/SkeletonCard';
import ErrorState from '../components/ErrorState';

export default function CategoryPage({
  title,
  categoryId,
  searchQuery,
  source,
  sortBy,
  papers,
  totalResults,
  loading,
  loadingMore,
  error,
  onSearchChange,
  onCategoryChange,
  onSourceChange,
  onSortChange,
  onRetry,
  onLoadMore,
  isSaved,
  onToggleSave,
  onOpenPaper,
}) {
  const [localQuery, setLocalQuery] = useState(searchQuery || '');
  const meta = CATEGORY_META_BY_ID[categoryId];

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearchChange(localQuery.trim());
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_2px_rgba(15,30,58,0.03)]">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-indigo-600">
              {source === 'semantic_scholar' ? 'Semantic Scholar' : 'arXiv Live Feed'}
            </p>
            <h2 className="mt-1 font-serif text-[30px] font-semibold tracking-tight text-[#0F1E3A]">
              {title}
            </h2>
            <p className="mt-1 text-[13.5px] text-slate-500">
              {meta?.description ||
                (searchQuery
                  ? `Showing real research results matching "${searchQuery}".`
                  : 'Browse, sort, and understand recent academic papers.')}
            </p>
          </div>

          <button
            type="button"
            onClick={onRetry}
            disabled={loading}
            className="inline-flex items-center gap-1.5 self-start rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-[12.5px] font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 lg:self-auto"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {/* Search & Filters Row */}
        <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center">
          <form onSubmit={handleSubmit} className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={localQuery}
              onChange={(e) => setLocalQuery(e.target.value)}
              placeholder="Refine by keyword, method, or author..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/80 py-2.5 pl-10 pr-24 text-[13.5px] text-[#0F1E3A] placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
            />
            {localQuery && (
              <button
                type="button"
                onClick={() => {
                  setLocalQuery('');
                  onSearchChange('');
                }}
                className="absolute right-16 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600"
                aria-label="Clear filter"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-lg bg-[#0F1E3A] px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-indigo-700"
            >
              Search
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 text-[12px] font-medium text-slate-500">
              <SlidersHorizontal className="h-3.5 w-3.5" />
            </div>
            <select
              value={source}
              onChange={(e) => onSourceChange(e.target.value)}
              aria-label="Data source"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-[13px] font-medium text-slate-700 focus:border-indigo-400 focus:outline-none"
            >
              <option value="arxiv">Source: arXiv</option>
              <option value="semantic_scholar">Source: Semantic Scholar</option>
            </select>
            {source === 'arxiv' && (
              <select
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value)}
                aria-label="Sort papers"
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-[13px] font-medium text-slate-700 focus:border-indigo-400 focus:outline-none"
              >
                <option value="submittedDate">Sort: Newest Submitted</option>
                <option value="lastUpdatedDate">Sort: Recently Updated</option>
                <option value="relevance">Sort: Relevance</option>
              </select>
            )}
          </div>
        </div>

        {/* Fine-grained arXiv Code Chips */}
        {source === 'arxiv' && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {ARXIV_CODE_CHIPS.map((chip) => {
              const active = categoryId === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => onCategoryChange(chip.id)}
                  className={`rounded-lg border px-2.5 py-1 text-[11.5px] font-mono font-medium transition ${
                    active
                      ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-white'
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Count Row */}
      {!loading && !error && papers.length > 0 && (
        <div className="flex items-center justify-between text-[13px] text-slate-500">
          <span>
            Showing <strong className="text-[#0F1E3A]">{papers.length}</strong> of{' '}
            <strong className="text-[#0F1E3A]">{totalResults.toLocaleString()}</strong> papers
          </span>
        </div>
      )}

      {/* States */}
      {loading && <SkeletonGrid count={6} />}

      {!loading && error && (
        <ErrorState
          title="Could not fetch research papers"
          message={error.message}
          onRetry={onRetry}
        />
      )}

      {!loading && !error && papers.length === 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center">
          <Search className="mx-auto mb-3 h-8 w-8 text-slate-300" />
          <h3 className="text-[16px] font-semibold text-[#0F1E3A]">No matching papers found</h3>
          <p className="mt-1 text-[13.5px] text-slate-500">
            Try broadening your search keywords or selecting a different category.
          </p>
        </div>
      )}

      {!loading && !error && papers.length > 0 && (
        <>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {papers.map((paper) => (
              <ResearchCard
                key={paper.id}
                paper={paper}
                isSaved={isSaved(paper.id)}
                onToggleSave={onToggleSave}
                onOpenPaper={onOpenPaper}
              />
            ))}
          </div>

          {papers.length < totalResults && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={onLoadMore}
                disabled={loadingMore}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-2.5 text-[13.5px] font-semibold text-[#0F1E3A] shadow-xs transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 disabled:opacity-60"
              >
                {loadingMore && <Loader2 className="h-4 w-4 animate-spin" />}
                {loadingMore ? 'Loading more papers...' : 'Load More Papers'}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
