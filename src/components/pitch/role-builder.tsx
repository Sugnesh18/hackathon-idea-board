'use client';

import { Plus, Trash2 } from 'lucide-react';
import { MAX_ROLES_PER_PITCH, MAX_SLOTS_PER_ROLE } from '@/lib/constants';
import { Button } from '@/components/ui/button';

export type RoleDraft = {
  key: string;
  id?: string;
  title: string;
  description: string;
  totalSlots: number;
  filledSlots: number;
};

const ROLE_SUGGESTIONS = [
  'Frontend Dev',
  'Backend Dev',
  'ML Engineer',
  'UI/UX Designer',
  'Embedded Engineer',
  'Pitch/Presenter',
];

export function RoleBuilder({
  roles,
  onChange,
  errors,
}: {
  roles: RoleDraft[];
  onChange: (next: RoleDraft[]) => void;
  errors?: string[];
}) {
  function addRole() {
    if (roles.length >= MAX_ROLES_PER_PITCH) return;
    onChange([
      ...roles,
      {
        key: crypto.randomUUID(),
        title: '',
        description: '',
        totalSlots: 1,
        filledSlots: 0,
      },
    ]);
  }

  function updateRole(key: string, patch: Partial<RoleDraft>) {
    onChange(roles.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  }

  function removeRole(key: string) {
    if (roles.length <= 1) return;
    onChange(roles.filter((r) => r.key !== key));
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-sm font-medium text-slate-800">
            Team Roles ({roles.length}/{MAX_ROLES_PER_PITCH})
          </span>
          {errors && errors.length > 0 && (
            <p className="text-xs text-rose-600">{errors[0]}</p>
          )}
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={addRole}
          disabled={roles.length >= MAX_ROLES_PER_PITCH}
        >
          <Plus className="h-3.5 w-3.5" aria-hidden />
          <span>Add role</span>
        </Button>
      </div>

      <datalist id="role-title-suggestions">
        {ROLE_SUGGESTIONS.map((s) => (
          <option key={s} value={s} />
        ))}
      </datalist>

      <ul className="space-y-3">
        {roles.map((role, idx) => {
          const minSlots = Math.max(1, role.filledSlots);
          const locked = role.filledSlots > 0;
          return (
            <li
              key={role.key}
              className="rounded-lg border border-slate-200 bg-slate-50 p-3"
            >
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  list="role-title-suggestions"
                  value={role.title}
                  onChange={(e) =>
                    updateRole(role.key, { title: e.target.value })
                  }
                  placeholder={`Role ${idx + 1} title (e.g. Frontend Dev)`}
                  aria-label={`Role ${idx + 1} title`}
                  className="min-w-[180px] flex-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                />

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label={`Decrease slots for role ${idx + 1}`}
                    disabled={role.totalSlots <= minSlots}
                    onClick={() =>
                      updateRole(role.key, {
                        totalSlots: Math.max(minSlots, role.totalSlots - 1),
                      })
                    }
                    className="h-8 w-8 rounded-md border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    min={minSlots}
                    max={MAX_SLOTS_PER_ROLE}
                    value={role.totalSlots}
                    aria-label={`Slots for role ${idx + 1}`}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (Number.isNaN(val)) return;
                      updateRole(role.key, {
                        totalSlots: Math.min(
                          MAX_SLOTS_PER_ROLE,
                          Math.max(minSlots, Math.trunc(val))
                        ),
                      });
                    }}
                    className="w-12 rounded-md border border-slate-300 bg-white py-1 text-center text-sm tabular-nums text-slate-900"
                  />
                  <button
                    type="button"
                    aria-label={`Increase slots for role ${idx + 1}`}
                    disabled={role.totalSlots >= MAX_SLOTS_PER_ROLE}
                    onClick={() =>
                      updateRole(role.key, {
                        totalSlots: Math.min(
                          MAX_SLOTS_PER_ROLE,
                          role.totalSlots + 1
                        ),
                      })
                    }
                    className="h-8 w-8 rounded-md border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  aria-label={`Remove role ${idx + 1}`}
                  disabled={roles.length <= 1 || locked}
                  title={
                    locked
                      ? 'Cannot remove a role with accepted members'
                      : 'Remove role'
                  }
                  onClick={() => removeRole(role.key)}
                  className="rounded-md p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40"
                >
                  <Trash2 className="h-4 w-4" aria-hidden />
                </button>
              </div>

              <input
                type="text"
                value={role.description}
                onChange={(e) =>
                  updateRole(role.key, { description: e.target.value })
                }
                placeholder="Optional role description (skills or responsibilities)"
                aria-label={`Role ${idx + 1} description`}
                className="mt-2 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              />
              {locked && (
                <p className="mt-1 text-xs text-slate-500">
                  {role.filledSlots} accepted member(s) — minimum {minSlots}{' '}
                  slot(s).
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
