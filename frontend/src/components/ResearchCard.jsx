import React from 'react';
import {
  Bookmark,
  ExternalLink,
  MessageSquare,
  Sparkles,
  FileText,
  Users,
  Calendar,
} from 'lucide-react';
import { formatAuthors, formatDate, getCategoryBadgeStyle } from '../utils/formatters';

export default function ResearchCard({
  paper,
  isSaved,
  onToggleSave,
  onOpenPaper,
}) {
  const badgeStyle = getCategoryBadgeStyle(paper.primary_category);

  return (
    <article className="group flex h-full flex-col rounded-2xl border border-slate-200/85 bg-white p-5 shadow-[0_1px_2px_rgba(15,30,58,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-[0_10px_28px_-12px_rgba(15,30,58,0.12)]">
      {/* Metadata row */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badgeStyle}`}>
            {paper.category_label || paper.primary_category || 'Research'}
          </span>
          <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
            {paper.source || 'arXiv'}
          </span>
        </div>
        <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-slate-500">
          <Calendar className="h-3 w-3 text-slate-400" />
          {formatDate(paper.published)}
        </span>
      </div>

      {/* Title */}
      <h3 className="font-serif text-[18px] font-semibold leading-[1.35] text-[#0F1E3A] transition-colors group-hover:text-indigo-700 line-clamp-2">
        <button
          type="button"
          onClick={() => onOpenPaper(paper, 'understand')}
          className="text-left focus:outline-none"
        >
          {paper.title}
        </button>
      </h3>

      {/* Authors */}
      <p className="mt-2 flex items-center gap-1.5 text-[12.5px] text-slate-500">
        <Users className="h-3.5 w-3.5 shrink-0 text-slate-400" />
        <span className="truncate">{formatAuthors(paper.authors, 3)}</span>
      </p>

      {/* Abstract preview */}
      <p className="mt-3 flex-1 text-[13.5px] leading-[1.6] text-slate-600 line-clamp-3">
        {paper.abstract}
      </p>

      {/* Actions */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenPaper(paper, 'understand')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-[12.5px] font-semibold text-white shadow-xs transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Understand This Research
          </button>

          {paper.url && (
            <a
              href={paper.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-[12.5px] font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 hover:text-[#0F1E3A]"
            >
              Read Research
              <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
            </a>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onOpenPaper(paper, 'summary')}
            title="Quick Research Summary"
            aria-label="Quick Research Summary"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-slate-400 transition hover:border-slate-200 hover:bg-slate-50 hover:text-indigo-600"
          >
            <FileText className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onOpenPaper(paper, 'chat')}
            title="Ask AI Assistant about this paper"
            aria-label="Ask AI Assistant about this paper"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-slate-400 transition hover:border-slate-200 hover:bg-slate-50 hover:text-indigo-600"
          >
            <MessageSquare className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onToggleSave(paper)}
            title={isSaved ? 'Remove from saved research' : 'Save research paper'}
            aria-label={isSaved ? 'Remove from saved research' : 'Save research paper'}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition ${
              isSaved
                ? 'border-indigo-200 bg-indigo-50 text-indigo-600 hover:bg-indigo-100'
                : 'border-transparent text-slate-400 hover:border-slate-200 hover:bg-slate-50 hover:text-[#0F1E3A]'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-indigo-600' : ''}`} />
          </button>
        </div>
      </div>
    </article>
  );
}
