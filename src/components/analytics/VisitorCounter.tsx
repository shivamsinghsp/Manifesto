"use client"

import { Activity, Eye, Users } from "lucide-react"
import { formatMetricCount, useVisitorStats } from "./useVisitorStats"

/**
 * Editorial telemetry card for the homepage (`08. TELEMETRY`) showing live
 * Vercel Web Analytics counts when configured, or an honest status notice otherwise.
 */
export function VisitorCounter() {
  const { loading, result } = useVisitorStats()

  if (loading) {
    return (
      <div
        role="status"
        aria-busy="true"
        aria-label="Loading site telemetry"
        className="rounded-2xl border border-border bg-surface p-6 md:p-8"
      >
        <div className="mb-6 flex items-center justify-between border-b border-border-muted pb-4">
          <div className="h-3 w-36 animate-pulse rounded bg-surface-alt" />
          <div className="h-3 w-24 animate-pulse rounded bg-surface-alt" />
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div className="h-24 animate-pulse rounded-xl bg-surface-alt" />
          <div className="h-24 animate-pulse rounded-xl bg-surface-alt" />
        </div>
      </div>
    )
  }

  if (result?.ok && result.data) {
    const { visitors, pageviews, period, lastUpdated } = result.data
    const updatedLabel = new Date(lastUpdated).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    })

    return (
      <div className="rounded-2xl border border-border bg-surface p-6 md:p-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-border-muted pb-4">
          <p className="text-mono-label flex items-center gap-2 text-text-secondary">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-success" />
            Vercel Web Analytics · {period.label}
          </p>
          <p className="font-mono text-xs uppercase tracking-[0.06em] text-text-tertiary">
            Updated {updatedLabel}
            {result.cached ? " · cached" : ""}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div className="rounded-xl border border-border-muted bg-surface-alt/50 p-5">
            <p className="text-mono-label mb-2 flex items-center gap-2 text-text-tertiary">
              <Users className="h-3.5 w-3.5 text-accent-text" aria-hidden="true" />
              Unique visitors
            </p>
            <p className="font-display text-4xl font-semibold tracking-[-0.03em] text-text tabular-nums">
              {formatMetricCount(visitors)}
            </p>
          </div>

          <div className="rounded-xl border border-border-muted bg-surface-alt/50 p-5">
            <p className="text-mono-label mb-2 flex items-center gap-2 text-text-tertiary">
              <Eye className="h-3.5 w-3.5 text-accent-text" aria-hidden="true" />
              Page views
            </p>
            <p className="font-display text-4xl font-semibold tracking-[-0.03em] text-text tabular-nums">
              {formatMetricCount(pageviews)}
            </p>
          </div>
        </div>
      </div>
    )
  }

  const unconfigured = result && !result.configured

  return (
    <div className="rounded-2xl border border-border bg-surface p-6 md:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-mono-label flex items-center gap-2 text-text-secondary">
            <Activity className="h-3.5 w-3.5 text-accent-text" aria-hidden="true" />
            {unconfigured ? "Telemetry active · Awaiting API readout" : "Telemetry temporarily unavailable"}
          </p>
          <p className="text-body-small max-w-xl text-text-tertiary">
            {unconfigured
              ? "Client tracking is active via Vercel Web Analytics. Server-side visitor and pageview totals appear once VERCEL_API_TOKEN and VERCEL_PROJECT_ID are configured."
              : result?.error || "Unable to load live Vercel Web Analytics metrics right now."}
          </p>
        </div>
        <span className="inline-flex items-center rounded-full border border-border bg-chip px-3 py-1 font-mono text-xs uppercase tracking-[0.06em] text-text-tertiary">
          30d window
        </span>
      </div>
    </div>
  )
}
