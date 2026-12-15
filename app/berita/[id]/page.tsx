import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import ReactMarkdown from 'react-markdown'
import AnimasiHalaman from '../../../components/AnimasiHalaman'
import { queryBeritaById } from '../../utils/queries'

export const dynamic = 'force-dynamic'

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

  const berita = await queryBeritaById(numericId)
  if (!berita) notFound()

  return (
    <AnimasiHalaman>
      <article className="max-w-3xl mx-auto py-16 sm:py-24 px-4 min-h-[100dvh]">
        <Link
          href="/berita"
          className="inline-flex items-center text-primary hover:text-accent font-medium mb-8 transition-colors"
        >
          &larr; Kembali ke Berita
        </Link>

        <h1 className="text-3xl sm:text-4xl font-extrabold text-primary mb-3 leading-tight">
          {berita.judul}
        </h1>
        <p className="text-sm text-gray-500 mb-6">
          {new Date(berita.tanggal).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })}
        </p>

        {berita.gambar && (
          <div className="relative w-full aspect-video rounded-2xl overflow-hidden shadow-lg mb-8">
            <Image
              src={berita.gambar}
              alt={berita.judul}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 768px"
              className="object-cover"
            />
          </div>
        )}

        <div className="prose prose-slate max-w-none leading-relaxed">
          <ReactMarkdown>{berita.konten || berita.deskripsi || ''}</ReactMarkdown>
        </div>
      </article>
    </AnimasiHalaman>
  )
}
