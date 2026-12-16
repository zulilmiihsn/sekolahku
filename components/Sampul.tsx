import { ArrowRight, GraduationCap } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { DEFAULT_IDENTITAS_SEKOLAH, type IdentitasSekolah } from '../app/utils/defaults'
import { isVideoMediaUrl } from '../app/utils/uploadValidation'
import { sanitizeHref, shouldUnoptimizeImage } from '../app/utils/urlHelpers'

const DEFAULT_HERO_IMAGE = '/images/hero-kampus.jpg'

interface HeroProps {
  initialSiteName?: string
  identitas?: IdentitasSekolah
}

/** Full-bleed campus hero supporting admin-configurable photo/video with default fallback. */
export default function Hero({ initialSiteName = 'Sekolah Modern', identitas }: HeroProps) {
  const year = new Date().getFullYear()
  const heroUrl = sanitizeHref(identitas?.heroMediaUrl, DEFAULT_HERO_IMAGE)
  const isVideo = isVideoMediaUrl(heroUrl)
  const isUnoptimized = shouldUnoptimizeImage(heroUrl)
  const heroTitle = identitas?.heroJudul?.trim() || initialSiteName
  const heroSubtitle = identitas?.heroSubjudul?.trim() || DEFAULT_IDENTITAS_SEKOLAH.heroSubjudul
  const primaryCtaLabel = identitas?.heroCtaUtamaTeks?.trim() || `Daftar PPDB ${year}/${year + 1}`
  const primaryCtaHref = sanitizeHref(identitas?.heroCtaUtamaLink, '/pendaftaran')
  const secondaryCtaLabel = identitas?.heroCtaSekunderTeks?.trim() || 'Tentang Sekolah'
  const secondaryCtaHref = sanitizeHref(identitas?.heroCtaSekunderLink, '/tentang')

  return (
    <section aria-label={`Beranda ${initialSiteName}`}>
      {/* Full-Bleed Campus Background (Photo or Video with Automatic Default Fallback) */}
      <div className="relative min-h-[72dvh] sm:min-h-[80dvh] flex items-end overflow-hidden bg-brand-dark">
        {isVideo ? (
          <>
            <video
              src={heroUrl}
              poster={DEFAULT_HERO_IMAGE}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none motion-reduce:hidden"
            />
            <Image
              src={DEFAULT_HERO_IMAGE}
              alt={`Lingkungan kampus ${initialSiteName}`}
              fill
              priority
              quality={65}
              sizes="100vw"
              className="hidden motion-reduce:block object-cover object-center"
            />
          </>
        ) : (
          <Image
            src={heroUrl}
            alt={`Lingkungan kampus ${initialSiteName}`}
            fill
            priority
            fetchPriority="high"
            quality={65}
            unoptimized={isUnoptimized}
            sizes="100vw"
            className="object-cover object-center"
          />
        )}

        {/* Disciplined bottom-left scrim so sunlight & architecture stay vivid */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-brand-dark/90 via-brand-dark/35 to-brand-dark/10"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-brand-dark/65 via-transparent to-transparent"
        />

        <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-12 sm:pb-16">
          <div className="max-w-2xl">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08] text-white">
              {heroTitle}
            </h1>
            <p className="mt-4 text-base sm:text-lg text-white/90 leading-relaxed max-w-xl">
              {heroSubtitle}
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
              <Link
                href={primaryCtaHref}
                className="px-7 py-3.5 rounded-xl bg-white text-brand-dark font-semibold shadow-sm hover:bg-sky-50 active:scale-[0.98] transition-all duration-200 inline-flex items-center justify-center gap-2 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-brand-dark"
              >
                <GraduationCap className="w-5 h-5 text-primary" aria-hidden="true" />
                {primaryCtaLabel}
              </Link>
              <Link
                href={secondaryCtaHref}
                className="px-7 py-3.5 rounded-xl bg-brand-dark/50 text-white border border-white/40 font-semibold hover:bg-brand-dark/70 active:scale-[0.98] transition-colors duration-200 inline-flex items-center justify-center gap-2 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-brand-dark"
              >
                {secondaryCtaLabel}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Quiet Institutional Information Bar */}
      <div className="bg-white border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <dl className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
            <div className="py-5 sm:pr-8">
              <dt className="text-xs font-medium text-slate-500">NPSN Resmi</dt>
              <dd className="text-base sm:text-lg font-bold text-slate-900 mt-0.5 tabular-nums">
                {identitas?.npsn || '20100001'}
              </dd>
            </div>
            <div className="py-5 sm:px-8">
              <dt className="text-xs font-medium text-slate-500">Status Akreditasi</dt>
              <dd className="text-base sm:text-lg font-bold text-slate-900 mt-0.5">
                {identitas?.akreditasi || 'A (Unggul)'}
                {identitas?.tahunAkreditasi ? (
                  <span className="text-sm font-normal text-slate-500 ml-2">
                    &middot; BAN-S/M {identitas.tahunAkreditasi}
                  </span>
                ) : null}
              </dd>
            </div>
            <div className="py-5 sm:pl-8">
              <dt className="text-xs font-medium text-slate-500">Kurikulum</dt>
              <dd className="text-base sm:text-lg font-bold text-slate-900 mt-0.5">
                {identitas?.kurikulum || 'Kurikulum Merdeka'}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  )
}
