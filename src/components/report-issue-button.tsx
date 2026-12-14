'use client'

import { openFeedbackForm } from '@/lib/sentry-client'

const SUPPORT_MAILTO = 'mailto:support@vivancedata.com?subject=Report%20an%20issue'

/**
 * Opens Sentry's issue-report form. It replaces the SDK's floating "Report an
 * Issue" button, which sat over lesson content on phones. Where Sentry is not
 * configured (local builds, previews without a DSN) it opens an email to
 * support instead, so the control always does what it says.
 */
export function ReportIssueButton({ className }: { className?: string }) {
  async function report() {
    const opened = await openFeedbackForm()
    if (!opened) window.location.href = SUPPORT_MAILTO
  }

  return (
    <button type="button" onClick={() => void report()} className={className}>
      Report an issue
    </button>
  )
}
