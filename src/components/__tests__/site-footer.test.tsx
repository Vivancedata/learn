import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { SiteFooter } from '@/components/site-footer'

const mockOpenFeedbackForm = jest.fn(async () => true)

jest.mock('@/lib/sentry-client', () => ({
  openFeedbackForm: () => mockOpenFeedbackForm(),
}))

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

let container: HTMLDivElement
let root: Root

beforeEach(() => {
  mockOpenFeedbackForm.mockClear()
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
  act(() => root.render(<SiteFooter />))
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
})

const hrefs = () => [...container.querySelectorAll('a')].map((a) => a.getAttribute('href'))

describe('SiteFooter', () => {
  it('carries the pages the header no longer links to', () => {
    expect(hrefs()).toEqual(
      expect.arrayContaining(['/courses', '/paths', '/assessments', '/exercises', '/leaderboard', '/dashboard', '/settings'])
    )
  })

  it('links the wordmark back to the main site', () => {
    const wordmark = container.querySelector('a[aria-label="VivanceData, main site"]')
    expect(wordmark?.getAttribute('href')).toBe('https://www.vivancedata.com')
  })

  it('opens the issue report form from its own button', async () => {
    const button = [...container.querySelectorAll('button')].find((b) => b.textContent === 'Report an issue')
    expect(button).toBeDefined()

    await act(async () => {
      button?.click()
    })

    expect(mockOpenFeedbackForm).toHaveBeenCalledTimes(1)
  })
})
