export function formatDate(dateString) {
  if (!dateString) return 'Date unavailable';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatAuthors(authors, maxVisible = 3) {
  if (!authors || authors.length === 0) return 'Authors not listed';
  if (authors.length <= maxVisible) return authors.join(', ');
  return `${authors.slice(0, maxVisible).join(', ')} +${authors.length - maxVisible} more`;
}

export function formatTodayHeader() {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getCategoryBadgeStyle(categoryCode = '') {
  const code = categoryCode.toLowerCase();
  if (code.startsWith('cs.ai') || code.startsWith('cs.lg') || code.startsWith('cs.cl')) {
    return 'bg-indigo-50 text-indigo-700 border-indigo-200/70';
  }
  if (code.startsWith('cs.cr')) {
    return 'bg-violet-50 text-violet-700 border-violet-200/70';
  }
  if (code.startsWith('cs.ro')) {
    return 'bg-sky-50 text-sky-700 border-sky-200/70';
  }
  if (code.startsWith('q-bio')) {
    return 'bg-teal-50 text-teal-700 border-teal-200/70';
  }
  if (code.startsWith('physics') || code.startsWith('quant') || code.startsWith('cond-mat') || code.startsWith('astro')) {
    return 'bg-purple-50 text-purple-700 border-purple-200/70';
  }
  return 'bg-blue-50 text-blue-700 border-blue-200/70';
}
