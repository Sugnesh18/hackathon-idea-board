'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { withdrawApplication } from '@/actions/application';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { useToast } from '@/components/ui/toast';

export function WithdrawButton({ applicationId }: { applicationId: string }) {
  const router = useRouter();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  function onConfirm() {
    startTransition(async () => {
      const res = await withdrawApplication({ applicationId });
      if (!res.success) {
        toast.error(res.error);
        return;
      }
      setOpen(false);
      router.refresh();
    });
  }

  return (
    <>
      <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>
        Withdraw
      </Button>
      <Modal
        open={open}
        onClose={() => !pending && setOpen(false)}
        title="Withdraw application?"
      >
        <p className="text-sm text-slate-600">
          If you were already accepted, withdrawing will free your slot for
          another teammate.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button
            variant="secondary"
            size="sm"
            disabled={pending}
            onClick={() => setOpen(false)}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            size="sm"
            disabled={pending}
            onClick={onConfirm}
          >
            {pending ? 'Withdrawing…' : 'Confirm Withdraw'}
          </Button>
        </div>
      </Modal>
    </>
  );
}
