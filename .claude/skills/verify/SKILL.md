---
name: verify
description: Boots the VivanceData learn Next.js dev server without a database and checks that the pricing page renders, the health endpoint answers and the auth proxy rejects an anonymous API call.
---

# Verify learn

No database or secrets are needed for this check. Pages that read course data, sign-in and `npm run test:e2e` need `DATABASE_URL` (PostgreSQL) and `JWT_SECRET` in `.env`; this skill does not cover them.

1. Install: `npm ci` (its postinstall generates the Prisma client with a placeholder URL).
2. Start, probe and stop in one command:

   ```bash
   (npm run dev -- -p 3141 >/dev/null 2>&1 &)
   for i in $(seq 90); do curl -fsS -o /dev/null localhost:3141/pricing && break; sleep 1; done
   curl -sS -o pricing.html -w '%{http_code}\n' localhost:3141/pricing
   grep -o '<title>[^<]*</title>' pricing.html
   curl -sS -w '\n%{http_code}\n' localhost:3141/api/health
   curl -sS -o /dev/null -w '%{http_code}\n' localhost:3141/api/progress/lessons
   pkill -f 'next dev --turbopack -p 314[1]'; rm pricing.html
   ```

3. Expected:
   - `200` and `<title>Pricing | Vivancedata</title>`
   - `/api/health`: JSON with `"redis":{"status":"not_configured",...,"mode":"in-memory"}`. Without a database it is `503` with `"status":"unhealthy"` and `"database":{"status":"down",...}`; with `DATABASE_URL` set it is `200` and `"database":{"status":"up"}`.
   - `/api/progress/lessons`: `401` (the JWT check in `src/proxy.ts`).

`next dev` writes an untracked `AGENTS.md` at the repo root; delete it, do not commit it.

For UI changes run `npm run build && npm run verify:ui` (Playwright screenshots on port 3100, no database).
