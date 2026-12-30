import React from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { SIDEBAR_NAV } from '../utils/constants';

export function RadarLogo({ compact = false }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0F1E3A] text-white shadow-sm ring-1 ring-indigo-400/20">
        <svg viewBox="0 0 28 28" className="h-6 w-6" fill="none" aria-hidden="true">
          <circle cx="14" cy="14" r="10.5" stroke="currentColor" strokeWidth="1.6" strokeOpacity="0.35" />
          <circle cx="14" cy="14" r="6.5" stroke="currentColor" strokeWidth="1.6" strokeOpacity="0.65" />
          <path d="M14 14L21.2 6.8" stroke="#818CF8" strokeWidth="2.1" strokeLinecap="round" />
          <circle cx="14" cy="14" r="2.2" fill="#60A5FA" />
          <circle cx="20.5" cy="7.5" r="1.7" fill="#A5B4FC" />
        </svg>
      </div>
      {!compact && (
        <div className="min-w-0">
          <div className="flex items-center gap-1">
            <span className="text-[15px] font-bold tracking-tight text-[#0F1E3A]">ResearchRadar</span>
            <span className="rounded-md bg-indigo-50 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-indigo-700">
              AI
            </span>
          </div>
          <p className="truncate text-[11px] font-medium text-slate-500">
            Discover. Understand.
          </p>
        </div>
      )}
    </div>
  );
}

export default function Sidebar({
  activeView,
  onSelectView,
  savedCount,
  health,
  healthError,
}) {
  const discoverItems = SIDEBAR_NAV.slice(0, 1);
  const categoryItems = SIDEBAR_NAV.slice(1, 7);
  const utilityItems = SIDEBAR_NAV.slice(7);

  const renderItem = (item) => {
    const Icon = item.icon;
    const isActive = activeView === item.id;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => onSelectView(item.id)}
        className={`group flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-[13.5px] font-medium transition-all duration-150 ${
          isActive
            ? 'bg-indigo-50/90 text-indigo-700 shadow-xs ring-1 ring-indigo-200/70'
            : 'text-slate-600 hover:bg-slate-100/80 hover:text-[#0F1E3A]'
        }`}
      >
        <span className="flex items-center gap-3 min-w-0">
          <Icon
            className={`h-[18px] w-[18px] shrink-0 transition-colors ${
              isActive ? 'text-indigo-600' : 'text-slate-400 group-hover:text-slate-700'
            }`}
          />
          <span className="truncate">{item.label}</span>
        </span>
        {item.id === 'saved' && savedCount > 0 && (
          <span
            className={`ml-2 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
              isActive ? 'bg-indigo-600 text-white' : 'bg-slate-200/80 text-slate-700'
            }`}
          >
            {savedCount}
          </span>
        )}
      </button>
    );
  };

  return (
    <aside className="hidden lg:flex lg:w-[258px] lg:shrink-0 lg:flex-col lg:border-r lg:border-slate-200/80 lg:bg-white">
      <div className="flex h-[74px] items-center border-b border-slate-100 px-5">
        <button
          type="button"
          onClick={() => onSelectView('discover')}
          className="text-left focus:outline-none"
        >
          <RadarLogo />
        </button>
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3.5 py-5">
        <div className="space-y-1">{discoverItems.map(renderItem)}</div>

        <div className="space-y-1">
          <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400">
            Research Fields
          </p>
          {categoryItems.map(renderItem)}
        </div>

        <div className="space-y-1">
          <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400">
            Library
          </p>
          {utilityItems.map(renderItem)}
        </div>
      </nav>

      <div className="border-t border-slate-100 p-4">
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3">
          <div className="flex items-center gap-2">
            {healthError ? (
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
            ) : health?.gemini_configured ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 text-amber-500" />
            )}
            <span className="text-[12px] font-semibold text-[#0F1E3A]">
              {healthError
                ? 'Backend offline'
                : health?.gemini_configured
                ? 'Gemini AI Connected'
                : 'Gemini Key Needed'}
            </span>
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
            {healthError
              ? 'Start FastAPI on port 8000 to fetch live papers.'
              : health?.gemini_configured
              ? `Live arXiv discovery & ${health.gemini_model || 'Gemini'} ready.`
              : 'Live arXiv works now. Add GEMINI_API_KEY in backend/.env for AI.'}
          </p>
        </div>
      </div>
    </aside>
  );
}
