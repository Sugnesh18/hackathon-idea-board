import { getCurrentUser } from '@/lib/auth';
import { getWorkspaceData } from '@/lib/workspace-queries';
import { VtLink } from '@/components/ui/vt-link';
import { MyPitches } from '@/components/workspace/my-pitches';
import { ReviewQueue } from '@/components/workspace/review-queue';
import { MyApplications } from '@/components/workspace/my-applications';

type Tab = 'pitches' | 'review' | 'applications';

export default async function WorkspacePage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-bold text-slate-900">My Workspace</h1>
          <p className="mt-2 text-sm text-slate-600">
            Please sign in to view your pitches, review applicants, and track
            your applications.
          </p>
        </div>
      </main>
    );
  }

  const sp = await searchParams;
  const data = await getWorkspaceData(user.id);
  const defaultTab: Tab = data.pendingCount > 0 ? 'review' : 'pitches';
  const tab: Tab =
    sp.tab === 'pitches' || sp.tab === 'review' || sp.tab === 'applications'
      ? sp.tab
      : defaultTab;

  const tabs: { id: Tab; label: string; count?: number }[] = [
    { id: 'pitches', label: 'My Pitches', count: data.myPitches.length },
    { id: 'review', label: 'Review Queue', count: data.pendingCount },
    {
      id: 'applications',
      label: 'My Applications',
      count: data.myApplications.length,
    },
  ];

  return (
    <main className="page-enter mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-50">
            My Workspace
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Signed in as {user.name} ({user.college})
          </p>
        </div>
      </div>

      <nav
        aria-label="Workspace tabs"
        className="mb-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-slate-800"
      >
        {tabs.map((t) => {
          const active = tab === t.id;
          return (
            <VtLink
              key={t.id}
              href={`/workspace?tab=${t.id}`}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                active
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white text-slate-700 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <span>{t.label}</span>
              {t.count !== undefined && t.count > 0 && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-xs ${
                    active
                      ? 'bg-indigo-500 text-white'
                      : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {t.count}
                </span>
              )}
            </VtLink>
          );
        })}
      </nav>

      <div key={tab} className="page-enter">
        {tab === 'pitches' && <MyPitches pitches={data.myPitches} />}
        {tab === 'review' && <ReviewQueue pitches={data.reviewPitches} />}
        {tab === 'applications' && (
          <MyApplications applications={data.myApplications} />
        )}
      </div>
    </main>
  );
}
