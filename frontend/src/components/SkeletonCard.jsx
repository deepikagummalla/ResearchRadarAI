import React from 'react';

export function SkeletonCard() {
  return (
    <div className="flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white p-5">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex gap-2">
          <div className="skeleton-shimmer h-5 w-24 rounded-full" />
          <div className="skeleton-shimmer h-5 w-14 rounded-full" />
        </div>
        <div className="skeleton-shimmer h-4 w-20 rounded" />
      </div>
      <div className="skeleton-shimmer h-5 w-full rounded" />
      <div className="skeleton-shimmer mt-2 h-5 w-4/5 rounded" />
      <div className="skeleton-shimmer mt-3 h-4 w-2/3 rounded" />
      <div className="mt-4 space-y-2 flex-1">
        <div className="skeleton-shimmer h-3.5 w-full rounded" />
        <div className="skeleton-shimmer h-3.5 w-full rounded" />
        <div className="skeleton-shimmer h-3.5 w-3/4 rounded" />
      </div>
      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
        <div className="flex gap-2">
          <div className="skeleton-shimmer h-9 w-40 rounded-xl" />
          <div className="skeleton-shimmer h-9 w-28 rounded-xl" />
        </div>
        <div className="skeleton-shimmer h-8 w-8 rounded-lg" />
      </div>
    </div>
  );
}

export default function SkeletonGrid({ count = 6 }) {
  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: count }).map((_, idx) => (
        <SkeletonCard key={idx} />
      ))}
    </div>
  );
}
