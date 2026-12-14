# Feature map

Every feature a user can reach, in the user's words. Rows were visited in a
running dev server (`next dev`, `DATABASE_URL` pointing at nothing,
`JWT_SECRET=test`), so they are the features that work without a database.
Features that need a database are listed separately below; nobody has walked
them from this map yet.

| Feature | Where | How to reach it | How to check it works |
|---|---|---|---|
| Home page | `/` | Click "Vivancedata Learn" in the top bar | Heading "Learn to build working AI systems, not just prompts" and links "Explore Courses" and "View Learning Paths" |
| Top navigation | every page | Header on desktop, menu on mobile | Links to Dashboard, Courses, Paths, Assessments, Exercises, Leaderboard, and a settings icon |
| Practice exercises list | `/exercises` | "Exercises" in the top bar | Heading "Practice exercises" with tracks "Python Basics" (Variables, Functions, Data Structures) and "SQL Fundamentals" (marked "soon") |
| Solve a coding exercise | `/exercises/python-basics/01-variables` | Click an exercise on `/exercises` | Heading "Variables" with buttons "Run", "Check solution", "Reset" |
| Exercise catalog data | `/api/exercises` | Open the URL | JSON with `data[].track` and `exercises[].slug`, no sign-in needed |
| Pricing and plans | `/pricing` | Link from settings and the checkout pages | Heading "Invest in Your Future", Free and Pro plans, "Compare Plans" table, FAQ |
| Skill assessments list | `/assessments` | "Assessments" in the top bar | Heading "Skill Assessments" and difficulty filters All, Beginner, Intermediate, Advanced (no assessment cards without a database) |
| Leaderboard | `/leaderboard` | "Leaderboard" in the top bar | Heading "Leaderboard", period filters This Week, This Month, All Time, category filters XP Points, Learning Streaks, Courses Completed, Lessons Completed, Helping Points, and "Sign In for Personal Rank" when signed out (no rows without a database) |
| Sign in | `/sign-in` | Any protected page when signed out, or "Sign In" | Email and password form, "Sign In" button, "Forgot password?" and "Sign Up" links |
| Create an account | `/sign-up` | "Sign Up" on the sign-in page, or "Get Started Free" on pricing | Heading "Sign Up" with a link back to "Sign In" |
| Forgot password | `/forgot-password` | "Forgot password?" on the sign-in page | Heading "Forgot Password", "Send Reset Link" button, "Back to Sign In" link |
| Reset password | `/reset-password` | Link in the reset email | Page loads with title "Reset Password"; the form needs a token from the email |
| Verify email | `/verify-email` | Link in the verification email | Heading "Verify Your Email", "Verify Email" and "Resend" buttons, "Skip for now" link to the dashboard |
| Checkout cancelled | `/checkout/cancel` | Cancel out of Stripe checkout | Heading "Checkout Cancelled", "Try Again" to pricing, "Go to Dashboard", support email link |
| Offline page | `/offline` | Open the installed app with no connection | Heading "You're Offline", "Available Offline" list, "Try Again" button |
| Privacy policy | `/privacy` | Footer link | Heading "Privacy Policy" with sections from "What we collect" to "Children" |
| Terms of service | `/terms` | Footer link | Heading "Terms of Service" with a link to the privacy policy |

## Not yet walked (needs a database or a signed-in user)

Reaching these needs `DATABASE_URL` and seeded data (`npm run db:seed`). On the
no-database boot, `/api/courses` returns 500 and these pages show their error
or empty state, so a row here would not be one.

- Course catalog `/courses`, a course `/courses/[courseId]`, a lesson `/courses/[courseId]/[lessonId]`
- Learning paths `/paths` and `/paths/[pathId]`
- Taking an assessment `/assessments/[slug]/take` and its results
- Dashboard `/dashboard` and settings `/settings` (sign-in required)
- Checkout success `/checkout/success`
- AI tutor, discussions, certificates, achievements, streaks (API-backed, signed in)
