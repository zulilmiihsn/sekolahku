/**
 * Single HTTP path for admin panels. Parses the JSON body once, turns
 * non-2xx or degraded (`X-Degraded: 1`) responses into an `Error`
 * carrying a clear message, and returns typed payloads. Rejecting
 * degraded responses ensures an admin never mistakes fallback
 * placeholders for live database records and accidentally overwrites them.
 */
export async function adminFetch<T>(
  endpoint: string,
  init?: RequestInit,
  fallbackMessage?: string
): Promise<T> {
  const res = await fetch(endpoint, init)

  if (res.headers.get('X-Degraded') === '1') {
    throw new Error(
      'Database sedang tidak terjangkau. Data sementara tidak dapat dimuat atau disimpan.'
    )
  }

  const payload: unknown = await res.json().catch(() => null)

  if (!res.ok) {
    const serverError = (payload as { error?: string } | null)?.error
    throw new Error(serverError || fallbackMessage || `HTTP ${res.status}`)
  }

  return payload as T
}

/** JSON request-init builder for admin mutations. */
export function adminJsonInit(method: string, body: unknown): RequestInit {
  return {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }
}
