# CollabSpace AI — Frontend

Next.js 16 (App Router, Cache Components) · React 19 · strict TypeScript · Tailwind v4 · TanStack Query · Zod · Axios.

Real backend only (`https://collabspace.huma-volve.com/api/v1`). No mock data.

## Run

```bash
npm install
cp .env.example .env.local      # optional; defaults point at the hosted backend
npm run dev                     # http://localhost:3000
npm run build && npm start      # production
npm test                        # unit tests (vitest)
npm run typecheck && npm run lint
```

## Architecture

```
src/
  app/                 routing only: (auth)/ (app)/ api/ route handlers, error/not-found/loading
  core/
    http/              axios client, ApiError, zod envelope + pagination normalisers
    auth/              httpOnly session cookie, token exchange, role → capability map
    config/            zod-validated server env
  features/<name>/     schemas (zod) · api (services) · hooks (react-query) · components
  shared/              design system (ui/), layout (navbar, page header), lib (format, forms)
  proxy.ts             optimistic route guard (cookie presence)
```

**Security model (BFF).** The Sanctum bearer token never reaches browser JavaScript. Login/register/social
sign-in are Route Handlers that store the token in an **httpOnly, SameSite=Lax** cookie; the browser's
Axios instance talks to `/api/proxy/*`, which attaches the token server-side, pins the upstream origin,
forwards only the headers the backend needs, and clears the cookie on a 401. UI role checks
(`core/auth/permissions.ts`) are convenience only — every mutation still surfaces backend 403s.

**Data flow.** Every response is parsed with Zod at the service boundary (`core/http/client.ts`); the four
different pagination shapes the backend emits are normalised to one `Page<T>`; inconsistent enum casing
(`in_progress` vs `In Progress`) is normalised in `shared/domain/task.ts`.

## Known limitations

- Team Member role was not verified against a live account (UI gating is a convenience; the backend is the authority).
- Google sign-in needs backend OAuth configuration to complete.
- Chat uses 8s polling; real-time (Reverb) client credentials are not documented.
- Figma elements with no matching API (month-over-month deltas, direct messages) are not invented.
