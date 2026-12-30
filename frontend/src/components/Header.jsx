import React, { useState } from 'react';
import { Calendar, Menu, Search, User, X } from 'lucide-react';
import { formatTodayHeader } from '../utils/formatters';
import { SIDEBAR_NAV } from '../utils/constants';
import { RadarLogo } from './Sidebar';

export default function Header({
  searchQuery,
  onSearchSubmit,
  activeView,
  onSelectView,
  savedCount,
}) {
  const [draft, setDraft] = useState(searchQuery || '');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearchSubmit(draft.trim());
  };

  return (
    <>
      <header className="sticky top-0 z-30 flex h-[74px] items-center justify-between gap-4 border-b border-slate-200/80 bg-white/90 px-5 backdrop-blur-md lg:px-8">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0">
            <h1 className="truncate text-[15px] font-semibold text-[#0F1E3A] lg:text-[16px]">
              Explore what&apos;s shaping the future.
            </h1>
            <p className="hidden items-center gap-1.5 text-[12px] text-slate-500 sm:flex">
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              {formatTodayHeader()}
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="hidden max-w-md flex-1 md:flex"
          role="search"
        >
          <div className="relative w-full">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Search papers, topics, authors..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/80 py-2 pl-10 pr-20 text-[13.5px] text-[#0F1E3A] placeholder:text-slate-400 transition focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
            />
            {draft && (
              <button
                type="button"
                onClick={() => {
                  setDraft('');
                  onSearchSubmit('');
                }}
                className="absolute right-14 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-600"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-lg bg-[#0F1E3A] px-2.5 py-1 text-[11.5px] font-medium text-white transition hover:bg-indigo-700"
            >
              Go
            </button>
          </div>
        </form>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onSelectView('saved')}
            title="View saved research"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-indigo-50 text-indigo-700 transition hover:border-indigo-300 hover:bg-indigo-100"
          >
            <User className="h-[18px] w-[18px]" />
          </button>
        </div>
      </header>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative flex w-72 max-w-[85vw] flex-col bg-white shadow-xl">
            <div className="flex h-[74px] items-center justify-between border-b border-slate-100 px-5">
              <RadarLogo />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 overflow-y-auto p-3.5">
              {SIDEBAR_NAV.map((item) => {
                const Icon = item.icon;
                const isActive = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectView(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-[14px] font-medium ${
                      isActive
                        ? 'bg-indigo-50 text-indigo-700'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-[#0F1E3A]'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="h-[18px] w-[18px]" />
                      {item.label}
                    </span>
                    {item.id === 'saved' && savedCount > 0 && (
                      <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-[11px] font-semibold text-white">
                        {savedCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      )}
    </>
  );
}
