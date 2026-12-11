import { getCurrentUser } from '@/lib/auth';
import { getPitchFeed } from '@/lib/queries';
import { feedParamsSchema } from '@/lib/validation';
import { PitchCard } from '@/components/feed/pitch-card';
import { FeedControls } from '@/components/feed/feed-controls';
import { LoadMore } from '@/components/feed/load-more';

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function FeedPage({ searchParams }: Props) {
  const raw = await searchParams;
  const flat = Object.fromEntries(
    Object.entries(raw).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v])
  );
  const params = feedParamsSchema.parse({ ...flat, cursor: undefined });
  const user = await getCurrentUser();
  const { items, nextCursor } = await getPitchFeed(params, user?.id);

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <FeedControls initial={params} />
      {items.length === 0 ? (
        <p className="py-16 text-center text-slate-500">
          No pitches match your filters. Clear filters or post the first idea.
        </p>
      ) : (
        <ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((p, idx) => (
            <li key={p.id}>
              <PitchCard pitch={p} signedIn={!!user} index={idx} />
            </li>
          ))}
        </ul>
      )}
      <LoadMore
        key={JSON.stringify({ ...params, cursor: undefined })}
        params={params}
        initialCursor={nextCursor}
        signedIn={!!user}
      />
    </main>
  );
}
