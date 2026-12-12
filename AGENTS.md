# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## How we work

`.claude/settings.json` loads four plugins from the `lorenzos-claude-code`
marketplace (gr8monk3ys/skills), in every clone and every cloud session. Use
them every time, not only when one happens to trigger:

- **Matt Pocock's skills** (`mattpocock-skills`) for the engineering process:
  `grilling` before building something new, `tdd` for any behaviour change,
  `diagnosing-bugs` for bugs, `code-review` before calling work done and `pr`
  for the PR body. Prefer them over overlapping skills from other plugins.
- **Impeccable** for any UI, layout, styling or on-screen copy: run
  `/impeccable critique` or `/impeccable audit` on it before you're done.
- **Ponytail** is always on: the simplest code that works, no unrequested
  abstractions or dependencies. Run `ponytail-review` on the diff before
  opening a PR and cut what the task didn't need.
- **Tests:** `./scripts/verify` is the fast gate (`npm run verify` minus the
  Next.js build: lint, content markdownlint, types, unit and integration tests
  with their 85% coverage floors; no database). A hook runs it before a
  session can finish and won't let it end while it fails. Still run
  `npm run verify` (and `npm run verify:ui` for UI) before a PR, as "Checks"
  says. Never skip, weaken or delete a test to get it green.

## Project Overview

VivanceData Learning Platform - A production-ready Next.js educational platform for AI and data science courses with structured learning paths, interactive content, and community features.

**Tech Stack:**
- Next.js 16+ (App Router with Turbopack)
- React 19 + TypeScript
- Prisma ORM with PostgreSQL (Neon-ready)
- Custom JWT authentication (jose + bcryptjs)
- Tailwind CSS + shadcn/ui components
- Zod validation on all API endpoints
- Jest + React Testing Library

## Development Commands

**Setup:**
```bash
npm install                    # Install dependencies
npx prisma migrate dev         # Run database migrations
npm run db:seed               # Seed database with sample data
```

**Development:**
```bash
npm run dev                   # Start dev server with Turbopack (http://localhost:3000)
npm run build                 # Production build
npm start                     # Start production server
npm run lint                  # Run ESLint
```

**Testing:**
```bash
npm test                      # Run all tests with Jest
npm run test:watch            # Run tests in watch mode
npm test -- path/to/test      # Run specific test file
```

**Database:**
```bash
npm run prisma:studio         # Open Prisma Studio GUI
npx prisma migrate dev        # Create and apply new migration
npx prisma generate           # Regenerate Prisma Client
npx prisma migrate deploy     # Apply migrations (production)
```

## Checks

Run `npm run verify` before opening a PR. It runs exactly what the required CI
jobs run (`verify:lint`, `verify:typecheck`, `verify:unit`, `verify:integration`,
`verify:build`); CI calls the same stages. `npm run verify:ui` (after a build)
takes the Playwright screenshots + trace CI uploads as the `ui-evidence` artifact.

Each test stage prints a `VERIFY stage=... tests=... passed=... failed=... skipped=...`
line (from `scripts/verify-summary.mjs`). Paste those lines into the PR body
under "Evidence".

## Critical Architecture Patterns

### 1. Two-Layer Security Model

**Layer 1: Middleware Authentication** (`src/proxy.ts`)
> Next.js 16 renamed `middleware.ts` to `proxy.ts`; the file exports `proxy`
> plus a `config.matcher`. References to "middleware" below mean this file.
- All `/api/*` routes (except `/api/auth/*`) require JWT authentication
- JWT validated from HTTP-only cookie OR `Authorization: Bearer <token>` header
- User info extracted and injected into request headers: `x-user-id`, `x-user-email`, `x-user-name`
- Rate limiting enforced: 5 req/15min for auth endpoints (the `/api/auth/me` session check uses the API budget), 100 req/15min for API

**Layer 2: Route Authorization** (`src/lib/authorization.ts`)
- Individual routes use `requireOwnership(request, userId, resourceName)`
- Verifies authenticated user (from header) matches resource owner (from request body)
- Throws `UnauthorizedError` if mismatch

**CRITICAL**: When adding new API routes that accept `userId` in request body, you MUST add authorization:

```typescript
import { requireOwnership } from '@/lib/authorization'
import { parseRequestBody } from '@/lib/api-errors'

export async function POST(request: NextRequest) {
  const body = await parseRequestBody(request, mySchema)

  // REQUIRED: Verify user owns this resource
  requireOwnership(request, body.userId, 'quiz submission')

  // ... business logic
}
```

**Protected endpoints requiring authorization:**
- `/api/progress/lessons` - User progress tracking
- `/api/projects` - Project submissions
- `/api/quiz/submit` - Quiz submissions
- `/api/discussions` - Creating discussions
- `/api/discussions/[id]/replies` - Creating replies

Patterns 2 (standardized API route) and 3 (type adapters for JSON-as-string
fields) are in the skills listed under "On-demand reference" below.

### 4. Next.js 16+ Dynamic Routes

**BREAKING CHANGE**: Next.js 16 made `params` async (Promise wrapper).

**Correct pattern** for routes like `[id]`:

```typescript
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }  // Promise wrapper
) {
  const { id } = await params  // MUST await
  // ... use id
}
```

**Affected files** (already fixed):
- `src/app/api/lessons/[id]/route.ts`
- `src/app/api/projects/[id]/review/route.ts`
- `src/app/api/discussions/[id]/replies/route.ts`

## On-demand reference

- API route structure, error classes, Zod schemas, endpoint workflows: `.claude/skills/learn-api-routes/SKILL.md`
- Type adapters, models, enums, migration workflow, content sources: `.claude/skills/learn-data-model/SKILL.md`
- Security requirements, testing, production deployment, code style: `docs/CLAUDE_REFERENCE.md`

## Environment Variables

**Required** (see `.env.example`):
```bash
DATABASE_URL="postgresql://USER:PASSWORD@HOST/DB?sslmode=require"  # Neon/PostgreSQL
JWT_SECRET="change-to-secure-random-string"   # Generate: openssl rand -base64 32
ALLOWED_ORIGINS="http://localhost:3000,..."   # Comma-separated
NODE_ENV="development"                         # development | production
```

**Optional**:
```bash
TEST_ADMIN_EMAIL, TEST_ADMIN_PASSWORD, TEST_USER_EMAIL, TEST_USER_PASSWORD  # For seeding
MAX_REQUESTS_PER_MINUTE, NEXT_PUBLIC_APP_URL
```

## Agent skills

### Issue tracker

GitHub Issues on `Vivancedata/learn`, via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

The five canonical roles, label string equal to role name. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` + `docs/adr/` at the repo root. See `docs/agents/domain.md`.
