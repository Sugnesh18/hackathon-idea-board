import { describe, it, expect, vi, beforeEach } from 'vitest';
import { PrismaClient } from '@prisma/client';

vi.mock('server-only', () => ({}));
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));

let currentUserId = '';
vi.mock('@/lib/auth', () => ({
  requireUser: async () => ({ id: currentUserId }),
  getCurrentUser: async () => ({ id: currentUserId }),
  USER_COOKIE: 'hb_user_id',
}));

import { applyToRole, decideApplication } from '@/actions/application';
import { updatePitch } from '@/actions/pitch';
import { toggleUpvote } from '@/actions/upvote';
import { hashPassword, verifyPassword } from '@/lib/password';

const prisma = new PrismaClient();

async function resetDb() {
  await prisma.comment.deleteMany();
  await prisma.upvote.deleteMany();
  await prisma.application.deleteMany();
  await prisma.roleSlot.deleteMany();
  await prisma.pitch.deleteMany();
  await prisma.user.deleteMany();
}

describe('transaction & invariant tests', () => {
  beforeEach(async () => {
    await resetDb();
  });

  it('T1: two simultaneous accepts for the last slot give exactly one ACCEPTED and filledSlots = 1', async () => {
    const owner = await prisma.user.create({
      data: { name: 'Owner', email: 'o@t.dev', college: 'T' },
    });
    const a = await prisma.user.create({
      data: { name: 'A', email: 'a@t.dev', college: 'T' },
    });
    const b = await prisma.user.create({
      data: { name: 'B', email: 'b@t.dev', college: 'T' },
    });
    const pitch = await prisma.pitch.create({
      data: {
        title: 'Race test pitch',
        hackathonName: 'T',
        track: 'Web',
        problemStatement: 'x'.repeat(40),
        proposedSolution: 'y'.repeat(40),
        authorId: owner.id,
        roles: { create: [{ title: 'Dev', totalSlots: 1 }] },
      },
      include: { roles: true },
    });
    const role = pitch.roles[0];
    if (!role) throw new Error('role missing');

    const mk = (userId: string) =>
      prisma.application.create({
        data: {
          userId,
          roleSlotId: role.id,
          pitchId: pitch.id,
          message: 'm'.repeat(25),
          portfolioUrl: 'https://example.com',
        },
      });
    const [appA, appB] = await Promise.all([mk(a.id), mk(b.id)]);

    currentUserId = owner.id;
    const results = await Promise.all([
      decideApplication({ applicationId: appA.id, decision: 'ACCEPT' }),
      decideApplication({ applicationId: appB.id, decision: 'ACCEPT' }),
    ]);

    expect(results.filter((r) => r.success)).toHaveLength(1);
    const finalRole = await prisma.roleSlot.findUniqueOrThrow({
      where: { id: role.id },
    });
    expect(finalRole.filledSlots).toBe(1);
    expect(finalRole.status).toBe('FULL');
    const accepted = await prisma.application.count({
      where: { roleSlotId: role.id, status: 'ACCEPTED' },
    });
    expect(accepted).toBe(1);
  });

  it('T2: toggleUpvote({ desired: true }) twice leaves upvoteCount unchanged after the first call', async () => {
    const owner = await prisma.user.create({
      data: { name: 'Owner', email: 'o2@t.dev', college: 'T' },
    });
    const voter = await prisma.user.create({
      data: { name: 'Voter', email: 'v2@t.dev', college: 'T' },
    });
    const pitch = await prisma.pitch.create({
      data: {
        title: 'Upvote test pitch',
        hackathonName: 'T',
        track: 'Web',
        problemStatement: 'x'.repeat(40),
        proposedSolution: 'y'.repeat(40),
        authorId: owner.id,
        roles: { create: [{ title: 'Dev', totalSlots: 1 }] },
      },
    });

    currentUserId = voter.id;
    const first = await toggleUpvote({ pitchId: pitch.id, desired: true });
    const second = await toggleUpvote({ pitchId: pitch.id, desired: true });

    expect(first.success).toBe(true);
    expect(second.success).toBe(true);
    expect(first.data?.upvoteCount).toBe(1);
    expect(second.data?.upvoteCount).toBe(1);

    const updated = await prisma.pitch.findUniqueOrThrow({
      where: { id: pitch.id },
      select: { upvoteCount: true },
    });
    expect(updated.upvoteCount).toBe(1);
  });

  it('T3: applying to your own pitch fails', async () => {
    const owner = await prisma.user.create({
      data: { name: 'Owner', email: 'o3@t.dev', college: 'T' },
    });
    const pitch = await prisma.pitch.create({
      data: {
        title: 'Self apply pitch',
        hackathonName: 'T',
        track: 'Web',
        problemStatement: 'x'.repeat(40),
        proposedSolution: 'y'.repeat(40),
        authorId: owner.id,
        roles: { create: [{ title: 'Dev', totalSlots: 1 }] },
      },
      include: { roles: true },
    });
    const role = pitch.roles[0];
    if (!role) throw new Error('role missing');

    currentUserId = owner.id;
    const res = await applyToRole({
      roleSlotId: role.id,
      message: 'm'.repeat(25),
      portfolioUrl: 'https://example.com',
    });

    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.error).toMatch(/own pitch/i);
    }
  });

  it('T4: applying to a FULL role stores WAITLISTED', async () => {
    const owner = await prisma.user.create({
      data: { name: 'Owner', email: 'o4@t.dev', college: 'T' },
    });
    const applicant = await prisma.user.create({
      data: { name: 'Applicant', email: 'a4@t.dev', college: 'T' },
    });
    const pitch = await prisma.pitch.create({
      data: {
        title: 'Full role pitch',
        hackathonName: 'T',
        track: 'Web',
        problemStatement: 'x'.repeat(40),
        proposedSolution: 'y'.repeat(40),
        status: 'FULL',
        authorId: owner.id,
        roles: {
          create: [
            { title: 'Dev', totalSlots: 1, filledSlots: 1, status: 'FULL' },
          ],
        },
      },
      include: { roles: true },
    });
    const role = pitch.roles[0];
    if (!role) throw new Error('role missing');

    currentUserId = applicant.id;
    const res = await applyToRole({
      roleSlotId: role.id,
      message: 'm'.repeat(25),
      portfolioUrl: 'https://example.com',
    });

    expect(res.success).toBe(true);
    expect(res.data?.status).toBe('WAITLISTED');
  });

  it('T5: rejecting an ACCEPTED member frees the slot and returns the pitch to OPEN', async () => {
    const owner = await prisma.user.create({
      data: { name: 'Owner', email: 'o5@t.dev', college: 'T' },
    });
    const member = await prisma.user.create({
      data: { name: 'Member', email: 'm5@t.dev', college: 'T' },
    });
    const pitch = await prisma.pitch.create({
      data: {
        title: 'Reopen pitch',
        hackathonName: 'T',
        track: 'Web',
        problemStatement: 'x'.repeat(40),
        proposedSolution: 'y'.repeat(40),
        status: 'FULL',
        authorId: owner.id,
        roles: {
          create: [
            { title: 'Dev', totalSlots: 1, filledSlots: 1, status: 'FULL' },
          ],
        },
      },
      include: { roles: true },
    });
    const role = pitch.roles[0];
    if (!role) throw new Error('role missing');

    const app = await prisma.application.create({
      data: {
        userId: member.id,
        roleSlotId: role.id,
        pitchId: pitch.id,
        status: 'ACCEPTED',
        message: 'm'.repeat(25),
        portfolioUrl: 'https://example.com',
      },
    });

    currentUserId = owner.id;
    const res = await decideApplication({
      applicationId: app.id,
      decision: 'REJECT',
    });

    expect(res.success).toBe(true);
    expect(res.data?.roleFilled).toBe(0);
    expect(res.data?.roleFull).toBe(false);
    expect(res.data?.pitchStatus).toBe('OPEN');
  });

  it('T6: a non-owner calling decideApplication fails', async () => {
    const owner = await prisma.user.create({
      data: { name: 'Owner', email: 'o6@t.dev', college: 'T' },
    });
    const applicant = await prisma.user.create({
      data: { name: 'Applicant', email: 'a6@t.dev', college: 'T' },
    });
    const stranger = await prisma.user.create({
      data: { name: 'Stranger', email: 's6@t.dev', college: 'T' },
    });
    const pitch = await prisma.pitch.create({
      data: {
        title: 'Authz pitch',
        hackathonName: 'T',
        track: 'Web',
        problemStatement: 'x'.repeat(40),
        proposedSolution: 'y'.repeat(40),
        authorId: owner.id,
        roles: { create: [{ title: 'Dev', totalSlots: 1 }] },
      },
      include: { roles: true },
    });
    const role = pitch.roles[0];
    if (!role) throw new Error('role missing');

    const app = await prisma.application.create({
      data: {
        userId: applicant.id,
        roleSlotId: role.id,
        pitchId: pitch.id,
        message: 'm'.repeat(25),
        portfolioUrl: 'https://example.com',
      },
    });

    currentUserId = stranger.id;
    const res = await decideApplication({
      applicationId: app.id,
      decision: 'ACCEPT',
    });

    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.error).toMatch(/only the pitch owner/i);
    }
  });

  it('T7: reject-after-accept reopens role and allows accepting a waitlisted applicant', async () => {
    const owner = await prisma.user.create({
      data: { name: 'Owner', email: 'o7@t.dev', college: 'T' },
    });
    const m1 = await prisma.user.create({
      data: { name: 'M1', email: 'm7a@t.dev', college: 'T' },
    });
    const m2 = await prisma.user.create({
      data: { name: 'M2', email: 'm7b@t.dev', college: 'T' },
    });
    const pitch = await prisma.pitch.create({
      data: {
        title: 'Reopen & promote pitch',
        hackathonName: 'T',
        track: 'Web',
        problemStatement: 'x'.repeat(40),
        proposedSolution: 'y'.repeat(40),
        status: 'FULL',
        authorId: owner.id,
        roles: {
          create: [
            { title: 'Dev', totalSlots: 1, filledSlots: 1, status: 'FULL' },
          ],
        },
      },
      include: { roles: true },
    });
    const role = pitch.roles[0];
    if (!role) throw new Error('role missing');

    const acceptedApp = await prisma.application.create({
      data: {
        userId: m1.id,
        roleSlotId: role.id,
        pitchId: pitch.id,
        status: 'ACCEPTED',
        message: 'm'.repeat(25),
        portfolioUrl: 'https://example.com',
      },
    });
    const waitlistedApp = await prisma.application.create({
      data: {
        userId: m2.id,
        roleSlotId: role.id,
        pitchId: pitch.id,
        status: 'WAITLISTED',
        message: 'm'.repeat(25),
        portfolioUrl: 'https://example.com',
      },
    });

    currentUserId = owner.id;
    const rej = await decideApplication({
      applicationId: acceptedApp.id,
      decision: 'REJECT',
    });
    expect(rej.success).toBe(true);
    expect(rej.data?.roleFull).toBe(false);
    expect(rej.data?.pitchStatus).toBe('OPEN');

    const acc = await decideApplication({
      applicationId: waitlistedApp.id,
      decision: 'ACCEPT',
    });
    expect(acc.success).toBe(true);
    expect(acc.data?.roleFilled).toBe(1);
    expect(acc.data?.roleFull).toBe(true);
    expect(acc.data?.pitchStatus).toBe('FULL');
  });

  it('T8: updatePitch cannot lower totalSlots below filledSlots', async () => {
    const owner = await prisma.user.create({
      data: { name: 'Owner', email: 'o8@t.dev', college: 'T' },
    });
    const pitch = await prisma.pitch.create({
      data: {
        title: 'Slot floor pitch',
        hackathonName: 'T',
        track: 'Web',
        problemStatement: 'x'.repeat(40),
        proposedSolution: 'y'.repeat(40),
        authorId: owner.id,
        roles: {
          create: [
            { title: 'Dev', totalSlots: 2, filledSlots: 2, status: 'FULL' },
          ],
        },
      },
      include: { roles: true },
    });
    const role = pitch.roles[0];
    if (!role) throw new Error('role missing');

    currentUserId = owner.id;
    const res = await updatePitch({
      pitchId: pitch.id,
      title: 'Slot floor pitch updated',
      hackathonName: 'Test Hack',
      track: 'Web',
      problemStatement: 'x'.repeat(40),
      proposedSolution: 'y'.repeat(40),
      techStack: ['react'],
      roles: [{ id: role.id, title: 'Dev', totalSlots: 1 }],
    });

    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.error).toMatch(/already has 2 accepted/i);
    }
    const unchanged = await prisma.roleSlot.findUniqueOrThrow({
      where: { id: role.id },
    });
    expect(unchanged.totalSlots).toBe(2);
  });

  it('T9: hashPassword and verifyPassword validate scrypt hashes', () => {
    const hash = hashPassword('password123');
    expect(verifyPassword('password123', hash)).toBe(true);
    expect(verifyPassword('wrongpass', hash)).toBe(false);
  });
});
