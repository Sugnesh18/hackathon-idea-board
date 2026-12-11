'use server';

import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireUser } from '@/lib/auth';
import { upvoteSchema } from '@/lib/validation';
import { ok, toFailure, type ActionResult } from '@/lib/result';

type UpvoteData = { upvoted: boolean; upvoteCount: number };

async function currentState(
  userId: string,
  pitchId: string
): Promise<UpvoteData> {
  const [row, pitch] = await Promise.all([
    prisma.upvote.findUnique({
      where: { userId_pitchId: { userId, pitchId } },
      select: { id: true },
    }),
    prisma.pitch.findUniqueOrThrow({
      where: { id: pitchId },
      select: { upvoteCount: true },
    }),
  ]);
  return { upvoted: !!row, upvoteCount: pitch.upvoteCount };
}

export async function toggleUpvote(input: {
  pitchId: string;
  desired: boolean;
}): Promise<ActionResult<UpvoteData>> {
  try {
    const user = await requireUser();
    const { pitchId, desired } = upvoteSchema.parse(input);
    try {
      const data = await prisma.$transaction(async (tx) => {
        const existing = await tx.upvote.findUnique({
          where: { userId_pitchId: { userId: user.id, pitchId } },
          select: { id: true },
        });
        if (desired && !existing) {
          await tx.upvote.create({ data: { userId: user.id, pitchId } });
          const p = await tx.pitch.update({
            where: { id: pitchId },
            data: { upvoteCount: { increment: 1 } },
            select: { upvoteCount: true },
          });
          return { upvoted: true, upvoteCount: p.upvoteCount };
        }
        if (!desired && existing) {
          await tx.upvote.delete({ where: { id: existing.id } });
          const p = await tx.pitch.update({
            where: { id: pitchId },
            data: { upvoteCount: { decrement: 1 } },
            select: { upvoteCount: true },
          });
          return { upvoted: false, upvoteCount: p.upvoteCount };
        }
        const p = await tx.pitch.findUniqueOrThrow({
          where: { id: pitchId },
          select: { upvoteCount: true },
        });
        return { upvoted: !!existing, upvoteCount: p.upvoteCount };
      });
      // Deliberately NO revalidatePath here: optimistic UI owns the value.
      return ok(data);
    } catch (e) {
      // A parallel identical request won the race on @@unique([userId, pitchId]): treat as success.
      if (
        e instanceof Prisma.PrismaClientKnownRequestError &&
        e.code === 'P2002'
      ) {
        return ok(await currentState(user.id, pitchId));
      }
      throw e;
    }
  } catch (e) {
    return toFailure(e);
  }
}
