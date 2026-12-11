import Link from 'next/link';
import { Badge, statusTone } from '@/components/ui/badge';
import { WithdrawButton } from '@/components/workspace/withdraw-button';
import type { WorkspaceData } from '@/lib/workspace-queries';

const dateFmt = new Intl.DateTimeFormat('en-IN', {
  dateStyle: 'medium',
  timeZone: 'UTC',
});

const CAN_WITHDRAW = new Set(['PENDING', 'WAITLISTED', 'ACCEPTED']);

export function MyApplications({
  applications,
}: {
  applications: WorkspaceData['myApplications'];
}) {
  if (applications.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <p className="text-sm text-slate-600">
          You haven&apos;t applied to any roles yet —{' '}
          <Link href="/" className="font-medium text-indigo-600 hover:underline">
            Browse ideas.
          </Link>
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3 font-medium">Pitch</th>
              <th className="px-4 py-3 font-medium">Role</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Applied</th>
              <th className="px-4 py-3 text-right font-medium">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {applications.map((a) => (
              <tr key={a.id}>
                <td className="px-4 py-3 font-medium text-slate-900">
                  <Link
                    href={`/pitch/${a.pitch.id}`}
                    className="hover:underline"
                  >
                    {a.pitch.title}
                  </Link>
                </td>
                <td className="px-4 py-3 text-slate-700">{a.roleSlot.title}</td>
                <td className="px-4 py-3">
                  <Badge tone={statusTone(a.status)}>{a.status}</Badge>
                </td>
                <td className="px-4 py-3 text-slate-500">
                  {dateFmt.format(new Date(a.createdAt))}
                </td>
                <td className="px-4 py-3 text-right">
                  {CAN_WITHDRAW.has(a.status) && (
                    <WithdrawButton applicationId={a.id} />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="space-y-3 md:hidden">
        {applications.map((a) => (
          <li
            key={a.id}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <div className="flex items-start justify-between gap-2">
              <Link
                href={`/pitch/${a.pitch.id}`}
                className="text-sm font-semibold text-slate-900 hover:underline"
              >
                {a.pitch.title}
              </Link>
              <Badge tone={statusTone(a.status)}>{a.status}</Badge>
            </div>
            <p className="mt-1 text-xs text-slate-600">
              {a.roleSlot.title} · {dateFmt.format(new Date(a.createdAt))}
            </p>
            {CAN_WITHDRAW.has(a.status) && (
              <div className="mt-3">
                <WithdrawButton applicationId={a.id} />
              </div>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
