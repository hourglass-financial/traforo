export function appendClientIpToForwardedFor(
  headers: Record<string, string>,
  clientIp: string | undefined,
): void {
  const normalized = clientIp?.trim()
  if (!normalized) {
    return
  }

  const existing = headers['x-forwarded-for'] ?? headers['X-Forwarded-For']
  if (existing?.split(',').some((hop) => hop.trim() === normalized)) {
    return
  }

  headers['x-forwarded-for'] = existing ? `${normalized}, ${existing}` : normalized
}
