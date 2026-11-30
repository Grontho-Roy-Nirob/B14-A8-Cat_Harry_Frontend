<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# StudioSpace — frontend

Single Next.js 16 App Router package (no workspaces). `src/app` routes; `src/components/ui`
are generated shadcn primitives; app components live in `src/components/{HomePage,studio,booking,authentication}`;
hand-written models are in `src/types/`, small helpers in `src/lib/`.
`src/app/layout.tsx` mounts Navbar, Footer and Toaster on every route — don't re-add them to pages.
Routes: `/`, `/login`, `/register`, `/forgot-password`, `/studios`, `/studios/[id]`,
`/studios/edit/[id]`, `/add-studio`, `/my-listings`, `/my-bookings`, `/host-bookings`, `/not-found`.

## Commands

- `npm run dev` / `npm run build` / `npm start`; `npm run lint` → plain `eslint` (flat config);
  `next lint` no longer exists in Next 16.
- Typecheck: `npx next typegen` then `npx tsc --noEmit`. Generated `PageProps` / `LayoutProps`
  (used by `layout.tsx`) don't exist until typegen or a dev/build run.
- No test runner or test script — don't invent test commands.
- Baseline `npm run lint` exits 1 with exactly 1 pre-existing `react-hooks/set-state-in-effect`
  error in generated `src/components/ui/carousel.tsx:98`, 0 warnings. Add no new errors.

## Backend, API auth, and env

- Separate Express API in sibling repo `../B14-A8-Cat_Harry_Backend` (port 8000); start it
  separately for any data-backed page — both servers must run. There is no API client layer
  (`src/lib/api.ts` does not exist): server pages and client components
  call `fetch(process.env.NEXT_PUBLIC_API_URL + "/...")` directly, usually with
  `cache: "no-store"`.
- **Every API call except `GET /studios` and `GET /featured-studios` needs
  `Authorization: Bearer <JWT>`.** The backend's `verifyToken` middleware checks it with `jose`
  against this app's `/api/auth/jwks`; a bare fetch 401s. Use `getTokenFromServer()` in server
  pages and `getTokenFromClient()` in client components (`src/lib/getTokenFrom{Server,Client}.ts`).
  The `jwt()` plugin in `src/lib/auth.ts` mints those tokens — don't remove it. (The sibling
  backend's own AGENTS.md wrongly claims JWT auth is absent; trust its `index.js`.)
- Endpoints: `GET /studios`, `/featured-studios`, `/studio/:id`, `/my-listings/:email`,
  `/my-bookings/:email`; `POST /add-studio`, `/booking`; `PATCH /studio/:id`,
  `/my-bookings/:id`, `/my-bookings/:id/confirm`; `DELETE /studio/:id`, `/my-bookings/:id`.
  Backend forces booking `status: "Pending"` on POST; invoices show only for Confirmed/Completed.
- `.env` is gitignored but present locally: `MONGODB_URI`, `MONGODB_DB`, `BETTER_AUTH_SECRET`,
  `BETTER_AUTH_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `NEXT_PUBLIC_API_URL`,
  `NEXT_PUBLIC_CLIENT_URL` (unused in `src/`). `NEXT_PUBLIC_API_URL` must be reachable from both
  browser and Next server; the backend resolves `$CLIENT_URL/api/auth/jwks`, so `CLIENT_URL`
  must point back at this frontend. Manual test login (from README): `siyam@gmail.com` /
  `Siyam1234`.

## Data-flow gotchas

- `/studios` is the exception to no-store: it fetches with `next: { revalidate: 60 }` (ISR).
  `revalidateStudios()` in `src/components/authentication/route.ts` (a `"use server"` module,
  despite the name — not an API route) calls `revalidatePath("/studios")` but silently no-ops
  without a session; `StudioForm` / `DeleteListingDialog` call it after add/edit/delete. Preserve it.
  The other delete component, `DeleteStudioDialog` (studio detail page), does NOT revalidate — it
  deletes then `redirect("/studios")`. Don't conflate the two dialogs.
- `?category=` on `/studios` only sets `initialCategory`; filtering, search and sort are
  client-side in `studios-grid.tsx`.
- Home `Banner` (client) fetches `/studios` and slides with **Swiper** (`swiper/react`);
  `Featured` (client) fetches `/featured-studios`; `featured-studios.tsx` is a presentational grid
  with no `"use client"`. The generated Embla `components/ui/carousel.tsx` is unused by app code
  (and is the source of the baseline lint error).
- Booking: `BookingCard` POSTs `/booking` twice — customer record, then a host copy keyed to
  `studio.ownerEmail` with `isHostNotification: true` and `bookingRef` = customer's `insertedId`.
  `/host-bookings` and `/my-bookings` both read `/my-bookings/:email` and split on
  `isHostNotification`; host confirm/reject PATCHes both ids (confirm → `/confirm`, reject →
  status `Cancelled`). Preserve this split.
- Available hours are computed client-side from `/my-bookings/:email` for both owner and guest;
  slot keys are 12-hour strings like `"9:00 AM"` and existing bookings rely on that format
  (`toHourKey` in `BookingCard`). Non-Cancelled bookings block their hour range.
- Auth lives **in this frontend**, not the API: `src/lib/auth.ts` (Better Auth + MongoDB adapter,
  email/password min length 6, Google OAuth, `jwt()` plugin + JWT cookie cache) is mounted once by
  `src/app/api/auth/[...all]/route.ts` via `toNextJsHandler(auth)` — this route also serves
  `/api/auth/jwks` for the backend. Browser uses `src/lib/auth-client.ts` (`BETTER_AUTH_URL`);
  server pages use `auth.api.getSession({ headers: await headers() })`. `src/proxy.ts` (not
  `middleware.ts`) guards `/add-studio`, `/my-listings`, `/my-bookings`, `/host-bookings`,
  `/studios/edit/*`, redirecting to `/login`. Don't add a second `/api/auth` route or
  `middleware.ts` (deprecated in Next 16).
- Forgot-password is a custom `"use server"` action `forgotPassword` in
  `src/components/authentication/route.ts`: two-step flow (email check, then set password), uses
  Better Auth's internal adapter, requires upper + lower case (stricter than signup), then
  hashes/writes the password and deletes existing sessions. No email is sent.
- Invoices are generated client-side with jsPDF (`src/lib/invoice.ts`); they fall back to
  `GET /studio/:id` when a booking lacks `ownerName` / `ownerEmail`.
- `StudioForm` downscales photos to a base64 data URL ≤90 KB (Express body limit) and stores it
  in `imageUrl`; there is no upload endpoint. Ratings are derived deterministically from the
  studio id (`src/lib/studio.ts`), since the API has no rating field. Types are hand-written in
  `src/types/`, not generated.

## Non-obvious stack facts

- React Compiler is enabled (`reactCompiler: true`): plain components, no manual `useMemo` /
  `useCallback` for performance.
- Use `src/components/LoadingStates.tsx` (`LoadingLabel`, `HeroSkeleton`, `ContentSkeleton`,
  `PageLoading`, `FormLoading`) for every route `loading.tsx` and Suspense fallback — branded
  orange spinner plus skeleton blocks, not plain text.
- shadcn style is `base-nova` on **Base UI** (`@base-ui/react`); use part / `render` props, never
  `@radix-ui/*` (`components.json`).
- `cn` comes from the `cn` package, re-exported by `src/lib/utils.ts`; `clsx` and
  `tailwind-merge` are not installed.
- Tailwind v4 only: no `tailwind.config.*` or PostCSS config; `@tailwindcss/turbopack` loader is
  under top-level `turbopack` in `next.config.ts`; tokens live in `src/app/globals.css`
  (`@theme inline`, `:root` / `.dark`, `--brand` → `text-brand` / `bg-brand`).
- `@/*` → `src/*`. `<Image>` allows only `images.unsplash.com` and `images.pexels.com` unless you
  add a host to `images.remotePatterns` in `next.config.ts`.
- Next 16: `params`, `searchParams`, `cookies`, `headers` are async-only: `const { id } = await params`.
