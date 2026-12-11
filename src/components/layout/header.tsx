import Link from 'next/link';
import { Lightbulb, Plus } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { AuthControls } from '@/components/layout/auth-modal';
import { ThemeToggle } from '@/components/layout/theme-toggle';

export async function Header() {
  const user = await getCurrentUser();

  const pendingCount = user
    ? await prisma.application.count({
        where: { pitch: { authorId: user.id }, status: 'PENDING' },
      })
    : 0;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/75 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/75">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-base font-bold tracking-tight text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-slate-50"
          >
            <Lightbulb className="h-5 w-5 text-indigo-600 dark:text-indigo-400" aria-hidden />
            <span>HackBoard</span>
          </Link>
          <nav aria-label="Primary" className="flex items-center gap-3 sm:gap-4">
            <Link
              href="/"
              className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-slate-300 dark:hover:text-white"
            >
              Feed
            </Link>
            <Link
              href="/workspace"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-slate-300 dark:hover:text-white"
            >
              <span>My Workspace</span>
              {pendingCount > 0 && (
                <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-indigo-600 px-1.5 py-0.5 text-[11px] font-semibold text-white">
                  {pendingCount}
                </span>
              )}
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/pitch/new"
            className="inline-flex items-center gap-1 rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white shadow-sm transition-colors hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden />
            <span>New Pitch</span>
          </Link>
          <ThemeToggle />
          <AuthControls
            currentUser={
              user
                ? { id: user.id, name: user.name, college: user.college }
                : null
            }
          />
        </div>
      </div>
    </header>
  );
}
