/** Extracts the caller IP from standard proxy headers for best-effort rate limiting. */
export function clientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for")
  return fwd?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown"
}
