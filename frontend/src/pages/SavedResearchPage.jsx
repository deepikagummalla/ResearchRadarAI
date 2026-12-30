import React, { useMemo, useState } from 'react';
import { Bookmark, Search, Trash2 } from 'lucide-react';
import ResearchCard from '../components/ResearchCard';

export default function SavedResearchPage({
  savedPapers,
  onRemovePaper,
  onToggleSave,
  onOpenPaper,
  onBrowse,
}) {
  const [filter, setFilter] = useState('');

  const filtered = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return savedPapers;
    return savedPapers.filter(
      (p) =>
        p.title?.toLowerCase().includes(q) ||
        p.abstract?.toLowerCase().includes(q) ||
        (p.authors || []).some((a) => a.toLowerCase().includes(q))
    );
  }, [savedPapers, filter]);

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_2px_rgba(15,30,58,0.03)]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-indigo-600">
              Personal Reading List
            </p>
            <h2 className="mt-1 font-serif text-[30px] font-semibold tracking-tight text-[#0F1E3A]">
              Saved Research
            </h2>
            <p className="mt-1 text-[13.5px] text-slate-500">
              Stored locally in your browser. Retain titles, authors, abstracts, dates, and original paper links.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-indigo-50 px-3.5 py-1.5 text-[12.5px] font-semibold text-indigo-700 sm:self-auto">
            <Bookmark className="h-3.5 w-3.5 fill-indigo-600" />
            {savedPapers.length} {savedPapers.length === 1 ? 'paper' : 'papers'}
          </span>
        </div>

        {savedPapers.length > 0 && (
          <div className="relative mt-5 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Filter saved papers..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/80 py-2 pl-10 pr-4 text-[13.5px] text-[#0F1E3A] placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
            />
          </div>
        )}
      </div>

      {savedPapers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <Bookmark className="h-6 w-6" />
          </div>
          <h3 className="text-[16px] font-semibold text-[#0F1E3A]">No saved research yet</h3>
          <p className="mx-auto mt-1 max-w-md text-[13.5px] text-slate-500">
            Bookmark interesting papers while browsing to build your personal study list and revisit them anytime.
          </p>
          <button
            type="button"
            onClick={onBrowse}
            className="mt-5 rounded-xl bg-[#0F1E3A] px-5 py-2.5 text-[13px] font-semibold text-white transition hover:bg-indigo-700"
          >
            Discover Research
          </button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((paper) => (
            <div key={paper.id} className="relative flex flex-col">
              <ResearchCard
                paper={paper}
                isSaved
                onToggleSave={onToggleSave}
                onOpenPaper={onOpenPaper}
              />
              <button
                type="button"
                onClick={() => onRemovePaper(paper.id)}
                className="mt-2 inline-flex items-center justify-center gap-1.5 self-end rounded-lg px-2.5 py-1 text-[12px] font-medium text-rose-600 transition hover:bg-rose-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove from Saved
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
