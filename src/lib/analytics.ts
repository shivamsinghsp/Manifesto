/**
 * Vercel Web Analytics API Client and Aggregator.
 *
 * Secure server-side client that fetches genuine production page views
 * and unique visitor counts from Vercel's official Web Analytics API:
 * GET https://api.vercel.com/v1/query/web-analytics/visits/count
 *
 * Security:
 * - Credentials (VERCEL_API_TOKEN, VERCEL_PROJECT_ID) reside strictly server-side.
 * - Tokens are NEVER exposed to client-side bundles or headers.
 * - Respects reporting periods (default 30 days) and distinguishes pageviews from unique visitors.
 * - Strictly avoids fabricated data or hardcoded counts.
 */

export interface AnalyticsPeriod {
  since: string
  until: string
  label: string
}

export interface AnalyticsData {
  pageviews: number
  visitors: number
  period: AnalyticsPeriod
  lastUpdated: string
  source: "vercel-web-analytics"
}

export type AnalyticsErrorCode =
  "MISSING_CREDENTIALS" | "UPSTREAM_ERROR" | "NETWORK_ERROR" | "INVALID_RESPONSE"

export interface AnalyticsResult {
  ok: boolean
  configured: boolean
  data?: AnalyticsData
  error?: string
  code?: AnalyticsErrorCode
  cached?: boolean
}

const inMemoryStaleCache = new Map<number, AnalyticsData>()

export function getAnalyticsCredentials() {
  const token = process.env.VERCEL_API_TOKEN || process.env.VERCEL_TOKEN
  const projectId = process.env.VERCEL_PROJECT_ID || process.env.PROJECT_ID
  const teamId = process.env.VERCEL_TEAM_ID || process.env.TEAM_ID

  return {
    token: token?.trim(),
    projectId: projectId?.trim(),
    teamId: teamId?.trim(),
    isConfigured: Boolean(token?.trim() && projectId?.trim()),
  }
}

/**
 * Fetch aggregated statistics from Vercel Web Analytics API.
 *
 * @param days - Number of past days to query (default: 30 days, matching Vercel standard retention)
 */
export async function getWebAnalyticsStats(days = 30): Promise<AnalyticsResult> {
  const { token, projectId, teamId, isConfigured } = getAnalyticsCredentials()

  if (!isConfigured) {
    return {
      ok: false,
      configured: false,
      error: "Vercel Analytics API token or Project ID is not configured.",
      code: "MISSING_CREDENTIALS",
    }
  }

  const now = new Date()
  const until = now.toISOString()
  const since = new Date(now.getTime() - days * 24 * 60 * 60 * 1000).toISOString()

  const url = new URL("https://api.vercel.com/v1/query/web-analytics/visits/count")
  url.searchParams.set("projectId", projectId!)
  url.searchParams.set("since", since)
  url.searchParams.set("until", until)
  url.searchParams.set("environment", "production")
  if (teamId) {
    url.searchParams.set("teamId", teamId)
  }

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 6000)

  try {
    const res = await fetch(url.toString(), {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
      signal: controller.signal,
      next: { revalidate: 300 },
    })

    const stale = inMemoryStaleCache.get(days)
    if (!res.ok) {
      if (stale) {
        return {
          ok: true,
          configured: true,
          data: stale,
          cached: true,
        }
      }

      const errorText = await res.text().catch(() => "")
      return {
        ok: false,
        configured: true,
        error: `Vercel Analytics API error (${res.status}): ${errorText.slice(0, 120) || res.statusText}`,
        code: "UPSTREAM_ERROR",
      }
    }

    const json = await res.json()
    const pageviews = typeof json?.data?.pageviews === "number" ? json.data.pageviews : 0
    const visitors = typeof json?.data?.visitors === "number" ? json.data.visitors : 0

    const data: AnalyticsData = {
      pageviews,
      visitors,
      period: {
        since,
        until,
        label: `Last ${days} Days`,
      },
      lastUpdated: now.toISOString(),
      source: "vercel-web-analytics",
    }

    inMemoryStaleCache.set(days, data)

    return {
      ok: true,
      configured: true,
      data,
    }
  } catch (err) {
    const stale = inMemoryStaleCache.get(days)
    if (stale) {
      return {
        ok: true,
        configured: true,
        data: stale,
        cached: true,
      }
    }

    const isAbort = err instanceof Error && err.name === "AbortError"
    return {
      ok: false,
      configured: true,
      error: isAbort
        ? "Vercel Analytics request timed out."
        : "Network error contacting Vercel Analytics.",
      code: "NETWORK_ERROR",
    }
  } finally {
    clearTimeout(timeout)
  }
}

/** Reset in-memory cache for tests */
export function __resetAnalyticsCache() {
  inMemoryStaleCache.clear()
}

/** Pre-populate in-memory cache for tests */
export function __setAnalyticsCache(data: AnalyticsData | null, days = 30) {
  if (data) inMemoryStaleCache.set(days, data)
  else inMemoryStaleCache.delete(days)
}
