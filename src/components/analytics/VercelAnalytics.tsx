"use client"

import { useEffect, useState } from "react"
import { Analytics } from "@vercel/analytics/next"

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1"])

/**
 * Mounts Vercel Web Analytics only on non-local origins so local `next start`
 * and CI Playwright runs don't request `/_vercel/insights/script.js` and log 404 errors.
 */
export function VercelAnalytics() {
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    if (!LOCAL_HOSTS.has(window.location.hostname)) {
      setEnabled(true)
    }
  }, [])

  return enabled ? <Analytics /> : null
}
