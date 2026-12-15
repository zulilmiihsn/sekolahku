/**
 * Single HTTP path for admin panels. Parses the JSON body once, turns
 * non-2xx responses into an `Error` carrying the server's `error`
 * message (or the caller's fallback), and returns typed payloads.
 * Panels and `useAdminCrud` share this instead of open-coding
 * `fetch` + `res.ok` + error-json handling per call site.
 */
export async function adminFetch<T>(
  endpoint: string,
  init?: RequestInit,
  fallbackMessage?: string
): Promise<T> {
  const res = await fetch(endpoint, init)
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
