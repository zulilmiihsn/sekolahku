/**
 * Client-side fetch helper for the public site-name endpoint, used by
 * the admin dashboard shell. Server components must use `querySiteName`
 * from `./queries` instead of HTTP self-calls.
 */
import { DEFAULT_SITE_NAME } from './defaults'
import { logError } from './logger'

export async function clientFetchSiteName(): Promise<string> {
  try {
    if (typeof window === 'undefined') return DEFAULT_SITE_NAME
    const response = await fetch('/api/pengaturan/nama-situs')
    if (!response.ok) throw new Error(`HTTP error ${response.status}`)
    const data = await response.json()
    return data.site_name || DEFAULT_SITE_NAME
  } catch (error) {
    logError(
      'Error fetching site name',
      error instanceof Error ? error.message : String(error),
      'API'
    )
    return DEFAULT_SITE_NAME
  }
}
