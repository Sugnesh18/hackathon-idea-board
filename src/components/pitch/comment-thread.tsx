'use client';

import { useOptimistic, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { addComment } from '@/actions/comment';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';

export type SerializedReply = {
  id: string;
  body: string;
  createdAt: string;
  authorId: string;
  author: { id: string; name: string; college: string };
};

export type SerializedComment = SerializedReply & {
  replies: SerializedReply[];
};

const dateFmt = new Intl.DateTimeFormat('en-IN', {
  dateStyle: 'medium',
  timeZone: 'UTC',
});

export function CommentThread({
  pitchId,
  pitchAuthorId,
  initialComments,
  initialCount,
  currentUser,
}: {
  pitchId: string;
  pitchAuthorId: string;
  initialComments: SerializedComment[];
  initialCount: number;
  currentUser: { id: string; name: string; college: string } | null;
}) {
  const router = useRouter();
  const toast = useToast();
  const [pending, startTransition] = useTransition();
  const [body, setBody] = useState('');
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [replyBody, setReplyBody] = useState('');

  const [optimisticComments, addOptimistic] = useOptimistic(
    initialComments,
    (
      state: SerializedComment[],
      action: { tempId: string; body: string; parentId?: string }
    ) => {
      if (!currentUser) return state;
      const item: SerializedReply = {
        id: action.tempId,
        body: action.body,
        createdAt: '',
        authorId: currentUser.id,
        author: currentUser,
      };
      if (!action.parentId) {
        return [...state, { ...item, replies: [] }];
      }
      return state.map((c) =>
        c.id === action.parentId ? { ...c, replies: [...c.replies, item] } : c
      );
    }
  );

  function submitTopLevel(e: React.FormEvent) {
    e.preventDefault();
    if (!currentUser) {
      toast.error('Please sign in to comment.');
      return;
    }
    const text = body.trim();
    if (!text) return;
    const tempId = `temp-${crypto.randomUUID()}`;
    setBody('');
    startTransition(async () => {
      addOptimistic({ tempId, body: text });
      const res = await addComment({ pitchId, body: text });
      if (!res.success) {
        toast.error(res.error);
        return;
      }
      router.refresh();
    });
  }

  function submitReply(parentId: string) {
    if (!currentUser) {
      toast.error('Please sign in to reply.');
      return;
    }
    const text = replyBody.trim();
    if (!text) return;
    const tempId = `temp-${crypto.randomUUID()}`;
    setReplyBody('');
    setReplyTo(null);
    startTransition(async () => {
      addOptimistic({ tempId, body: text, parentId });
      const res = await addComment({ pitchId, body: text, parentId });
      if (!res.success) {
        toast.error(res.error);
        return;
      }
      router.refresh();
    });
  }

  const displayCount = Math.max(
    initialCount,
    optimisticComments.reduce((acc, c) => acc + 1 + c.replies.length, 0)
  );

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-base font-semibold text-slate-900">
        Q&amp;A ({displayCount})
      </h2>

      <form onSubmit={submitTopLevel} className="mt-4 space-y-2">
        <label htmlFor="new-question" className="sr-only">
          Ask a question
        </label>
        <textarea
          id="new-question"
          rows={2}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder={
            currentUser
              ? 'Ask a question about the pitch, tech stack, or roles...'
              : 'Sign in to ask a question'
          }
          className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        />
        <div className="flex justify-end">
          <Button type="submit" size="sm" disabled={pending || !body.trim()}>
            Post Question
          </Button>
        </div>
      </form>

      {optimisticComments.length === 0 ? (
        <p className="mt-4 text-sm text-slate-500">No questions yet.</p>
      ) : (
        <ul className="mt-5 space-y-4">
          {optimisticComments.map((c) => (
            <li
              key={c.id}
              className="rounded-lg border border-slate-100 bg-slate-50 p-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <span className="font-semibold text-slate-800">
                    {c.author.name}
                  </span>
                  {c.authorId === pitchAuthorId && (
                    <Badge tone="indigo">Author</Badge>
                  )}
                  <span>
                    {c.createdAt
                      ? dateFmt.format(new Date(c.createdAt))
                      : 'Just now'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setReplyTo(replyTo === c.id ? null : c.id)
                  }
                  className="text-xs font-medium text-indigo-600 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                >
                  Reply
                </button>
              </div>
              <p className="mt-1 text-sm text-slate-700">{c.body}</p>

              {c.replies.length > 0 && (
                <ul className="mt-3 space-y-2 border-l-2 border-slate-200 pl-3">
                  {c.replies.map((r) => (
                    <li key={r.id}>
                      <div className="flex items-center gap-2 text-xs text-slate-600">
                        <span className="font-semibold text-slate-800">
                          {r.author.name}
                        </span>
                        {r.authorId === pitchAuthorId && (
                          <Badge tone="indigo">Author</Badge>
                        )}
                      </div>
                      <p className="mt-0.5 text-sm text-slate-700">{r.body}</p>
                    </li>
                  ))}
                </ul>
              )}

              {replyTo === c.id && (
                <div className="mt-3 flex gap-2">
                  <input
                    type="text"
                    value={replyBody}
                    onChange={(e) => setReplyBody(e.target.value)}
                    placeholder="Write a reply..."
                    aria-label="Reply text"
                    className="flex-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                  />
                  <Button
                    size="sm"
                    disabled={pending || !replyBody.trim()}
                    onClick={() => submitReply(c.id)}
                  >
                    Send
                  </Button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
