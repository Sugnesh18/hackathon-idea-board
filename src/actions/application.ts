'use server';

import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { requireUser } from '@/lib/auth';
import { syncStatuses } from '@/lib/slots';
import { applySchema, decideSchema } from '@/lib/validation';
import {
  ok,
  toFailure,
  AppError,
  ConflictError,
  type ActionResult,
} from '@/lib/result';
import type { ApplicationStatus } from '@/lib/constants';
import { z } from 'zod';

export async function applyToRole(
  input: unknown
): Promise<ActionResult<{ applicationId: string; status: ApplicationStatus }>> {
  try {
    const user = await requireUser();
    const v = applySchema.parse(input);
    const role = await prisma.roleSlot.findUnique({
      where: { id: v.roleSlotId },
      select: {
        id: true,
        status: true,
        pitchId: true,
        pitch: { select: { authorId: true, status: true } },
      },
    });
    if (!role) throw new AppError('That role no longer exists.');
    if (role.pitch.authorId === user.id) {
      throw new AppError('You cannot apply to your own pitch.');
    }
    if (role.pitch.status === 'CLOSED') {
      throw new AppError('This pitch is closed to new applicants.');
    }

    const status: ApplicationStatus =
      role.status === 'FULL' ? 'WAITLISTED' : 'PENDING';
    const existing = await prisma.application.findUnique({
      where: { userId_roleSlotId: { userId: user.id, roleSlotId: role.id } },
      select: { id: true, status: true },
    });
    if (existing && existing.status !== 'WITHDRAWN') {
      throw new AppError('You have already applied to this role.');
    }

    const app = existing
      ? await prisma.application.update({
          where: { id: existing.id },
          data: {
            status,
            message: v.message,
            portfolioUrl: v.portfolioUrl,
            decidedAt: null,
          },
          select: { id: true },
        })
      : await prisma.application.create({
          data: {
            userId: user.id,
            roleSlotId: role.id,
            pitchId: role.pitchId,
            message: v.message,
            portfolioUrl: v.portfolioUrl,
            status,
          },
          select: { id: true },
        });
    revalidatePath(`/pitch/${role.pitchId}`);
    revalidatePath('/workspace');
    return ok({ applicationId: app.id, status });
  } catch (e) {
    return toFailure(e);
  }
}

export async function decideApplication(input: unknown): Promise<
  ActionResult<{
    status: ApplicationStatus;
    roleFilled: number;
    roleTotal: number;
    roleFull: boolean;
    pitchStatus: string;
  }>
> {
  try {
    const user = await requireUser();
    const { applicationId, decision } = decideSchema.parse(input);
    let lastError: unknown;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const out = await prisma.$transaction(
          async (tx) => {
            const app = await tx.application.findUnique({
              where: { id: applicationId },
              include: { pitch: { select: { authorId: true, status: true } } },
            });
            if (!app) throw new AppError('Application not found.');
            if (app.pitch.authorId !== user.id) {
              throw new AppError('Only the pitch owner can review applicants.');
            }
            if (app.status === 'WITHDRAWN') {
              throw new AppError('The applicant withdrew this application.');
            }

            const target: ApplicationStatus =
              decision === 'ACCEPT'
                ? 'ACCEPTED'
                : decision === 'REJECT'
                  ? 'REJECTED'
                  : 'WAITLISTED';
            if (app.status !== target) {
              if (target === 'ACCEPTED') {
                if (app.pitch.status === 'CLOSED') {
                  throw new AppError('Reopen the pitch before accepting members.');
                }
                const dup = await tx.application.findFirst({
                  where: {
                    pitchId: app.pitchId,
                    userId: app.userId,
                    status: 'ACCEPTED',
                    NOT: { id: app.id },
                  },
                  select: { id: true },
                });
                if (dup) {
                  throw new AppError(
                    'This person is already accepted for another role on this pitch.'
                  );
                }
                const role = await tx.roleSlot.findUniqueOrThrow({
                  where: { id: app.roleSlotId },
                });
                if (role.filledSlots >= role.totalSlots) {
                  throw new AppError('All slots for this role are already filled.');
                }
                const cas = await tx.roleSlot.updateMany({
                  where: { id: role.id, filledSlots: role.filledSlots },
                  data: { filledSlots: { increment: 1 } },
                });
                if (cas.count !== 1) {
                  throw new ConflictError('Slots changed concurrently.');
                }
              } else if (app.status === 'ACCEPTED') {
                const role = await tx.roleSlot.findUniqueOrThrow({
                  where: { id: app.roleSlotId },
                });
                const cas = await tx.roleSlot.updateMany({
                  where: { id: role.id, filledSlots: role.filledSlots },
                  data: {
                    filledSlots: { decrement: role.filledSlots > 0 ? 1 : 0 },
                  },
                });
                if (cas.count !== 1) {
                  throw new ConflictError('Slots changed concurrently.');
                }
              }
              await tx.application.update({
                where: { id: app.id },
                data: { status: target, decidedAt: new Date() },
              });
            }

            await syncStatuses(tx, app.pitchId);
            const role = await tx.roleSlot.findUniqueOrThrow({
              where: { id: app.roleSlotId },
            });
            if (role.status === 'FULL') {
              await tx.application.updateMany({
                where: { roleSlotId: role.id, status: 'PENDING' },
                data: { status: 'WAITLISTED' },
              });
            }
            const pitch = await tx.pitch.findUniqueOrThrow({
              where: { id: app.pitchId },
              select: { status: true },
            });
            return {
              status: target,
              roleFilled: role.filledSlots,
              roleTotal: role.totalSlots,
              roleFull: role.status === 'FULL',
              pitchStatus: pitch.status,
              pitchId: app.pitchId,
            };
          },
          { maxWait: 5000, timeout: 10000 }
        );
        revalidatePath('/');
        revalidatePath(`/pitch/${out.pitchId}`);
        revalidatePath('/workspace');
        const { pitchId: _omit, ...data } = out;
        void _omit;
        return ok(data);
      } catch (e) {
        if (e instanceof ConflictError) {
          lastError = e;
          continue;
        }
        throw e;
      }
    }
    throw lastError ?? new AppError('Could not update slots. Please retry.');
  } catch (e) {
    return toFailure(e);
  }
}

export async function withdrawApplication(input: {
  applicationId: string;
}): Promise<ActionResult> {
  try {
    const user = await requireUser();
    const { applicationId } = z
      .object({ applicationId: z.string().min(1) })
      .parse(input);
    const pitchId = await prisma.$transaction(async (tx) => {
      const app = await tx.application.findUnique({
        where: { id: applicationId },
      });
      if (!app || app.userId !== user.id) {
        throw new AppError('Application not found.');
      }
      if (app.status === 'WITHDRAWN') return app.pitchId;
      if (app.status === 'ACCEPTED') {
        await tx.roleSlot.updateMany({
          where: { id: app.roleSlotId, filledSlots: { gt: 0 } },
          data: { filledSlots: { decrement: 1 } },
        });
      }
      await tx.application.update({
        where: { id: app.id },
        data: { status: 'WITHDRAWN', decidedAt: new Date() },
      });
      await syncStatuses(tx, app.pitchId);
      return app.pitchId;
    });
    revalidatePath(`/pitch/${pitchId}`);
    revalidatePath('/workspace');
    return ok();
  } catch (e) {
    return toFailure(e);
  }
}
