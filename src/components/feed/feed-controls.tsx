'use client';

import { useEffect, useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import { TRACKS, type SortOption } from '@/lib/constants';
import type { FeedParams } from '@/lib/validation';

const POPULAR_TAGS = [
  'react',
  'nextjs',
  'python',
  'typescript',
  'postgres',
  'flutter',
  'esp32',
  'tailwind',
] as const;

const SORT_LABELS: { value: SortOption; label: string }[] = [
  { value: 'trending', label: 'Trending / Most Upvoted' },
  { value: 'newest', label: 'Newest' },
  { value: 'needs-teammates', label: 'Needs Teammates' },
];

function buildQueryString(next: {
  q?: string;
  track?: string;
  tags?: string[];
  onlyOpen?: boolean;
  sort?: SortOption;
}): string {
  const sp = new URLSearchParams();
  if (next.q && next.q.trim()) sp.set('q', next.q.trim());
  if (next.track) sp.set('track', next.track);
  if (next.tags && next.tags.length > 0) sp.set('tags', next.tags.join(','));
  if (next.onlyOpen) sp.set('onlyOpen', '1');
  if (next.sort && next.sort !== 'trending') sp.set('sort', next.sort);
  return sp.toString();
}

export function FeedControls({ initial }: { initial: FeedParams }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [search, setSearch] = useState(initial.q ?? '');

  const activeTags = (initial.tags ?? '')
    .split(',')
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);

  useEffect(() => {
    setSearch(initial.q ?? '');
  }, [initial.q]);

  useEffect(() => {
    const initialQ = initial.q ?? '';
    if (search === initialQ) return;
    const id = window.setTimeout(() => {
      const qs = buildQueryString({
        q: search,
        track: initial.track,
        tags: activeTags,
        onlyOpen: initial.onlyOpen,
        sort: initial.sort,
      });
      startTransition(() => {
        router.replace(qs ? `/?${qs}` : '/', { scroll: false });
      });
    }, 300);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  function applyParams(
    patch: Partial<{
      track: string;
      tags: string[];
      onlyOpen: boolean;
      sort: SortOption;
    }>
  ) {
    const qs = buildQueryString({
      q: search,
      track: patch.track !== undefined ? patch.track : initial.track,
      tags: patch.tags !== undefined ? patch.tags : activeTags,
      onlyOpen:
        patch.onlyOpen !== undefined ? patch.onlyOpen : initial.onlyOpen,
      sort: patch.sort !== undefined ? patch.sort : initial.sort,
    });
    startTransition(() => {
      router.replace(qs ? `/?${qs}` : '/', { scroll: false });
    });
  }

  function toggleTag(tag: string) {
    const next = activeTags.includes(tag)
      ? activeTags.filter((t) => t !== tag)
      : [...activeTags, tag];
    applyParams({ tags: next });
  }

  const hasAnyFilter = Boolean(
    initial.q ||
      initial.track ||
      activeTags.length > 0 ||
      initial.onlyOpen ||
      initial.role ||
      initial.sort !== 'trending'
  );

  return (
    <section
      aria-label="Filter and sort pitches"
      className={`rounded-xl border border-slate-200/80 bg-white/85 p-4 shadow-sm backdrop-blur-sm transition-opacity dark:border-slate-800/80 dark:bg-slate-900/80 ${
        isPending ? 'opacity-60' : ''
      }`}
    >
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search pitches, hackathons, or problems..."
            aria-label="Search pitches"
            className="w-full rounded-md border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-slate-950/80 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
        </div>

        <select
          aria-label="Filter by track"
          value={initial.track ?? ''}
          onChange={(e) => applyParams({ track: e.target.value })}
          className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-slate-950/80 dark:text-slate-100"
        >
          <option value="">All tracks</option>
          {TRACKS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
          <input
            type="checkbox"
            checked={Boolean(initial.onlyOpen)}
            onChange={(e) => applyParams({ onlyOpen: e.target.checked })}
            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-500"
          />
          <span>Has open roles</span>
        </label>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {POPULAR_TAGS.map((tag) => {
            const pressed = activeTags.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                aria-pressed={pressed}
                onClick={() => toggleTag(tag)}
                className={`rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                  pressed
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-950/70 dark:text-indigo-300'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {tag}
              </button>
            );
          })}
          {hasAnyFilter && (
            <Link
              href="/"
              className="ml-1 text-xs font-medium text-indigo-600 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-indigo-400"
            >
              Clear filters
            </Link>
          )}
        </div>

        <div
          role="group"
          aria-label="Sort pitches"
          className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-950/80"
        >
          {SORT_LABELS.map((opt) => {
            const active = initial.sort === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={active}
                onClick={() => applyParams({ sort: opt.value })}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                  active
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-50'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
