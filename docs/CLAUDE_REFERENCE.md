# Reference moved from CLAUDE.md

Security requirements, testing, production deployment and code style, moved verbatim from `CLAUDE.md` to keep that file short.

## Security Requirements

### Password Requirements
- Minimum 8 characters
- At least one uppercase letter (A-Z)
- At least one lowercase letter (a-z)
- At least one number (0-9)
- Hashed with bcryptjs, 10 salt rounds

### JWT Configuration
- Algorithm: HS256
- Secret: `JWT_SECRET` environment variable
- Expiration: 7 days
- Storage: HTTP-only cookie (secure in production, SameSite=Lax)

### Rate Limiting
- Auth endpoints: **5 requests / 15 minutes per IP**
- API endpoints: **100 requests / 15 minutes per IP**
- Returns 429 with `Retry-After` header
- Includes `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset` headers

### Security Headers (all responses)
- Content-Security-Policy (CSP) - configured in `next.config.ts`
- Strict-Transport-Security (HSTS) - 1 year, includeSubDomains, preload
- X-Content-Type-Options: nosniff
- X-Frame-Options: DENY
- X-XSS-Protection: 1; mode=block
- Referrer-Policy: strict-origin-when-cross-origin
- Permissions-Policy: camera=(), microphone=(), geolocation=()

### CORS
- Configured in `src/lib/cors.ts`
- Allowed origins from `ALLOWED_ORIGINS` env var (comma-separated)
- Preflight request handling for OPTIONS

## Testing

**Configuration**: `jest.config.mjs` with module aliases (`@/` → `src/`)

**Current coverage**: 26 suites / 493 tests passing. Coverage thresholds are
enforced in CI (`test:unit:coverage` / `test:integration:coverage` via
`scripts/check-coverage-threshold.js`, currently 85%) rather than by a number
hardcoded here — run `npm test -- --coverage` for the live figure.

**Test structure**:
- Tests in `__tests__/` directories or `*.test.ts(x)` files
- Use `@testing-library/react` for components
- Use `@testing-library/jest-dom` for matchers

**Run tests**:
```bash
npm test                        # All tests
npm run test:watch             # Watch mode
npm test -- path/to/test.test.ts  # Single file
npm test -- --coverage          # With coverage report
```

**Mocking patterns**:
- Mock Prisma with `jest.mock('@/lib/db')` and `@ts-expect-error` for mock implementations
- Mock auth with `jest.mock('@/lib/auth')` for `requireAuth` and `getUserId`
- Use `as any` in test files for partial Prisma data (add `/* eslint-disable @typescript-eslint/no-explicit-any */`)

## Production Deployment

See `docs/PRODUCTION_CHECKLIST.md` for the complete guide.

**Critical steps**:
1. Generate secure JWT secret: `openssl rand -base64 32`
2. Set `ALLOWED_ORIGINS` for your domain
3. Use PostgreSQL: `DATABASE_URL="postgresql://user:pass@host:5432/db"`
4. Run `npx prisma migrate deploy` (not `migrate dev`)
5. Set `NODE_ENV=production`
6. Build: `npm run build`
7. Verify: `npm audit` (0 high/critical; 3 moderate remain from Next.js's
   bundled postcss — see commit history / `overrides` in package.json)
8. Start: `npm start`

**Production Status**:
- 0 high/critical advisories; 3 moderate (Next.js bundled postcss)
- 26 suites / 493 tests passing; coverage gated in CI
- Complete authentication & authorization
- All security headers configured
- Rate limiting active
- Full error handling

## Code Style

**Enforced via ESLint** (`npx eslint src --ext .ts,.tsx`):
- TypeScript strict mode
- No explicit `any` (except test files)
- Single quotes, no semicolons
- 2-space indentation

**Naming conventions**:
- Components: `PascalCase.tsx`
- Utilities: `camelCase.ts`
- Tests: `*.test.ts`
- Constants: `SCREAMING_SNAKE_CASE`

