'use client';

import { useOptimistic, useState, useTransition } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ChevronUp } from 'lucide-react';
import { toggleUpvote } from '@/actions/upvote';
import { useToast } from '@/components/ui/toast';

type S = { upvoted: boolean; count: number };

export function UpvoteButton(props: {
  pitchId: string;
  initialUpvoted: boolean;
  initialCount: number;
  signedIn: boolean;
}) {
  const [confirmed, setConfirmed] = useState<S>({
    upvoted: props.initialUpvoted,
    count: props.initialCount,
  });
  const [view, setView] = useOptimistic(confirmed, (_cur: S, next: S) => next);
  const [pending, startTransition] = useTransition();
  const toast = useToast();
  const reduced = useReducedMotion();

  function onClick() {
    if (!props.signedIn) {
      toast.error('Please sign in to upvote.');
      return;
    }
    if (pending) return;
    const desired = !view.upvoted;
    startTransition(async () => {
      setView({ upvoted: desired, count: view.count + (desired ? 1 : -1) });
      const res = await toggleUpvote({ pitchId: props.pitchId, desired });
      if (res.success && res.data) {
        setConfirmed({
          upvoted: res.data.upvoted,
          count: res.data.upvoteCount,
        });
      } else {
        toast.error(res.error ?? 'Could not save your upvote.');
      }
    });
  }

  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={reduced ? undefined : { scale: 0.92 }}
      transition={{ type: 'spring', stiffness: 500, damping: 25 }}
      aria-pressed={view.upvoted}
      aria-label={view.upvoted ? 'Remove upvote' : 'Upvote this pitch'}
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
        view.upvoted
          ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-950/70 dark:text-indigo-300'
          : 'border-slate-300 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
      }`}
    >
      <motion.span
        animate={
          reduced
            ? undefined
            : view.upvoted
              ? { scale: [1, 1.25, 1] }
              : { scale: 1 }
        }
        transition={{ duration: 0.2 }}
        className="inline-flex"
      >
        <ChevronUp className="h-4 w-4" aria-hidden />
      </motion.span>
      <span className="tabular-nums">{view.count}</span>
    </motion.button>
  );
}
