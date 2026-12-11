import { displayFont, serifMd } from '@/components/brand/nightshift'

/**
 * The 28-second narrated tour of the platform, under the home page hero.
 * Captions are burned into the video, so there is no separate track.
 */
export function DemoVideo() {
  return (
    <section aria-labelledby="demo-video-heading" className="border-t border-border pt-3xl pb-xl md:pt-4xl">
      <h2 id="demo-video-heading" className={`${displayFont} ${serifMd} max-w-[22ch] text-foreground`}>
        Courses, paths and projects, in <em className="italic">28 seconds</em>
      </h2>
      <p className="mt-lg max-w-[58ch] text-body-lg text-muted-foreground">
        A short narrated tour: self-paced courses, learning paths with portfolio
        projects, and quizzes along the way.
      </p>

      <video
        className="mt-2xl aspect-video w-full max-w-4xl border border-border bg-card"
        src="/videos/vivancedata-learn-demo.mp4"
        controls
        playsInline
        preload="metadata"
        aria-label="VivanceData Learn demo video"
      />
    </section>
  )
}
