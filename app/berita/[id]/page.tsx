import { ArrowLeft, Calendar, Clock } from 'lucide-react'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import ReactMarkdown from 'react-markdown'
import AnimasiHalaman from '../../../components/AnimasiHalaman'
import SchoolLetterhead from '../../../components/SchoolLetterhead'
import {
  queryBeritaById,
  queryBeritaList,
  queryIdentitasSekolah,
  queryKontak,
  querySiteName,
} from '../../utils/queries'
import BeritaShareBar from './BeritaShareBar'

export const dynamic = 'force-dynamic'

function estimateReadingMinutes(text: string): number {
  const words = text
    .replace(/[#*_`[\]()>-]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length
  return Math.max(1, Math.ceil(words / 200))
}

function isSafeImage(url?: string | null): url is string {
  if (!url) return false
  const t = url.trim()
  return t.startsWith('/') || t.startsWith('https://') || t.startsWith('http://')
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const numericId = Number.parseInt(id, 10)
  if (!Number.isFinite(numericId)) return { title: 'Berita Tidak Ditemukan' }

  const berita = await queryBeritaById(numericId)
  if (!berita) return { title: 'Berita Tidak Ditemukan' }

  return {
    title: berita.judul,
    description: berita.deskripsi,
    openGraph: {
      type: 'article',
      title: berita.judul,
      description: berita.deskripsi,
      publishedTime: berita.tanggal,
      images: berita.gambar ? [{ url: berita.gambar, alt: berita.judul }] : undefined,
    },
    twitter: {
      card: berita.gambar ? 'summary_large_image' : 'summary',
      title: berita.judul,
      description: berita.deskripsi,
      images: berita.gambar ? [berita.gambar] : undefined,
    },
  }
}

export default async function DetailBerita({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const numericId = Number.parseInt(id, 10)
  if (!Number.isFinite(numericId)) notFound()

  const [berita, recentBerita, siteName, identitas, kontak] = await Promise.all([
    queryBeritaById(numericId),
    queryBeritaList(4),
    querySiteName(),
    queryIdentitasSekolah(),
    queryKontak(),
  ])
  if (!berita) notFound()

  const content = berita.konten || berita.deskripsi || ''
  const readMinutes = estimateReadingMinutes(content)
  const formattedDate = new Date(berita.tanggal).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
  const related = recentBerita.filter((item) => item.id !== berita.id).slice(0, 3)
  const heroImage = isSafeImage(berita.gambar) ? berita.gambar : null
  const heroUnoptimized = heroImage
    ? !heroImage.startsWith('/') && !heroImage.includes('.supabase.co')
    : false

  const articleLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: berita.judul,
    description: berita.deskripsi || undefined,
    datePublished: berita.tanggal,
    image: heroImage || undefined,
    publisher: {
      '@type': 'EducationalOrganization',
      name: siteName,
    },
  }

  return (
    <AnimasiHalaman>
      <div className="bg-slate-50/70 min-h-[100dvh] print:bg-white print:min-h-0">
        <script
          type="application/ld+json"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: escaped JSON-LD structured data
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(articleLd).replace(/</g, '\\u003c'),
          }}
        />

        <div className="max-w-3xl mx-auto py-12 sm:py-16 px-4 sm:px-6 print:max-w-none print:p-0">
          <Link
            href="/berita"
            className="no-print inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-accent mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Kembali ke Berita &amp; Pengumuman
          </Link>

          <article className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-10 print:border-0 print:shadow-none print:p-0">
            <SchoolLetterhead
              siteName={siteName}
              identitas={identitas}
              kontak={kontak}
              documentTitle="Berita & Pengumuman Sekolah"
              className="hidden print:block mb-6"
            />

            <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 mb-4 leading-tight tracking-tight">
              {berita.judul}
            </h1>

            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-6 border-b border-slate-200/80">
              <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-primary" aria-hidden="true" />
                  <time dateTime={berita.tanggal}>{formattedDate}</time>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-primary" aria-hidden="true" />
                  {readMinutes} menit baca
                </span>
              </div>

              <BeritaShareBar title={berita.judul} path={`/berita/${berita.id}`} />
            </div>

            {heroImage && (
              <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-slate-100 mb-8">
                <Image
                  src={heroImage}
                  alt={berita.judul}
                  fill
                  priority
                  unoptimized={heroUnoptimized}
                  sizes="(max-width: 768px) 100vw, 768px"
                  className="object-cover"
                />
              </div>
            )}

            <div className="prose prose-slate max-w-none leading-relaxed">
              <ReactMarkdown>{content}</ReactMarkdown>
            </div>

            <div className="no-print mt-10 pt-6 border-t border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-xs font-medium text-slate-500">
                Bagikan informasi ini kepada orang tua dan warga sekolah:
              </p>
              <BeritaShareBar title={berita.judul} path={`/berita/${berita.id}`} />
            </div>
          </article>

          {related.length > 0 && (
            <section aria-labelledby="berita-lainnya-heading" className="no-print mt-12 space-y-5">
              <div className="flex items-center gap-3">
                <span
                  className="w-1 h-6 rounded-full bg-primary flex-shrink-0"
                  aria-hidden="true"
                />
                <h2
                  id="berita-lainnya-heading"
                  className="text-xl font-bold text-slate-900 tracking-tight"
                >
                  Berita Lainnya
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {related.map((item) => {
                  const thumb = isSafeImage(item.gambar) ? item.gambar : null
                  const thumbUnopt = thumb
                    ? !thumb.startsWith('/') && !thumb.includes('.supabase.co')
                    : false
                  return (
                    <Link
                      key={item.id}
                      href={`/berita/${item.id}`}
                      className="group bg-white rounded-xl border border-slate-200/80 overflow-hidden hover:border-primary/40 transition-colors flex flex-col"
                    >
                      {thumb && (
                        <div className="relative aspect-[16/10] bg-slate-100 overflow-hidden">
                          <Image
                            src={thumb}
                            alt={item.judul}
                            fill
                            unoptimized={thumbUnopt}
                            sizes="(max-width: 640px) 100vw, 240px"
                            className="object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                      )}
                      <div className="p-4 flex-1 flex flex-col">
                        <p className="text-[11px] text-slate-500 mb-1">
                          {new Date(item.tanggal).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </p>
                        <h3 className="text-sm font-bold text-slate-900 group-hover:text-primary transition-colors line-clamp-2">
                          {item.judul}
                        </h3>
                      </div>
                    </Link>
                  )
                })}
              </div>
            </section>
          )}
        </div>
      </div>
    </AnimasiHalaman>
  )
}
