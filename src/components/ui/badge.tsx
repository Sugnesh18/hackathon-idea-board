import type { ReactNode } from 'react';

type Tone = 'slate' | 'indigo' | 'emerald' | 'amber' | 'sky' | 'rose';

const TONE_CLASSES: Record<Tone, string> = {
  slate:
    'bg-slate-100/90 text-slate-700 border-slate-200/80 dark:bg-slate-800/80 dark:text-slate-300 dark:border-slate-700',
  indigo:
    'bg-indigo-50/90 text-indigo-700 border-indigo-200/80 dark:bg-indigo-950/70 dark:text-indigo-300 dark:border-indigo-800/80',
  emerald:
    'bg-emerald-50/90 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800/80',
  amber:
    'bg-amber-50/90 text-amber-800 border-amber-200/80 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800/80',
  sky: 'bg-sky-50/90 text-sky-700 border-sky-200/80 dark:bg-sky-950/70 dark:text-sky-300 dark:border-sky-800/80',
  rose: 'bg-rose-50/90 text-rose-700 border-rose-200/80 dark:bg-rose-950/70 dark:text-rose-300 dark:border-rose-800/80',
};

const STATUS_TONE: Record<string, Tone> = {
  OPEN: 'emerald',
  FULL: 'amber',
  CLOSED: 'slate',
  PENDING: 'sky',
  ACCEPTED: 'emerald',
  REJECTED: 'rose',
  WAITLISTED: 'amber',
  WITHDRAWN: 'slate',
};

export function statusTone(status: string): Tone {
  return STATUS_TONE[status] ?? 'slate';
}

export function Badge({
  tone = 'slate',
  className = '',
  children,
}: {
  tone?: Tone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium tracking-tight transition-colors ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
