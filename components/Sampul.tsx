import { ArrowRight, GraduationCap, School } from 'lucide-react'
import Link from 'next/link'

interface HeroProps {
  initialSiteName?: string
}

/** Server-rendered hero banner with zero client JS overhead for fast LCP. */
export default function Hero({ initialSiteName = 'Sekolah Modern' }: HeroProps) {
  return (
    <section className="relative flex flex-col items-center justify-center min-h-[80dvh] sm:min-h-[86dvh] overflow-hidden px-4 sm:px-6 lg:px-8">
      <div aria-hidden="true" className="absolute inset-0 -z-10 pointer-events-none">
        <div className="absolute left-1/2 top-1/3 w-[360px] sm:w-[560px] h-[220px] sm:h-[360px] -translate-x-1/2 rounded-full blur-3xl opacity-45 bg-gradient-to-tr from-primary/60 via-accent/50 to-sky-200 animate-aurora" />
        <div className="absolute right-1/4 top-1/2 w-[180px] sm:w-[280px] h-[110px] sm:h-[180px] rounded-full blur-2xl opacity-35 bg-gradient-to-tr from-accent/50 via-primary/40 to-sky-100 animate-aurora2" />
      </div>

      <div className="-translate-y-4 sm:-translate-y-8 max-w-5xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/85 border border-slate-200/80 shadow-sm text-xs font-semibold text-primary mb-6">
          <School className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
          Portal Resmi Profil &amp; Layanan Akademik
        </div>

        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight text-slate-900 mb-5">
          <span className="block">Selamat Datang di</span>
          <span className="bg-gradient-to-tr from-primary via-accent to-primary bg-clip-text text-transparent">
            {initialSiteName}
          </span>
        </h1>

        <p className="mt-4 text-base sm:text-lg md:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
          Informasi profil resmi sekolah, kurikulum, tenaga pendidik, prestasi, berita terkini, dan
          pendaftaran peserta didik baru (PPDB) secara online.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 mt-8 sm:mt-10">
          <Link
            href="/pendaftaran"
            className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-primary text-white font-semibold shadow-md hover:bg-accent active:scale-[0.98] transition-all duration-200 inline-flex items-center justify-center gap-2 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
          >
            <GraduationCap className="w-5 h-5" aria-hidden="true" />
            Daftar PPDB Online
          </Link>
          <Link
            href="/tentang"
            className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-white/90 text-slate-800 border border-slate-200 font-semibold shadow-sm hover:border-primary/40 hover:text-primary active:scale-[0.98] transition-all duration-200 inline-flex items-center justify-center gap-2 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
          >
            Tentang Sekolah
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  )
}
