'use server';

import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { requireUser } from '@/lib/auth';
import { commentSchema } from '@/lib/validation';
import { ok, toFailure, AppError, type ActionResult } from '@/lib/result';

export async function addComment(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  try {
    const user = await requireUser();
    const v = commentSchema.parse(input);
    const id = await prisma.$transaction(async (tx) => {
      if (v.parentId) {
        const parent = await tx.comment.findUnique({
          where: { id: v.parentId },
          select: { pitchId: true, parentId: true },
        });
        if (!parent || parent.pitchId !== v.pitchId) {
          throw new AppError('Parent comment not found.');
        }
        if (parent.parentId) {
          throw new AppError('Replies can only be one level deep.');
        }
      }
      const c = await tx.comment.create({
        data: {
          pitchId: v.pitchId,
          authorId: user.id,
          body: v.body,
          parentId: v.parentId,
        },
        select: { id: true },
      });
      await tx.pitch.update({
        where: { id: v.pitchId },
        data: { commentCount: { increment: 1 } },
      });
      return c.id;
    });
    revalidatePath(`/pitch/${v.pitchId}`);
    return ok({ id });
  } catch (e) {
    return toFailure(e);
  }
}
