'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { deletePitch, setPitchClosed } from '@/actions/pitch';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { useToast } from '@/components/ui/toast';

export function OwnerActions({
  pitchId,
  status,
}: {
  pitchId: string;
  status: string;
}) {
  const router = useRouter();
  const toast = useToast();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const isClosed = status === 'CLOSED';

  function onToggleClose() {
    startTransition(async () => {
      const res = await setPitchClosed({ pitchId, closed: !isClosed });
      if (!res.success) {
        toast.error(res.error);
        return;
      }
      router.refresh();
    });
  }

  function onConfirmDelete() {
    startTransition(async () => {
      const res = await deletePitch({ pitchId });
      if (!res.success) {
        toast.error(res.error);
        return;
      }
      setConfirmOpen(false);
      router.push('/');
      router.refresh();
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Link
        href={`/pitch/${pitchId}/edit`}
        className="inline-flex items-center rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
      >
        Edit
      </Link>
      <Button
        variant="secondary"
        size="sm"
        disabled={pending}
        onClick={onToggleClose}
      >
        {isClosed ? 'Reopen Pitch' : 'Close Pitch'}
      </Button>
      <Button
        variant="danger"
        size="sm"
        disabled={pending}
        onClick={() => setConfirmOpen(true)}
      >
        Delete
      </Button>

      <Modal
        open={confirmOpen}
        onClose={() => !pending && setConfirmOpen(false)}
        title="Delete pitch?"
      >
        <p className="text-sm text-slate-600">
          This permanently removes the pitch, its role slots, applications, and
          Q&amp;A comments.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button
            variant="secondary"
            size="sm"
            disabled={pending}
            onClick={() => setConfirmOpen(false)}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            size="sm"
            disabled={pending}
            onClick={onConfirmDelete}
          >
            {pending ? 'Deleting…' : 'Confirm Delete'}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
