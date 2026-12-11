import '@testing-library/jest-dom'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { render, screen } from '@testing-library/react'
import { DemoVideo } from '@/components/demo-video'

describe('DemoVideo', () => {
  it('renders a labelled section with the demo video under its heading', () => {
    render(<DemoVideo />)

    const section = screen.getByRole('region', { name: /28 seconds/i })
    const video = section.querySelector('video')

    expect(video).not.toBeNull()
    expect(video).toHaveAttribute('src', '/videos/vivancedata-learn-demo.mp4')
    expect(video).toHaveAttribute('aria-label', 'VivanceData Learn demo video')
    expect(video).toHaveAttribute('controls')
    expect(video).toHaveAttribute('preload', 'metadata')
  })

  it('points at a video file that ships in public/', () => {
    expect(existsSync(join(process.cwd(), 'public/videos/vivancedata-learn-demo.mp4'))).toBe(true)
  })
})
