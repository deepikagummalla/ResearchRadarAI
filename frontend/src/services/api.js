import axios from 'axios';

const baseURL = import.meta.env.VITE_API_BASE_URL || '/api';

const api = axios.create({
  baseURL,
  timeout: 45000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function normalizeApiError(error) {
  if (error?.response?.data?.detail) {
    const detail = error.response.data.detail;
    if (typeof detail === 'string') {
      return {
        message: detail,
        code: error.response.status === 503 ? 'service_unavailable' : 'api_error',
        status: error.response.status,
      };
    }
    if (typeof detail === 'object') {
      return {
        message: detail.message || 'An unexpected error occurred.',
        code: detail.code || 'api_error',
        status: error.response.status,
      };
    }
  }
  if (error?.code === 'ECONNABORTED') {
    return {
      message: 'The request timed out. Please try again.',
      code: 'timeout',
      status: 408,
    };
  }
  if (error?.request && !error?.response) {
    return {
      message: 'Could not connect to the ResearchRadar AI backend. Make sure the FastAPI server is running on port 8000.',
      code: 'network_error',
      status: 0,
    };
  }
  return {
    message: error?.message || 'Something went wrong. Please retry.',
    code: 'unknown',
    status: error?.response?.status || 500,
  };
}

export async function checkHealth() {
  const { data } = await api.get('/health');
  return data;
}

export async function fetchCategories() {
  const { data } = await api.get('/research/categories');
  return data;
}

export async function fetchLatestResearch({ category = 'all', maxResults = 12, start = 0, refresh = false } = {}) {
  const { data } = await api.get('/research/latest', {
    params: {
      category,
      max_results: maxResults,
      start,
      refresh,
    },
  });
  return data;
}

export async function searchResearch({
  q = '',
  category = 'all',
  sortBy = 'submittedDate',
  sortOrder = 'descending',
  maxResults = 12,
  start = 0,
  source = 'arxiv',
  refresh = false,
} = {}) {
  const { data } = await api.get('/research/search', {
    params: {
      q,
      category,
      sort_by: sortBy,
      sort_order: sortOrder,
      max_results: maxResults,
      start,
      source,
      refresh,
    },
  });
  return data;
}

export async function understandPaper(paper) {
  const { data } = await api.post('/ai/understand', {
    id: paper.id,
    title: paper.title,
    abstract: paper.abstract,
    authors: paper.authors || [],
    published: paper.published || '',
    primary_category: paper.primary_category || '',
    url: paper.url || '',
    source: paper.source || 'arXiv',
  });
  return data;
}

export async function summarizePaper(paper) {
  const { data } = await api.post('/ai/summarize', {
    id: paper.id,
    title: paper.title,
    abstract: paper.abstract,
    authors: paper.authors || [],
    published: paper.published || '',
    primary_category: paper.primary_category || '',
    url: paper.url || '',
    source: paper.source || 'arXiv',
  });
  return data;
}

export async function chatWithPaper(paper, question, history = []) {
  const { data } = await api.post('/ai/chat', {
    paper: {
      id: paper.id,
      title: paper.title,
      abstract: paper.abstract,
      authors: paper.authors || [],
      published: paper.published || '',
      primary_category: paper.primary_category || '',
      url: paper.url || '',
      source: paper.source || 'arXiv',
    },
    question,
    history,
  });
  return data;
}

export default api;
