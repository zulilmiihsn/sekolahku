import { logError } from './logger'

export async function fetchSiteName(revalidateSeconds = 300): Promise<string> {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
    const res = await fetch(`${baseUrl}/api/pengaturan/nama-situs`, {
      next: { revalidate: revalidateSeconds },
      headers: { 'Content-Type': 'application/json' },
    })
    if (!res.ok) throw new Error(`HTTP error ${res.status}`)
    const data = await res.json()
    return data.site_name || 'Sekolah Modern'
  } catch (error) {
    logError(
      'Error fetching site name',
      error instanceof Error ? error.message : String(error),
      'API'
    )
    return 'Sekolah Modern'
  }
}

export async function clientFetchSiteName(): Promise<string> {
  try {
    if (typeof window === 'undefined') return 'Sekolah Modern'
    const response = await fetch('/api/pengaturan/nama-situs')
    if (!response.ok) throw new Error(`HTTP error ${response.status}`)
    const data = await response.json()
    return data.site_name || 'Sekolah Modern'
  } catch {
    return 'Sekolah Modern'
  }
}

export async function clientFetchBerita() {
  try {
    const res = await fetch('/api/berita')
    if (!res.ok) throw new Error(`HTTP error ${res.status}`)
    return await res.json()
  } catch (error) {
    logError('Error fetching berita', error instanceof Error ? error.message : String(error), 'API')
    return []
  }
}
