/**
 * Single HTTP path for admin panels.
 * - Automatically attempts a single silent session refresh via `POST /api/refresh`
 *   when an access token expires (401), deduplicating concurrent refreshes so parallel
 *   dashboard requests don't race.
 * - Rejects degraded (`X-Degraded: 1`) responses so admins never mistake fallback
 *   placeholders for live database records and accidentally overwrite them.
 */

let inflightRefresh: Promise<boolean> | null = null

export async function tryRefreshSession(): Promise<boolean> {
  if (!inflightRefresh) {
    inflightRefresh = fetch('/api/refresh', {
      method: 'POST',
      credentials: 'include',
    })
      .then((res) => res.ok)
      .catch(() => false)
      .finally(() => {
        inflightRefresh = null
      })
  }
  return inflightRefresh
}

export async function adminFetch<T>(
  endpoint: string,
  init?: RequestInit,
  fallbackMessage?: string
): Promise<T> {
  const requestInit: RequestInit = { credentials: 'include', ...init }
  let res = await fetch(endpoint, requestInit)

  const canRefresh =
    res.status === 401 &&
    !endpoint.startsWith('/api/masuk') &&
    !endpoint.startsWith('/api/refresh') &&
    !endpoint.startsWith('/api/logout')

  if (canRefresh) {
    const refreshed = await tryRefreshSession()
    if (refreshed) {
      res = await fetch(endpoint, requestInit)
    }
  }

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
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }
}
