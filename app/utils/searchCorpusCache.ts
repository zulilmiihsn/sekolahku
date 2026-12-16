/**
 * Short-lived in-memory search corpus cache shared between `/api/cari` and
 * `revalidatePublicPaths()` so admin mutations invalidate search results
 * immediately instead of waiting for TTL expiry.
 */

export interface SearchCorpusItem {
  id: string
  type: string
  title: string
  subtitle: string
  href: string
}

const CORPUS_TTL_MS = 30_000
let cachedCorpus: { expiresAt: number; items: SearchCorpusItem[] } | null = null

export function getCachedSearchCorpus(): SearchCorpusItem[] | null {
  if (cachedCorpus && cachedCorpus.expiresAt > Date.now()) {
    return cachedCorpus.items
  }
  return null
}

export function setCachedSearchCorpus(items: SearchCorpusItem[]): void {
  cachedCorpus = { expiresAt: Date.now() + CORPUS_TTL_MS, items }
}

export function invalidateSearchCorpusCache(): void {
  cachedCorpus = null
}
