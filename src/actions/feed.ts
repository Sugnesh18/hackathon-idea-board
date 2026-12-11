'use server';

import { getCurrentUser } from '@/lib/auth';
import { getPitchFeed, type PitchCardData } from '@/lib/queries';
import { feedParamsSchema } from '@/lib/validation';
import { ok, toFailure, type ActionResult } from '@/lib/result';

export async function fetchPitchPage(input: unknown): Promise<
  ActionResult<{ items: PitchCardData[]; nextCursor: string | null }>
> {
  try {
    const params = feedParamsSchema.parse(input);
    const user = await getCurrentUser();
    return ok(await getPitchFeed(params, user?.id));
  } catch (e) {
    return toFailure(e);
  }
}
