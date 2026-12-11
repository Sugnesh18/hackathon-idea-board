'use client';

import { useOptimistic, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { applyToRole } from '@/actions/application';
import { applySchema } from '@/lib/validation';
import { Badge, statusTone } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { useToast } from '@/components/ui/toast';

export function ApplyModal({
  roleSlotId,
  roleTitle,
  isFull,
  initialStatus,
  signedIn,
}: {
  roleSlotId: string;
  roleTitle: string;
  isFull: boolean;
  initialStatus: string | null;
  signedIn: boolean;
}) {
  const router = useRouter();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [confirmedStatus, setConfirmedStatus] = useState<string | null>(
    initialStatus
  );
  const [viewStatus, setViewStatus] = useOptimistic(
    confirmedStatus,
    (_cur: string | null, next: string | null) => next
  );
  const [message, setMessage] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (viewStatus && viewStatus !== 'WITHDRAWN') {
    const label =
      viewStatus.charAt(0) + viewStatus.slice(1).toLowerCase();
    return <Badge tone={statusTone(viewStatus)}>{label}</Badge>;
  }

  function onTrigger() {
    if (!signedIn) {
      toast.error('Please sign in to apply.');
      return;
    }
    setError(null);
    setOpen(true);
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const parsed = applySchema.safeParse({
      roleSlotId,
      message,
      portfolioUrl,
    });
    if (!parsed.success) {
      const fe = parsed.error.flatten().fieldErrors;
      setError(
        fe.message?.[0] ?? fe.portfolioUrl?.[0] ?? 'Please check your inputs.'
      );
      return;
    }

    startTransition(async () => {
      setViewStatus(isFull ? 'WAITLISTED' : 'PENDING');
      const res = await applyToRole(parsed.data);
      if (res.success && res.data) {
        setConfirmedStatus(res.data.status);
        setOpen(false);
        setMessage('');
        setPortfolioUrl('');
        router.refresh();
      } else {
        setError(res.error ?? 'Could not submit application.');
      }
    });
  }

  return (
    <>
      <Button
        variant={isFull ? 'secondary' : 'primary'}
        size="sm"
        onClick={onTrigger}
      >
        {!signedIn ? 'Sign in to apply' : isFull ? 'Join waitlist' : 'Apply'}
      </Button>

      <Modal
        open={open}
        onClose={() => !pending && setOpen(false)}
        title={isFull ? `Join waitlist: ${roleTitle}` : `Apply: ${roleTitle}`}
      >
        <form onSubmit={onSubmit} noValidate className="space-y-4">
          {error && (
            <div
              role="alert"
              className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800"
            >
              {error}
            </div>
          )}

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor={`apply-msg-${roleSlotId}`}
                className="block text-sm font-medium text-slate-800"
              >
                Why are you a good fit?
              </label>
              <span className="text-xs text-slate-500">
                {message.trim().length}/500
              </span>
            </div>
            <textarea
              id={`apply-msg-${roleSlotId}`}
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Share relevant experience or what you want to build (20+ chars)"
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            />
          </div>

          <div>
            <label
              htmlFor={`apply-url-${roleSlotId}`}
              className="block text-sm font-medium text-slate-800"
            >
              GitHub / Portfolio URL
            </label>
            <input
              id={`apply-url-${roleSlotId}`}
              type="url"
              value={portfolioUrl}
              onChange={(e) => setPortfolioUrl(e.target.value)}
              placeholder="https://github.com/username"
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={pending}
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={pending}>
              {pending
                ? 'Submitting…'
                : isFull
                  ? 'Join waitlist'
                  : 'Submit Application'}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
