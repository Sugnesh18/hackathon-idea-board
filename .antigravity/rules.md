# Hackathon Team & Idea Board — Antigravity Rules

## Role
You are implementing the attached Masterplan exactly. Do not redesign the architecture, rename files, or change the schema unless a step explicitly says so. If the Masterplan is ambiguous or contradicts itself, stop and ask instead of guessing.

## Locked stack (do not change)
Next.js 15 App Router, React 19, TypeScript strict, Tailwind CSS 3.4, lucide-react, Zod 3, Prisma 6 with SQLite, Vitest. One repo, one origin: no Express, no separate API, no CORS config.

## Dependency policy
- Allowed packages: next, react, react-dom, typescript, tailwindcss, postcss, autoprefixer, lucide-react, zod, prisma, @prisma/client, tsx, vitest, server-only, eslint, eslint-config-next, @types/node, @types/react, @types/react-dom.
- Before adding ANY other dependency, stop and ask. Never add UI kits, animation libraries (framer-motion etc.), state libraries (redux, zustand), or CSS-in-JS.
- Never run `npm audit fix --force` and never upgrade major versions.
- Use exact installs from the Masterplan; commit the lockfile.

## TypeScript rules
- `strict: true` and `noUncheckedIndexedAccess: true`. No `any`, no `@ts-ignore`, no `@ts-expect-error`, no non-null assertions (`!`) on database results.
- Server Actions have explicit return types `Promise<ActionResult<T>>` and never throw to the client.
- All external input (forms, action args, searchParams) is parsed with Zod from `src/lib/validation.ts`.
- Files starting with 'use server' export only async functions (types allowed).
- Named exports everywhere except Next.js special files (page, layout, loading, error, not-found).
- Keep each file under 250 lines; split components rather than growing files.

## Server / client boundary
- Server Components by default. Add 'use client' only to the leaf files listed in the Masterplan tree.
- Never import `prisma` or `server-only` modules from a Client Component.
- Do not pass Date objects, class instances or Prisma models to Client Components; serialize first.
- Never call `Date.now()`, `new Date()` or `Math.random()` during render of a Client Component.
- `params` and `searchParams` are Promises in Next 15: always await them.

## Database rules
- Only use `src/lib/prisma.ts` (singleton). Never instantiate PrismaClient elsewhere except `prisma/seed.ts`.
- Slot changes happen only inside `prisma.$transaction` using the compare-and-swap pattern from Section 3.6, followed by `syncStatuses`.
- No raw SQL. No SQLite-only features. Changing the database must require only the provider and DATABASE_URL.
- Never edit generated migration files by hand. Create changes with `npx prisma migrate dev --name <change>`.

## UI and CSS rules
- Tailwind utility classes only. No CSS modules, no inline style objects except dynamic widths for progress bars, no new global CSS beyond Tailwind directives.
- Every interactive element is keyboard accessible with a visible focus ring; icon-only buttons have aria-label.
- Reserve space for async content (skeletons with fixed heights) to avoid layout shift.
- Do not add images, webfonts or animation beyond transition-colors and animate-pulse.

## Terminal safety
- Allowed: npm install (approved packages), npm run dev|build|lint|typecheck|test, npx prisma generate|migrate dev|db seed|studio, npx tsc --noEmit, git status|add|commit.
- Forbidden without explicit user approval: sudo, rm -rf outside this project, deleting dev.db or the migrations folder, `prisma migrate reset` (allowed only through `npm run db:reset`), curl or wget piped into a shell, global installs (-g), editing files outside the project, git push --force.
- Run the dev server in one background terminal on port 3000 and reuse it; never start duplicates.
- If the same error persists after two fix attempts, stop and report the exact error and what you tried instead of looping.

## Verification gates (run after every milestone)
1. `npm run typecheck` passes with zero errors.
2. `npm run lint` passes with zero errors.
3. `npm run build` succeeds.
4. `npm run test` passes (from Milestone 2 onward).
5. Open the app in the browser and complete the milestone's manual checks; capture a screenshot and confirm there are no console errors or hydration warnings.
6. Only then commit with message `milestone-N: <summary>` and continue.

## Definition of done for any task
Code compiles, matches the Masterplan contracts exactly, handles loading/empty/error states, and has been exercised in the browser or by a test.
