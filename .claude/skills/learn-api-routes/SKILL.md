---
name: learn-api-routes
description: Reference for writing or changing an API route in this repo - the standard route structure and error classes in src/lib/api-errors.ts, the Zod schemas in src/lib/validations.ts, and the step-by-step workflows for adding a protected endpoint, a Prisma model with a JSON field, and frontend error handling. Load before editing anything under src/app/api.
---

# API routes (moved verbatim from CLAUDE.md)

### 2. Standardized API Pattern

**All API routes** follow this exact structure using `src/lib/api-errors.ts`:

```typescript
import { apiSuccess, handleApiError, parseRequestBody, NotFoundError, HTTP_STATUS } from '@/lib/api-errors'
import { mySchema } from '@/lib/validations'
import { requireOwnership } from '@/lib/authorization'
import prisma from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    // 1. Parse & validate request body with Zod
    const body = await parseRequestBody(request, mySchema)

    // 2. Authorization check (if userId in body)
    requireOwnership(request, body.userId, 'resource-name')

    // 3. Business logic
    const result = await prisma.model.create({ data: body })

    // 4. Return standardized success
    return apiSuccess(result, HTTP_STATUS.CREATED)
  } catch (error) {
    // 5. Centralized error handling
    return handleApiError(error)
  }
}
```

**Response formats** (auto-handled by helpers):
- Success: `{ data: {...}, timestamp: "2025-..." }`
- Error: `{ error: "Not Found", message: "...", details: {...}, timestamp: "2025-..." }`

**Available error classes:**
- `NotFoundError(resourceName)` → 404
- `ValidationError(message, details)` → 400
- `UnauthorizedError(message)` → 401
- `ForbiddenError(message)` → 403
- `ApiError(statusCode, message, details)` → custom

## Validation Layer (Zod)

All user input validated by schemas in `src/lib/validations.ts`:

**Auth schemas:**
- `signUpSchema` - Email, password (min 8 chars, uppercase, lowercase, number), name, githubUsername
- `signInSchema` - Email, password

**Course schemas:**
- `courseIdSchema`, `lessonIdSchema`, `courseAndLessonSchema`

**Progress schemas:**
- `markLessonCompleteSchema` - userId (UUID), courseId, lessonId (UUID)
- `submitQuizSchema` - userId, courseId, lessonId, answers (number[])

**Project schemas:**
- `projectSubmissionSchema` - userId, lessonId, githubUrl (validated regex), liveUrl?, notes?
- `reviewProjectSchema` - submissionId, status (enum), feedback (10-2000 chars), reviewedBy

**Discussion schemas:**
- `createDiscussionSchema` - userId, content (10-5000 chars), courseId OR lessonId required
- `createReplySchema` - userId, discussionId, content (1-2000 chars)

**Pagination:**
- `paginationSchema` - page (default 1), limit (1-100, default 10)

**Helper functions:**
- `validate(schema, data)` - Returns `{ success: true, data }` or `{ success: false, errors }`
- `formatZodErrors(zodError)` - Converts to `{ fieldName: "error message" }`

## Common Development Workflows

### Adding a Protected API Endpoint

```typescript
// 1. Create Zod schema in src/lib/validations.ts
export const mySchema = z.object({
  userId: z.string().uuid(),
  data: z.string().min(1),
})

// 2. Create route in src/app/api/my-endpoint/route.ts
import { apiSuccess, handleApiError, parseRequestBody, HTTP_STATUS } from '@/lib/api-errors'
import { requireOwnership } from '@/lib/authorization'
import { mySchema } from '@/lib/validations'
import prisma from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const body = await parseRequestBody(request, mySchema)
    requireOwnership(request, body.userId, 'my-resource')

    const result = await prisma.myModel.create({ data: body })
    return apiSuccess(result, HTTP_STATUS.CREATED)
  } catch (error) {
    return handleApiError(error)
  }
}
```

Middleware automatically enforces authentication. No additional code needed.

### Adding Prisma Model with JSON Field

```prisma
// 1. Add to prisma/schema.prisma
model MyModel {
  id        String   @id @default(uuid())
  jsonField String   // JSON stored as string for compatibility
}
```

```bash
# 2. Create migration
npx prisma migrate dev --name add_my_model
```

```typescript
// 3. Create type adapter in src/lib/type-adapters.ts
import type { MyModel as PrismaMyModel } from '@prisma/client'

export function adaptMyModel(prisma: PrismaMyModel): MyModel {
  return {
    id: prisma.id,
    jsonField: safeJsonParse<string[]>(prisma.jsonField, []),
  }
}
```

```typescript
// 4. Use adapter in API route
const prismaData = await prisma.myModel.findMany()
const adapted = prismaData.map(adaptMyModel)
return apiSuccess(adapted)
```

### Frontend Error Handling

React Error Boundaries configured in `src/app/layout.tsx`:
- `ErrorBoundary` - Global React error catcher
- `ApiErrorBoundary` - API/network error handler

Errors automatically caught and displayed with recovery UI.

