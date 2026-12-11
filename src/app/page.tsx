import Link from "next/link"
import type { Metadata } from "next"
import { getAllCourses, getAllPaths } from "@/lib/content"
import { courseDurationLabel, formatMinutes, parseLessonMinutes } from "@/lib/course-duration"
import type { Course, Path } from "@/types/course"
import { DotField } from "@/components/brand/dot-field"
import { DemoVideo } from "@/components/demo-video"
import {
  ctaPrimary,
  ctaQuiet,
  ctaSecondary,
  data,
  displayFont,
  serifMd,
  serifSm,
  serifXl,
  wallLabel,
} from "@/components/brand/nightshift"

export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  title: "Vivancedata Learn",
  description: "Learn AI and data science through practical courses, projects, and assessments.",
}

/**
 * The course the home page opens on, when it exists: LLMs, prompting and RAG
 * are the catalog's closest match to the headline. Any other course stands in
 * if it is missing, so a reseed never empties the page.
 */
const FEATURED_COURSE_ID = 'generative-ai-llm-applications'

/** How many rows of a record are shown before "and N more". */
const RECORD_ROWS = 5

function pickFeatured(courses: Course[], paths: Path[]) {
  const course = courses.find((c) => c.id === FEATURED_COURSE_ID) ?? courses[0] ?? null
  const path =
    (course && paths.find((p) => p.id === course.pathId)) ??
    paths.find((p) => p.courses.length > 0) ??
    paths[0] ??
    null
  return { course, path }
}

/**
 * The home page, in vivancedata.com's `nightshift` vocabulary: a left-set serif
 * headline with its turn in italic, two controls, the dot matrix on the half
 * of the viewport the headline leaves empty, then one ruled band showing a
 * real course and a real learning path from the catalog.
 *
 * It replaced a centred headline with one phrase in green, a gradient ghost
 * panel, a stat row, four icon tiles, a "momentum engine" card and a solid
 * green closing band: the default starter look, and a different company from
 * the site it belongs to. Green is now spent only where the design system
 * spends it (focus rings and the one dot in the mark), never on emphasis.
 */
export default async function page() {
  let courses: Course[] = []
  let paths: Path[] = []

  try {
    ;[courses, paths] = await Promise.all([getAllCourses(), getAllPaths()])
  } catch (error) {
    if (process.env.NODE_ENV !== 'production') {
      console.error('[Home] Failed to load catalog data:', error)
    }
  }

  const { course, path } = pickFeatured(courses, paths)

  return (
    <div className="flex flex-col">
      <section aria-labelledby="home-heading" className="relative isolate">
        {/* The matrix stands behind a full-height hairline on the half the
            headline leaves empty. A phone has no empty half, so it gets a
            band of its own under the controls instead. Never under copy. */}
        <DotField className="absolute inset-y-0 right-0 -z-10 hidden w-[42%] border-l border-border lg:block" />

        <div className="pb-3xl pt-xl md:pb-4xl md:pt-3xl">
          <h1
            id="home-heading"
            className={`${displayFont} ${serifXl} max-w-[14ch] text-balance text-foreground`}
          >
            Learn to build working AI systems
          </h1>
          <p className={`${displayFont} ${serifMd} mt-lg max-w-[24ch] italic text-muted-foreground`}>
            Not just prompts.
          </p>

          <p className="mt-2xl max-w-[58ch] text-body-lg text-muted-foreground">
            Self-paced courses on AI, data and software, split into short
            lessons, with assessments to check what stuck.
            {courses.length > 0 && paths.length > 0 && (
              <>
                {" "}
                {courses.length} {courses.length === 1 ? "course" : "courses"} and{" "}
                {paths.length} learning {paths.length === 1 ? "path" : "paths"} so far.
              </>
            )}
          </p>

          <div className="mt-2xl flex flex-col gap-md sm:flex-row sm:items-center">
            <Link href="/courses" className={ctaPrimary}>
              Browse courses
            </Link>
            <Link href="/paths" className={ctaSecondary}>
              See learning paths
            </Link>
          </div>
        </div>

        <DotField className="h-24 border-t border-border lg:hidden" />
      </section>

      <DemoVideo />

      {(course || path) && (
        <section aria-labelledby="start-heading" className="border-t border-border pt-3xl pb-xl md:pt-4xl">
          <h2 id="start-heading" className={`${displayFont} ${serifMd} max-w-[22ch] text-foreground`}>
            Start with one course, or follow a path
          </h2>

          <div className="mt-2xl grid border-t border-border md:grid-cols-2 md:divide-x md:divide-border">
            {course && <CourseRecord course={course} />}
            {path && <PathRecord path={path} courses={courses} />}
          </div>
        </section>
      )}
    </div>
  )
}

function Facts({ facts }: { facts: { label: string; value: string }[] }) {
  return (
    <dl className="mt-md flex flex-wrap gap-x-xl gap-y-sm">
      {facts.map((fact) => (
        <div key={fact.label}>
          <dt className={wallLabel}>{fact.label}</dt>
          <dd className={`mt-1 ${data} text-foreground`}>{fact.value}</dd>
        </div>
      ))}
    </dl>
  )
}

interface Row {
  key: string
  title: string
  meta: string | null
}

/**
 * The lines of a record. `numbered` only where the order is real: a course's
 * lessons run in sequence; a path's courses come back from the database in no
 * particular order, so they are not numbered.
 */
function Rows({ rows, more, numbered = false }: { rows: Row[]; more: number; numbered?: boolean }) {
  const List = numbered ? "ol" : "ul"
  return (
    <>
      <List className="mt-lg border-t border-border">
        {rows.map((row, index) => (
          <li key={row.key} className="flex items-baseline gap-md border-b border-border py-sm">
            {numbered && (
              <span className={`${data} w-6 shrink-0 text-muted-foreground`} aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
            )}
            <span className="min-w-0 flex-1 text-body-sm text-foreground">{row.title}</span>
            {row.meta && <span className={`${data} shrink-0 text-muted-foreground`}>{row.meta}</span>}
          </li>
        ))}
      </List>
      {more > 0 && <p className={`mt-sm ${data} text-muted-foreground`}>and {more} more</p>}
    </>
  )
}

function CourseRecord({ course }: { course: Course }) {
  const lessons = course.sections.flatMap((section) => section.lessons)
  const duration = courseDurationLabel(course)
  const facts = [
    { label: "Level", value: course.difficulty },
    ...(duration ? [{ label: "Length", value: duration }] : []),
    { label: "Lessons", value: String(lessons.length) },
  ]

  return (
    <article aria-labelledby="featured-course" className="py-xl md:pr-xl">
      <h3 id="featured-course" className={`${displayFont} ${serifSm} text-foreground`}>
        {course.title}
      </h3>
      <Facts facts={facts} />
      <p className="mt-md max-w-[60ch] text-body-sm text-muted-foreground line-clamp-3">{course.description}</p>
      <Rows
        rows={lessons.slice(0, RECORD_ROWS).map((lesson) => ({
          key: lesson.id,
          title: lesson.title,
          meta: formatMinutes(parseLessonMinutes(lesson.duration)),
        }))}
        more={Math.max(0, lessons.length - RECORD_ROWS)}
        numbered
      />
      <Link href={`/courses/${course.id}`} className={`mt-md ${ctaQuiet}`}>
        Open the course
      </Link>
    </article>
  )
}

function PathRecord({ path, courses }: { path: Path; courses: Course[] }) {
  const pathCourses = path.courses
    .map((id) => courses.find((c) => c.id === id))
    .filter((c): c is Course => c !== undefined)
  const facts = [
    { label: "Courses", value: String(pathCourses.length) },
    ...(path.difficulty ? [{ label: "Level", value: path.difficulty }] : []),
  ]

  return (
    <article
      aria-labelledby="featured-path"
      className="border-t border-border py-xl md:border-t-0 md:pl-xl"
    >
      <h3 id="featured-path" className={`${displayFont} ${serifSm} text-foreground`}>
        {path.title}
      </h3>
      <Facts facts={facts} />
      <p className="mt-md max-w-[60ch] text-body-sm text-muted-foreground line-clamp-3">{path.description}</p>
      {pathCourses.length > 0 && (
        <Rows
          rows={pathCourses.slice(0, RECORD_ROWS).map((c) => ({
            key: c.id,
            title: c.title,
            meta: courseDurationLabel(c),
          }))}
          more={Math.max(0, pathCourses.length - RECORD_ROWS)}
        />
      )}
      <Link href={`/paths/${path.id}`} className={`mt-md ${ctaQuiet}`}>
        Follow the path
      </Link>
    </article>
  )
}
