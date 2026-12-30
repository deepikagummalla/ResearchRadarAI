import React, { useCallback, useEffect, useState } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import PaperModal from './components/PaperModal';
import DashboardPage from './pages/DashboardPage';
import CategoryPage from './pages/CategoryPage';
import SavedResearchPage from './pages/SavedResearchPage';
import AboutPage from './pages/AboutPage';
import {
  checkHealth,
  fetchLatestResearch,
  normalizeApiError,
  searchResearch,
} from './services/api';
import { useSavedResearch } from './hooks/useSavedResearch';
import { SIDEBAR_NAV } from './utils/constants';

const PAGE_SIZE = 12;

export default function App() {
  const [activeView, setActiveView] = useState('discover'); // 'discover' | category id | 'search' | 'saved' | 'about'
  const [health, setHealth] = useState(null);
  const [healthError, setHealthError] = useState(false);

  // Dashboard latest research state
  const [latestPapers, setLatestPapers] = useState([]);
  const [latestLoading, setLatestLoading] = useState(true);
  const [latestError, setLatestError] = useState(null);

  // Category / Search view state
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [source, setSource] = useState('arxiv');
  const [sortBy, setSortBy] = useState('submittedDate');
  const [results, setResults] = useState([]);
  const [totalResults, setTotalResults] = useState(0);
  const [resultsLoading, setResultsLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [resultsError, setResultsError] = useState(null);

  // Selected paper modal state
  const [selectedPaper, setSelectedPaper] = useState(null);
  const [modalInitialTab, setModalInitialTab] = useState('understand');

  const { savedPapers, isSaved, toggleSave, removePaper } = useSavedResearch();

  // Check backend health
  const loadHealth = useCallback(async () => {
    try {
      const data = await checkHealth();
      setHealth(data);
      setHealthError(false);
    } catch {
      setHealthError(true);
    }
  }, []);

  // Load latest papers for the dashboard
  const loadLatest = useCallback(async (refresh = false) => {
    setLatestLoading(true);
    setLatestError(null);
    try {
      const data = await fetchLatestResearch({ category: 'all', maxResults: 12, refresh });
      setLatestPapers(data.papers || []);
    } catch (err) {
      setLatestError(normalizeApiError(err));
      setLatestPapers([]);
    } finally {
      setLatestLoading(false);
    }
  }, []);

  // Load filtered/searched papers
  const loadResults = useCallback(
    async ({ q, cat, src, sort, start = 0, append = false, refresh = false }) => {
      if (append) {
        setLoadingMore(true);
      } else {
        setResultsLoading(true);
        setResultsError(null);
      }
      try {
        const isPureLatest = !q && src === 'arxiv' && sort === 'submittedDate';
        const data = isPureLatest
          ? await fetchLatestResearch({
              category: cat,
              maxResults: PAGE_SIZE,
              start,
              refresh,
            })
          : await searchResearch({
              q,
              category: cat,
              sortBy: sort,
              maxResults: PAGE_SIZE,
              start,
              source: src,
              refresh,
            });

        if (append) {
          setResults((prev) => {
            const seen = new Set(prev.map((p) => p.id));
            const extra = (data.papers || []).filter((p) => !seen.has(p.id));
            return [...prev, ...extra];
          });
        } else {
          setResults(data.papers || []);
        }
        setTotalResults(data.total_results || (data.papers || []).length);
      } catch (err) {
        setResultsError(normalizeApiError(err));
        if (!append) setResults([]);
      } finally {
        setResultsLoading(false);
        setLoadingMore(false);
      }
    },
    []
  );

  useEffect(() => {
    loadHealth();
    loadLatest();
  }, [loadHealth, loadLatest]);

  const handleSelectView = (viewId) => {
    setActiveView(viewId);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    const navItem = SIDEBAR_NAV.find((n) => n.id === viewId);
    if (navItem?.kind === 'category') {
      setSearchQuery('');
      setFilterCategory(viewId);
      setSource('arxiv');
      setSortBy('submittedDate');
      loadResults({ q: '', cat: viewId, src: 'arxiv', sort: 'submittedDate' });
    }
  };

  const handleSearch = (q, cat = 'all', src = 'arxiv') => {
    const trimmed = q.trim();
    const effectiveSort = trimmed ? 'relevance' : 'submittedDate';
    setSearchQuery(trimmed);
    setFilterCategory(cat);
    setSource(src);
    setSortBy(effectiveSort);
    setActiveView('search');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    loadResults({ q: trimmed, cat, src, sort: effectiveSort });
  };

  const handleHeaderSearch = (q) => {
    if (!q) {
      setActiveView('discover');
      return;
    }
    handleSearch(q, 'all', source);
  };

  const handleOpenPaper = (paper, tab = 'understand') => {
    setSelectedPaper(paper);
    setModalInitialTab(tab);
  };

  const isCategoryView =
    activeView === 'search' ||
    SIDEBAR_NAV.some((n) => n.id === activeView && n.kind === 'category');

  const currentTitle = (() => {
    if (activeView === 'search') {
      return searchQuery ? `Results for "${searchQuery}"` : `Exploring ${filterCategory}`;
    }
    return SIDEBAR_NAV.find((n) => n.id === activeView)?.label || 'Research Feed';
  })();

  return (
    <div className="flex min-h-screen bg-[#F6F8FC] text-[#0F1E3A]">
      <Sidebar
        activeView={activeView}
        onSelectView={handleSelectView}
        savedCount={savedPapers.length}
        health={health}
        healthError={healthError}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          searchQuery={searchQuery}
          onSearchSubmit={handleHeaderSearch}
          activeView={activeView}
          onSelectView={handleSelectView}
          savedCount={savedPapers.length}
        />

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-5 py-7 lg:px-8">
          {activeView === 'discover' && (
            <DashboardPage
              latestPapers={latestPapers}
              loading={latestLoading}
              error={latestError}
              onRetry={() => loadLatest(true)}
              onSearch={handleSearch}
              onSelectCategory={handleSelectView}
              isSaved={isSaved}
              onToggleSave={toggleSave}
              onOpenPaper={handleOpenPaper}
            />
          )}

          {isCategoryView && (
            <CategoryPage
              title={currentTitle}
              categoryId={filterCategory}
              searchQuery={searchQuery}
              source={source}
              sortBy={sortBy}
              papers={results}
              totalResults={totalResults}
              loading={resultsLoading}
              loadingMore={loadingMore}
              error={resultsError}
              onSearchChange={(q) => {
                setSearchQuery(q);
                const nextSort = q ? 'relevance' : 'submittedDate';
                setSortBy(nextSort);
                loadResults({ q, cat: filterCategory, src: source, sort: nextSort });
              }}
              onCategoryChange={(cat) => {
                setFilterCategory(cat);
                setActiveView('search');
                loadResults({ q: searchQuery, cat, src: source, sort: sortBy });
              }}
              onSourceChange={(src) => {
                setSource(src);
                loadResults({ q: searchQuery || (filterCategory !== 'all' ? filterCategory : 'artificial intelligence'), cat: filterCategory, src, sort: sortBy });
              }}
              onSortChange={(sort) => {
                setSortBy(sort);
                loadResults({ q: searchQuery, cat: filterCategory, src: source, sort });
              }}
              onRetry={() =>
                loadResults({ q: searchQuery, cat: filterCategory, src: source, sort: sortBy, refresh: true })
              }
              onLoadMore={() =>
                loadResults({
                  q: searchQuery,
                  cat: filterCategory,
                  src: source,
                  sort: sortBy,
                  start: results.length,
                  append: true,
                })
              }
              isSaved={isSaved}
              onToggleSave={toggleSave}
              onOpenPaper={handleOpenPaper}
            />
          )}

          {activeView === 'saved' && (
            <SavedResearchPage
              savedPapers={savedPapers}
              onRemovePaper={removePaper}
              onToggleSave={toggleSave}
              onOpenPaper={handleOpenPaper}
              onBrowse={() => handleSelectView('discover')}
            />
          )}

          {activeView === 'about' && (
            <AboutPage health={health} healthError={healthError} />
          )}
        </main>
      </div>

      {selectedPaper && (
        <PaperModal
          paper={selectedPaper}
          initialTab={modalInitialTab}
          isSaved={isSaved(selectedPaper.id)}
          onToggleSave={toggleSave}
          onClose={() => setSelectedPaper(null)}
        />
      )}
    </div>
  );
}
