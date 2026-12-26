import { NextResponse } from "next/server"
import { getWebAnalyticsStats } from "@/lib/analytics"
import { rateLimit } from "@/lib/rate-limit"
import { clientIp } from "@/lib/request"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const DEFAULT_DAYS = 30
const MIN_DAYS = 1
const MAX_DAYS = 90

function parseDays(raw: string | null): number {
  if (!raw) return DEFAULT_DAYS
  const parsed = Number.parseInt(raw, 10)
  if (!Number.isFinite(parsed)) return DEFAULT_DAYS
  return Math.min(MAX_DAYS, Math.max(MIN_DAYS, parsed))
}

/**
 * Public read-only endpoint returning aggregated Vercel Web Analytics counts.
 * Returns HTTP 200 with structured `AnalyticsResult` so unconfigured local
 * environments degrade gracefully without browser console network errors.
 */
export async function GET(request: Request) {
  const limited = rateLimit(`analytics:${clientIp(request)}`, 60, 60_000)
  if (!limited.ok) {
    return NextResponse.json(
      { ok: false, configured: true, error: "Too many requests." },
      {
        status: 429,
        headers: { "Retry-After": String(limited.retryAfterSec), "Cache-Control": "no-store" },
      }
    )
  }

  const { searchParams } = new URL(request.url)
  const days = parseDays(searchParams.get("days"))
  const result = await getWebAnalyticsStats(days)

  const headers: HeadersInit = result.ok
    ? { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" }
    : { "Cache-Control": "no-store" }

  return NextResponse.json(result, { status: 200, headers })
}
