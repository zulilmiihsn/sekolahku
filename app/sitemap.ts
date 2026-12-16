import type { MetadataRoute } from 'next'
import { env } from './utils/env'
import { queryBeritaList } from './utils/queries'

const STATIC_ROUTES = [
  { path: '', changeFrequency: 'weekly' as const, priority: 1.0 },
  { path: '/tentang', changeFrequency: 'monthly' as const, priority: 0.8 },
  { path: '/guru', changeFrequency: 'monthly' as const, priority: 0.8 },
  { path: '/fasilitas', changeFrequency: 'monthly' as const, priority: 0.8 },
  { path: '/program', changeFrequency: 'monthly' as const, priority: 0.9 },
  { path: '/prestasi', changeFrequency: 'weekly' as const, priority: 0.8 },
  { path: '/berita', changeFrequency: 'daily' as const, priority: 0.9 },
  { path: '/galeri', changeFrequency: 'weekly' as const, priority: 0.7 },
  { path: '/ekstrakurikuler', changeFrequency: 'monthly' as const, priority: 0.7 },
  { path: '/dokumen', changeFrequency: 'weekly' as const, priority: 0.8 },
  { path: '/pendaftaran', changeFrequency: 'weekly' as const, priority: 0.95 },
  { path: '/tanya-jawab', changeFrequency: 'monthly' as const, priority: 0.7 },
  { path: '/privasi', changeFrequency: 'yearly' as const, priority: 0.4 },
]

function getBaseUrl(): string {
  return (env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000').replace(/\/+$/, '')
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getBaseUrl()
  const now = new Date()

  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({
    url: `${baseUrl}${route.path}`,
    lastModified: now,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }))

  let beritaEntries: MetadataRoute.Sitemap = []
  try {
    const beritaList = await queryBeritaList(100)
    beritaEntries = beritaList.map((item) => {
      const parsedDate = item.tanggal ? new Date(item.tanggal) : now
      return {
        url: `${baseUrl}/berita/${item.id}`,
        lastModified: Number.isNaN(parsedDate.getTime()) ? now : parsedDate,
        changeFrequency: 'monthly' as const,
        priority: 0.7,
      }
    })
  } catch {
    beritaEntries = []
  }

  return [...staticEntries, ...beritaEntries]
}
