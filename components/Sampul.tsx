import { ArrowRight, GraduationCap } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import type { IdentitasSekolah } from '../app/utils/defaults'

interface HeroProps {
  initialSiteName?: string
  identitas?: IdentitasSekolah
}

/** Full-bleed photographic campus hero anchored by an understated institutional info bar. */
export default function Hero({ initialSiteName = 'Sekolah Modern', identitas }: HeroProps) {
  const year = new Date().getFullYear()

  return (
    <section aria-label={`Beranda ${initialSiteName}`}>
      {/* Full-Bleed Campus Photograph */}
      <div className="relative min-h-[72dvh] sm:min-h-[80dvh] flex items-end overflow-hidden bg-[#081C2E]">
        <Image
          src="/images/hero-kampus.jpg"
          alt={`Lingkungan kampus ${initialSiteName}`}
          fill
          priority
          fetchPriority="high"
          quality={65}
          sizes="100vw"
          className="object-cover object-center"
        />

        {/* Disciplined bottom-left scrim so sunlight & architecture stay vivid */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#081C2E]/90 via-[#081C2E]/35 to-[#081C2E]/10"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#081C2E]/65 via-transparent to-transparent"
        />

        <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-12 sm:pb-16">
          <div className="max-w-2xl">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08] text-white">
              {initialSiteName}
            </h1>
            <p className="mt-4 text-base sm:text-lg text-white/90 leading-relaxed max-w-xl">
              Membentuk generasi berilmu, disiplin, dan berkarakter melalui lingkungan belajar yang
              nyaman, terstruktur, dan modern.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
              <Link
                href="/pendaftaran"
                className="px-7 py-3.5 rounded-xl bg-white text-[#081C2E] font-semibold shadow-sm hover:bg-sky-50 active:scale-[0.98] transition-all duration-200 inline-flex items-center justify-center gap-2 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-[#081C2E]"
              >
                <GraduationCap className="w-5 h-5 text-primary" aria-hidden="true" />
                Daftar PPDB {year}/{year + 1}
              </Link>
              <Link
                href="/tentang"
                className="px-7 py-3.5 rounded-xl bg-white/10 text-white border border-white/35 backdrop-blur-sm font-semibold hover:bg-white/20 active:scale-[0.98] transition-all duration-200 inline-flex items-center justify-center gap-2 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-[#081C2E]"
              >
                Tentang Sekolah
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
