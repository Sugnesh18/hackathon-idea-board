'use client';

import { useState, useTransition } from 'react';
import { fetchPitchPage } from '@/actions/feed';
import { PitchCard } from '@/components/feed/pitch-card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import type { PitchCardData } from '@/lib/queries';
import type { FeedParams } from '@/lib/validation';

export function LoadMore({
  params,
  initialCursor,
  signedIn,
}: {
  params: FeedParams;
  initialCursor: string | null;
  signedIn: boolean;
}) {
  const [extra, setExtra] = useState<PitchCardData[]>([]);
  const [cursor, setCursor] = useState<string | null>(initialCursor);
  const [pending, startTransition] = useTransition();
  const toast = useToast();

  function onLoadMore() {
    if (!cursor || pending) return;
    startTransition(async () => {
      const res = await fetchPitchPage({ ...params, cursor });
      if (res.success && res.data) {
        const nextItems = res.data.items;
        setExtra((prev) => [...prev, ...nextItems]);
        setCursor(res.data.nextCursor);
      } else {
        toast.error(res.error ?? 'Could not load more pitches.');
      }
    });
  }

  return (
    <>
      {extra.length > 0 && (
        <ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {extra.map((p, idx) => (
            <li key={p.id}>
              <PitchCard pitch={p} signedIn={signedIn} index={idx} />
            </li>
          ))}
        </ul>
      )}
      {cursor !== null && (
        <div className="mt-6 flex justify-center">
          <Button
            variant="secondary"
            disabled={pending}
            onClick={onLoadMore}
          >
            {pending ? 'Loading…' : 'Load More'}
          </Button>
        </div>
      )}
    </>
  );
}
