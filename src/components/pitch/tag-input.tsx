'use client';

import { useState } from 'react';
import { MAX_TAGS } from '@/lib/constants';
import { Button } from '@/components/ui/button';

export function TagInput({
  tags,
  onChange,
  error,
}: {
  tags: string[];
  onChange: (next: string[]) => void;
  error?: string;
}) {
  const [draft, setDraft] = useState('');

  function addTag() {
    const clean = draft.trim().toLowerCase().slice(0, 24);
    if (!clean || tags.includes(clean) || tags.length >= MAX_TAGS) {
      setDraft('');
      return;
    }
    onChange([...tags, clean]);
    setDraft('');
  }

  return (
    <div>
      <label
        htmlFor="pitch-tags"
        className="block text-sm font-medium text-slate-800"
      >
        Tech Stack Tags ({tags.length}/{MAX_TAGS})
      </label>
      <div className="mt-1 flex gap-2">
        <input
          id="pitch-tags"
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ',') {
              e.preventDefault();
              addTag();
            }
          }}
          placeholder="Type a tag (e.g. react) and press Enter"
          aria-invalid={!!error}
          aria-describedby={error ? 'err-tags' : undefined}
          className="flex-1 rounded-md border border-slate-300 px-3 py-1.5 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        />
        <Button
          variant="secondary"
          size="sm"
          onClick={addTag}
          disabled={tags.length >= MAX_TAGS}
        >
          Add tag
        </Button>
      </div>
      {tags.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {tags.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => onChange(tags.filter((x) => x !== t))}
              aria-label={`Remove tag ${t}`}
              className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100"
            >
              {t} ×
            </button>
          ))}
        </div>
      )}
      {error && (
        <p id="err-tags" className="mt-1 text-xs text-rose-600">
          {error}
        </p>
      )}
    </div>
  );
}
