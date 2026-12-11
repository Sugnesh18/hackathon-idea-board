import Link from 'next/link';
import { Badge, statusTone } from '@/components/ui/badge';
import { ProgressBar } from '@/components/ui/progress-bar';
import { OwnerActions } from '@/components/pitch/owner-actions';
import type { WorkspaceData } from '@/lib/workspace-queries';

export function MyPitches({
  pitches,
}: {
  pitches: WorkspaceData['myPitches'];
}) {
  if (pitches.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <p className="text-sm text-slate-600">
          You haven&apos;t posted a pitch yet —{' '}
          <Link
            href="/pitch/new"
            className="font-medium text-indigo-600 hover:underline"
          >
            New Pitch
          </Link>
        </p>
      </div>
    );
  }

  return (
    <ul className="space-y-4">
      {pitches.map((p) => (
        <li
          key={p.id}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="indigo">{p.track}</Badge>
                <Badge tone={statusTone(p.status)}>{p.status}</Badge>
                {p.pendingCount > 0 && (
                  <Badge tone="sky">{p.pendingCount} pending</Badge>
                )}
              </div>
              <h2 className="mt-2 text-lg font-semibold text-slate-900">
                <Link href={`/pitch/${p.id}`} className="hover:underline">
                  {p.title}
                </Link>
              </h2>
              <p className="text-xs text-slate-500">
                {p.hackathonName} · {p.upvoteCount} upvotes
              </p>
            </div>
            <OwnerActions pitchId={p.id} status={p.status} />
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {p.roles.map((r) => (
              <div
                key={r.id}
                className="rounded-lg border border-slate-100 bg-slate-50 p-3"
              >
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-800">
                    {r.title}
                  </span>
                  <Badge tone={statusTone(r.status)}>{r.status}</Badge>
                </div>
                <ProgressBar
                  value={r.filledSlots}
                  max={r.totalSlots}
                  label={`${r.title} slots`}
                />
              </div>
            ))}
          </div>
        </li>
      ))}
    </ul>
  );
}
