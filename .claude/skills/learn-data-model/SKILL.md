---
name: learn-data-model
description: Reference for this repo's Prisma data model - the type adapters that parse JSON-as-string fields, model relationships and enums, schema notes, the migration workflow, and where course content comes from (database plus markdown). Load before editing prisma/schema.prisma, src/lib/type-adapters.ts or src/lib/content.ts.
---

# Data model (moved verbatim from CLAUDE.md)

### 3. Type Adapter Pattern (Critical for Data Compatibility)

**Problem**: Several schema fields intentionally store JSON arrays as strings. Prisma types don't match application types.

**Solution**: Type adapters in `src/lib/type-adapters.ts` safely convert Prisma → domain types:

```typescript
// BAD: Direct Prisma usage exposes string fields
const course = await prisma.course.findUnique({ where: { id } })
// course.prerequisites is string, not string[]

// GOOD: Use type adapters
const prismaCourse = await prisma.course.findUnique({
  where: { id },
  include: { sections: { include: { lessons: true }}, path: true }
})
const course = adaptCourse(prismaCourse)
// course.prerequisites is safely parsed string[]
```

**Available adapters:**
- `adaptCourse(prismaData)` - Single course
- `adaptCourses(prismaData[])` - Course array
- `adaptPath(prismaData)` - Single path
- `adaptPaths(prismaData[])` - Path array
- `adaptLesson(prismaData)` - Single lesson
- `adaptLessonWithQuiz(prismaData)` - Lesson + quiz questions
- `adaptCourseSection(prismaData)` - Course section

**Fields requiring adapters** (JSON stored as strings):
- `Course.prerequisites`, `Course.learningOutcomes`
- `Path.prerequisites`
- `QuizQuestion.options`
- `Certificate.skills`

**Always use `safeJsonParse()`** when creating new adapters - it returns default value on parse errors.

## Database Architecture

### Core Models & Relationships

```
Path (1) → (M) Course (1) → (M) CourseSection (1) → (M) Lesson
                                                       ↓
                                                   QuizQuestion (M)

User (M) ←→ (M) CourseProgress ←→ (M) Lesson (completed lessons)
     ↓                ↓
     CourseProgress → QuizScore (quiz attempt history)

User (1) → (M) ProjectSubmission ← (1) Lesson
User (1) → (M) Discussion → (M) DiscussionReply
User (1) → (M) Certificate ← (1) Course
User (M) ←→ (M) Achievement (through UserAchievement)
```

### Enums (Prisma)

```prisma
enum CourseDifficulty { Beginner, Intermediate, Advanced }
enum LessonType { lesson, project, quiz }
enum ProjectStatus { pending, approved, rejected }
```

### Important Schema Notes

1. **JSON Fields**: Store arrays as strings for compatibility
   - Always use type adapters to access
   - Never `JSON.parse()` manually - use `safeJsonParse()`

2. **Progress Tracking**: `CourseProgress` has many-to-many with `Lesson` via `completedLessons`
   ```typescript
   // Mark lesson complete
   await prisma.courseProgress.update({
     where: { id: progressId },
     data: {
       completedLessons: { connect: { id: lessonId } }
     }
   })
   ```

3. **Indexes**: All foreign keys have indexes for query performance

4. **UUIDs**: All IDs are UUIDs except Course/Path which use slug IDs

### Schema Changes Workflow

```bash
# 1. Edit prisma/schema.prisma
# 2. Create migration
npx prisma migrate dev --name add_my_feature

# 3. Regenerate client
npx prisma generate

# 4. Update seed.ts if needed
# 5. Re-seed
npm run db:seed
```

## Content Management

Course content comes from **two sources**:

1. **Database (Primary)**: Structure, metadata, relationships
   - Access via `src/lib/content.ts`: `getAllCourses()`, `getCourseById()`, `getLessonById()`, `getAllPaths()`, `getPathById()`
   - Always returns adapted types via type adapters

2. **Markdown files (Secondary)**: Rich lesson content
   - `content/courses/[courseId]/[lessonId].md`
   - `content/paths/[pathId].md`
   - Parsed with `gray-matter` for frontmatter + markdown

