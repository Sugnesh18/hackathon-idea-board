import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import { PitchForm } from '@/components/pitch/pitch-form';

export default async function NewPitchPage() {
  const user = await getCurrentUser();

  return (
    <main className="mx-auto max-w-3xl px-4 py-6 sm:px-6">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-bold text-slate-900">Post a New Pitch</h1>
        <Link
          href="/"
          className="text-sm font-medium text-indigo-600 hover:underline"
        >
          ← Back to feed
        </Link>
      </div>
      {!user ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <p className="text-sm text-slate-600">
            Please sign in to post a pitch.
          </p>
        </div>
      ) : (
        <PitchForm mode="create" />
      )}
    </main>
  );
}
