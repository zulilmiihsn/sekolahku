import { revalidatePath } from 'next/cache'
import type { CacheContentType } from './cache'
import { invalidateSearchCorpusCache } from './searchCorpusCache'

const CONTENT_REVALIDATE_PATHS: Record<CacheContentType, string[]> = {
  'site-settings': ['/'],
  'profil-sekolah': ['/', '/tentang'],
  profil: ['/', '/tentang'],
  settings: ['/'],
  fasilitas: ['/fasilitas'],
  prestasi: ['/prestasi'],
  ekstrakurikuler: ['/ekstrakurikuler'],
  guru: ['/guru'],
  program: ['/', '/program'],
  berita: ['/', '/berita', '/sitemap.xml'],
  galeri: ['/', '/galeri'],
  kontak: ['/', '/privasi'],
  pengaturan: ['/'],
}

/**
 * Triggers on-demand ISR invalidation for public paths after an admin
 * mutation. Swallows errors outside Next.js request/static-generation
 * stores (for example during isolated unit tests).
 */
export function revalidatePublicPaths(paths: string[], type?: 'page' | 'layout'): void {
  invalidateSearchCorpusCache()
  try {
    for (const path of paths) {
      if (type) {
        revalidatePath(path, type)
      } else {
        revalidatePath(path)
      }
    }
  } catch {
    // No Next.js static generation store in unit test runtime.
  }
}

export function revalidateByContentType(contentType: CacheContentType): void {
  if (
    contentType === 'site-settings' ||
    contentType === 'settings' ||
    contentType === 'kontak' ||
    contentType === 'pengaturan'
  ) {
    revalidatePublicPaths(['/'], 'layout')
    return
  }
  revalidatePublicPaths(CONTENT_REVALIDATE_PATHS[contentType] || ['/'])
}
