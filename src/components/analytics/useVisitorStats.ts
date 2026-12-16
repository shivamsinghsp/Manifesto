"use client"

import { useEffect, useState } from "react"
import type { AnalyticsResult } from "@/lib/analytics"

let cachedResult: AnalyticsResult | null = null
let inFlight: Promise<AnalyticsResult> | null = null

async function fetchStats(): Promise<AnalyticsResult> {
  if (cachedResult) return cachedResult
  if (!inFlight) {
    inFlight = fetch("/api/analytics?days=30", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) {
          return {
            ok: false,
            configured: true,
            error: `Analytics endpoint returned HTTP ${res.status}.`,
            code: "UPSTREAM_ERROR" as const,
          }
        }
        return (await res.json()) as AnalyticsResult
      })
      .catch(() => ({
        ok: false,
        configured: true,
        error: "Unable to reach analytics endpoint.",
        code: "NETWORK_ERROR" as const,
      }))
      .then((result) => {
        cachedResult = result
        inFlight = null
        return result
      })
  }
  return inFlight
}

export function formatMetricCount(value: number): string {
  return new Intl.NumberFormat("en-US").format(value)
}

/** Shared client hook so multiple analytics widgets on one page share a single request. */
export function useVisitorStats() {
  const [result, setResult] = useState<AnalyticsResult | null>(cachedResult)

  useEffect(() => {
    let active = true
    if (cachedResult) {
      setResult(cachedResult)
      return
    }
    fetchStats().then((data) => {
      if (active) setResult(data)
    })
    return () => {
      active = false
    }
  }, [])

  return {
    loading: result === null,
    result,
  }
}
