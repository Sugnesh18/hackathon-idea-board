import Link from 'next/link';
import { Badge, statusTone } from '@/components/ui/badge';
import { ProgressBar } from '@/components/ui/progress-bar';
import { ApplyModal } from '@/components/pitch/apply-modal';

export type RoleListItem = {
  id: string;
  title: string;
  description: string | null;
  totalSlots: number;
  filledSlots: number;
  status: string;
  viewerApplication: { id: string; status: string } | null;
};

export function RoleList({
  roles,
  pitchStatus,
  isAuthor,
  signedIn,
}: {
  roles: RoleListItem[];
  pitchStatus: string;
  isAuthor: boolean;
  signedIn: boolean;
}) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-base font-semibold text-slate-900">Open Roles</h2>
      <ul className="mt-4 space-y-4">
        {roles.map((r) => (
          <li key={r.id} className="rounded-lg border border-slate-200 p-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-900">
                {r.title}
              </h3>
              <Badge tone={statusTone(r.status)}>{r.status}</Badge>
            </div>
            {r.description && (
              <p className="mt-1 text-xs text-slate-600">{r.description}</p>
            )}
            <div className="mt-2.5">
              <ProgressBar
                value={r.filledSlots}
                max={r.totalSlots}
                label={`${r.title} slots`}
              />
            </div>
            <div className="mt-3">
              {isAuthor ? (
                <Link
                  href="/workspace?tab=review"
                  className="text-xs font-medium text-indigo-600 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                >
                  Review applicants in Workspace →
                </Link>
              ) : pitchStatus === 'CLOSED' ? (
                <button
                  type="button"
                  disabled
                  className="rounded-md border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-400"
                >
                  Closed
                </button>
              ) : (
                <ApplyModal
                  key={`${r.id}-${r.viewerApplication?.status ?? 'none'}`}
                  roleSlotId={r.id}
                  roleTitle={r.title}
                  isFull={r.status === 'FULL'}
                  initialStatus={r.viewerApplication?.status ?? null}
                  signedIn={signedIn}
                />
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
