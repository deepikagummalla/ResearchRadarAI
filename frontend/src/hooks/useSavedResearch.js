import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'researchradar_saved_papers_v1';

function loadInitialSaved() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function useSavedResearch() {
  const [savedPapers, setSavedPapers] = useState(loadInitialSaved);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedPapers));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [savedPapers]);

  const isSaved = useCallback(
    (paperId) => savedPapers.some((item) => item.id === paperId),
    [savedPapers]
  );

  const toggleSave = useCallback((paper) => {
    setSavedPapers((prev) => {
      const exists = prev.some((item) => item.id === paper.id);
      if (exists) {
        return prev.filter((item) => item.id !== paper.id);
      }
      const entry = {
        id: paper.id,
        title: paper.title,
        abstract: paper.abstract,
        authors: paper.authors || [],
        published: paper.published || '',
        updated: paper.updated || '',
        primary_category: paper.primary_category || '',
        category_label: paper.category_label || '',
        categories: paper.categories || [],
        url: paper.url || '',
        pdf_url: paper.pdf_url || '',
        source: paper.source || 'arXiv',
        savedAt: new Date().toISOString(),
      };
      return [entry, ...prev];
    });
  }, []);

  const removePaper = useCallback((paperId) => {
    setSavedPapers((prev) => prev.filter((item) => item.id !== paperId));
  }, []);

  return { savedPapers, isSaved, toggleSave, removePaper };
}
