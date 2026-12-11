import type { Prisma } from '@prisma/client';

export async function syncStatuses(
  tx: Prisma.TransactionClient,
  pitchId: string
) {
  const roles = await tx.roleSlot.findMany({
    where: { pitchId },
    select: { id: true, totalSlots: true, filledSlots: true, status: true },
  });
  for (const r of roles) {
    const next = r.filledSlots >= r.totalSlots ? 'FULL' : 'OPEN';
    if (next !== r.status) {
      await tx.roleSlot.update({ where: { id: r.id }, data: { status: next } });
    }
  }
  const pitch = await tx.pitch.findUniqueOrThrow({
    where: { id: pitchId },
    select: { status: true },
  });
  if (pitch.status === 'CLOSED') return; // CLOSED is manual and sticky
  const allFull =
    roles.length > 0 && roles.every((r) => r.filledSlots >= r.totalSlots);
  const next = allFull ? 'FULL' : 'OPEN';
  if (next !== pitch.status) {
    await tx.pitch.update({ where: { id: pitchId }, data: { status: next } });
  }
}
