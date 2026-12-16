"use client"

import { formatMetricCount, useVisitorStats } from "./useVisitorStats"

/** Compact live telemetry readout placed in the footer metadata column. */
export function VisitorStatsCompact() {
  const { loading, result } = useVisitorStats()

  if (loading) {
    return (
      <p className="mt-4 border-t border-border-muted pt-3 font-mono text-[11px] tracking-wider text-text-tertiary">
        Telemetry: Loading…
      </p>
    )
  }

  if (result?.ok && result.data) {
    return (
      <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-border-muted pt-3 font-mono text-[11px] tracking-wider text-text-tertiary tabular-nums">
        <span aria-hidden="true" className="inline-block h-1.5 w-1.5 rounded-full bg-success" />
        <span>{formatMetricCount(result.data.visitors)} visitors</span>
        <span aria-hidden="true">·</span>
        <span>{formatMetricCount(result.data.pageviews)} views (30d)</span>
      </p>
    )
  }

  return (
    <p className="mt-4 border-t border-border-muted pt-3 font-mono text-[11px] tracking-wider text-text-tertiary">
      {result && !result.configured ? "Telemetry: Vercel Analytics active" : "Telemetry: Unavailable"}
    </p>
  )
}
