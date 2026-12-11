import { Skeleton } from '@/components/ui/skeleton';

export default function FeedLoading() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <Skeleton className="h-24 w-full rounded-xl" />
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="min-h-[260px] rounded-xl" />
        ))}
      </div>
    </main>
  );
}
